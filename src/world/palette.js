/** The world's colours. Warm, sun-bleached, analog. One place to tune the mood. */

export const C = {
  // ground
  grass: 0x7f9450,
  grassDark: 0x6b7f42,
  grassLight: 0x92a65f,
  earth: 0xc9a57a,
  earthDark: 0xa9875f,
  sand: 0xe3c9a0,
  path: 0xe4d2ae,
  pathWarm: 0xd8c096,
  road: 0xa08f7b,
  roadEdge: 0xbdae97,

  // masonry
  stoneLight: 0xf3e7d1,
  stone: 0xe6d6b8,
  stoneWarm: 0xdcc39b,
  stoneShade: 0xcdb391,
  brick: 0xc08763,

  // roofs
  roof: 0xc97b5a,
  roofDeep: 0xa85c41,
  roofTile: 0xb96a4c,
  roofGrey: 0x8d7f70,

  // materials
  wood: 0x9a6b45,
  woodDark: 0x77512f,
  deskWood: 0x8f5c38,
  deskWoodDark: 0x6c4024,
  glass: 0xc6dacd,
  glassWarm: 0xf0dba6,
  metal: 0x948b7c,
  metalDark: 0x6b6459,
  white: 0xfbf4e8,
  cream: 0xf6eddf,

  // accents
  red: 0xb8503f,
  safelight: 0xe0564a,
  teal: 0x4e7e78,
  mustard: 0xe2a33f,
  gold: 0xe9a94d,
  plum: 0x8d5f6b,
  leaf: 0x6f8c4f,
  leafDark: 0x55703c,
  leafOlive: 0x879a5d,
  water: 0x9ec9c6,

  // characters
  skin: 0xe2ab83,
  hair: 0x43302c,
  shirt: 0xc9604e,
  jeans: 0x4f6080,
  shoe: 0x5a4234,
  lumiBody: 0xece5d6,
  lumiShell: 0xd8cdb8,
  lumiAccent: 0xe9a94d,
  lens: 0x37474f,
  lensGlass: 0x7fb0b8,

  // light
  sun: 0xffd9a0,
  sky: 0xffe9c9,
  bounce: 0xc9a07a,
  pad: 0xffc46b,
};

/** Scene geometry constants, shared by the campus, the bus and the camera. */
export const LAYOUT = {
  islandRadius: 17.5,
  islandHeight: 1.6,
  groundY: 0, // top of the island; everything on the campus is built from here
  ringRadius: 15.0, // wide enough that the bus clears the buildings' back walls
  ringWidth: 1.5,
  plazaRadius: 4.4,
  deskW: 52,
  deskD: 40,
  deskY: -1.6, // desk surface sits below the island
};
