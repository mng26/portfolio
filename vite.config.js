import { defineConfig } from 'vite';

/**
 * index.html carries an <script type="importmap"> that points `three` at a CDN.
 * That is only there so the site can run with no build step (handy for a quick
 * static preview). A real build bundles three locally, so the map is stripped.
 */
function stripImportMap() {
  return {
    name: 'strip-import-map',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(/[ \t]*<script type="importmap">[\s\S]*?<\/script>\s*\n?/i, '');
    },
  };
}

export default defineConfig({
  // relative base => works on GitHub Pages subpaths and on Vercel alike
  base: './',
  plugins: [stripImportMap()],
  build: {
    target: 'es2020',
    assetsDir: 'assets',
  },
});
