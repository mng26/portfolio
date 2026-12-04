/**
 * The world: assembles the diorama, runs the frame loop, and owns the one
 * piece of state that matters - which section is open.
 *
 * Three things can open a section: walking onto a pad, clicking a building, or
 * the nav bar. They all funnel through openSection, so the panel, the nav bar,
 * the pad glow and the camera never disagree.
 */

import * as THREE from 'three';
import { onLangChange, t } from '../i18n.js';
import { createPanel } from '../ui/panel.js';
import { createNavbar } from '../ui/navbar.js';
import { createHUD } from '../ui/hud.js';
import { createSpeech } from '../ui/speech.js';
import { createStage } from './scene.js';
import { buildDesk } from './desk.js';
import { buildCampus } from './campus.js';
import { buildFountain } from './fountain.js';
import { buildAUBGate } from './aubgate.js';
import { buildBuildings } from './buildings/index.js';
import { createPlayer } from './character.js';
import { createLumi } from './lumi.js';
import { createBus } from './bus.js';
import { createPads } from './pads.js';
import { createControls } from './controls.js';
import { createCameraRig } from './cameraRig.js';
import { createProps } from './props.js';
import { createDayNight } from './daynight.js';
import { LAYOUT } from './palette.js';
import { resetColliders, resolve, pushOutCircle, pushOutBox, PLAYER_R } from './colliders.js';

const UP = new THREE.Vector3(0, 1, 0);
const WALK_SPEED = 6.4;
// Just inside the AUB gate, on its line toward the plaza: clear of every
// collider, and on the side of the campus the camera sees first.
const START = new THREE.Vector3(7.3, 0, 9.6);

export async function createWorld({
  canvas,
  uiRoot,
  content,
  reducedMotion = false,
  onProgress = () => {},
  onExit = () => {},
}) {
  const stage = createStage(canvas, { reducedMotion });
  const { scene, camera } = stage;
  const ticking = [];
  let buildings = null;
  let player = null;
  let lumi = null;
  let pads = null;
  let props = null;
  let bus = null;

  // the builders below register what can't be walked through
  resetColliders();

  /* --- build the diorama, yielding so the progress bar can move ---------- */

  const steps = [
    () => scene.add(buildDesk()),
    () => {
      scene.add(buildCampus());
      scene.add(buildAUBGate());
    },
    () => {
      const f = buildFountain();
      scene.add(f);
      ticking.push(f.userData.tick);
    },
    () => {
      buildings = buildBuildings();
      scene.add(buildings.group);
    },
    () => {
      player = createPlayer();
      player.position.copy(START);
      player.rotation.y = Math.atan2(-START.x, -START.z);
      scene.add(player);

      lumi = createLumi();
      lumi.position.set(START.x + 1.6, 1.45, START.z + 1.4);
      scene.add(lumi);

      bus = createBus();
      scene.add(bus);
      ticking.push(bus.userData.tick);

      pads = createPads(buildings.byId, { reducedMotion });
      scene.add(pads.group);

      props = createProps({ bus, uiRoot, reducedMotion });
      scene.add(props.group);
      ticking.push(props.tick);
    },
  ];

  for (let i = 0; i < steps.length; i++) {
    steps[i]();
    onProgress((i + 1) / steps.length);
    await yieldToBrowser();
  }

  /* --- interface --------------------------------------------------------- */

  let running = false;
  let greeted = false;
  let section = null;

  const rig = createCameraRig(camera, { reducedMotion });
  rig.home();

  const panel = createPanel(uiRoot, content, { onClose: () => closeSection() });
  const navbar = createNavbar(uiRoot, content, { onSelect: (id) => openSection(id) });
  const dayNight = createDayNight(stage, { reducedMotion });
  ticking.push(dayNight.tick);
  // The classic page's dark theme carries into the world as night.
  const startNight = document.documentElement.dataset.theme === 'dark';
  dayNight.set(startNight, true);
  const hud = createHUD(uiRoot, content, {
    onExit,
    onNight: (on) => dayNight.set(on),
    night: startNight,
  });
  const speech = createSpeech(uiRoot, content.lumi.name);

  const controls = createControls({
    canvas,
    camera,
    pickables: [...buildings.meshes, ...props.meshes],
    onPick: (id) => openSection(id),
    onProp: (id, point) => {
      props.react(id, point);
      speech.say(t(content.lumi.props[id]), 4200);
      hud.dismissHint(1500);
    },
    onOrbit: (dx, dy) => {
      rig.orbit(dx, dy);
      hud.dismissHint(2500);
    },
    onZoom: (d) => rig.zoomBy(d),
    onEscape: () => closeSection(),
    isActive: () => running,
  });

  const stopLangWatch = onLangChange(() => {
    panel.refresh();
    navbar.refresh();
    hud.refresh();
  });

  function openSection(id) {
    const info = buildings.byId.get(id);
    if (!info || section === id) return;
    section = id;
    panel.open(id);
    navbar.setActive(id);
    pads.setActive(id);
    pads.suppress(id);
    rig.setPanelOpen(true);
    rig.focus(info);
    speech.say(t(content.lumi[id]));
    hud.dismissHint(200);
    if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
  }

  function closeSection() {
    if (!section) return;
    section = null;
    panel.close();
    navbar.setActive(null);
    pads.setActive(null);
    rig.setPanelOpen(false);
    rig.home();
    history.replaceState(null, '', '#world');
  }

  /* --- walking ----------------------------------------------------------- */

  const vel = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const desired = new THREE.Vector3();
  let facing = player.rotation.y;
  let hasWalked = false;

  function walk(dt) {
    const a = controls.axis();

    // Movement is relative to the screen, not the world: W always goes "up".
    camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
    forward.normalize();
    right.crossVectors(forward, UP).normalize();

    desired.set(0, 0, 0).addScaledVector(right, a.x).addScaledVector(forward, a.y);
    if (desired.lengthSq() > 1e-6) desired.normalize().multiplyScalar(WALK_SPEED);

    vel.lerp(desired, 1 - Math.exp(-13 * dt));
    player.position.addScaledVector(vel, dt);
    collide();

    const speed = Math.min(vel.length() / WALK_SPEED, 1);
    if (desired.lengthSq() > 0) rig.poke();
    if (speed > 0.03) {
      facing = lerpAngle(facing, Math.atan2(vel.x, vel.z), 1 - Math.exp(-15 * dt));
      player.rotation.y = facing;
      if (!hasWalked) {
        hasWalked = true;
        hud.dismissHint(3500);
      }
    }
    player.userData.tick(dt, speed);
    return speed;
  }

  function collide() {
    const p = player.position;
    const max = LAYOUT.islandRadius - 1.3;
    const r = Math.hypot(p.x, p.z);
    if (r > max) {
      p.x *= max / r;
      p.z *= max / r;
    }
    pushOutCircle(p, 0, 0, 3.2 + PLAYER_R); // the fountain's footing
    // buildings, gate, trees, hedges, lamps, benches, bins; if that leaves the
    // character wedged in a gap too narrow for it, step back to the last clear spot
    if (resolve(p)) lastClear.copy(p);
    else p.set(lastClear.x, p.y, lastClear.z);
    // the bus moves, so its box is rebuilt from where it is this frame
    const ry = bus.rotation.y;
    busBox.x = bus.position.x;
    busBox.z = bus.position.z;
    busBox.c = Math.cos(ry);
    busBox.s = Math.sin(ry);
    pushOutBox(p, busBox);
  }

  const busBox = { x: 0, z: 0, hw: 0.8, hd: 1.72, c: 1, s: 0 };
  const lastClear = START.clone();

  /* --- frame ------------------------------------------------------------- */

  const clock = new THREE.Clock();

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    walk(dt);
    const entered = pads.test(player.position);
    if (entered) openSection(entered);

    lumi.userData.tick(dt, elapsed, player.position, facing);
    speech.update(camera, lumi.userData.anchor(), canvas);
    pads.tick(elapsed, player.position);
    rig.follow(player.position);
    rig.tick(dt);
    for (const tick of ticking) tick(elapsed, dt);
    stage.render(elapsed);
  }

  stage.resize();
  const onResize = () => stage.resize();
  window.addEventListener('resize', onResize);

  return {
    stage,
    scene,
    get section() {
      return section;
    },
    openSection,
    closeSection,

    resume() {
      if (running) return;
      running = true;
      clock.start();
      stage.resize();
      stage.renderer.setAnimationLoop(frame);
      if (!greeted) {
        greeted = true;
        setTimeout(() => speech.say(t(content.lumi.welcome), 6500), 700);
      }
    },

    pause() {
      running = false;
      controls.clear();
      speech.hide();
      stage.renderer.setAnimationLoop(null);
    },

    dispose() {
      this.pause();
      stopLangWatch();
      controls.dispose();
      pads.dispose();
      props.dispose();
      dayNight.dispose();
      window.removeEventListener('resize', onResize);
      stage.dispose();
    },
  };
}

/** Shortest-way angle interpolation, so turning never spins the long way. */
function lerpAngle(a, b, k) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}

/**
 * Yield between build steps. Deliberately a timer rather than
 * requestAnimationFrame: rAF is paused in background tabs, which would leave
 * the loading screen up forever for anyone who opens the site in a tab they
 * are not looking at yet.
 */
function yieldToBrowser() {
  return new Promise((r) => setTimeout(r, 0));
}
