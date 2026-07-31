# Multichart (production)

In-process multichart (2026 cutover):

- Tile **A** = host `window.chart` in the parent page
- Tiles **B/C/D/…** = same-document `Chart` instances mounted by `MultichartGrid.jsx`
- Sync: `sync-bridge.js` + `engine-api-guards.js` + `multichart-manager.js`
- Peer commands: `inproc-panel-cmd.js` (replaces iframe `panel-cmd-bridge.js`)
- Shared bars: `window.__talariaBarStore` inside `chart.js`

**Removed (high-load path):** `chart-embed.html`, `embed-bridge.js`, `panel-cmd-bridge.js` — do not reintroduce iframe panel boots.

Sandbox under `chart/multichart/` is historical reference only.
