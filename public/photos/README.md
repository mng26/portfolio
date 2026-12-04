# Photos

Drop your own images in this folder. The site looks for these:

| File | Where it shows up |
|---|---|
| `portrait.jpg` | About section, both in the world's side panel and on the classic page |
| anything else | A project photo. Point a project's `"image"` at it, e.g. `"image": "photos/addesh.jpg"`, and it appears on that project's card and detail view. Leave `"image": ""` and the project simply has no photo. |

Until a file exists, that slot shows the MG monogram and a "photo coming soon"
note — nothing breaks, so you can add them one at a time.

**Tips**

- `.jpg` keeps the file small; if you prefer `.webp` or `.png`, change the
  `src` values in `src/content.json` to match.
- Aim for about 1600px on the long edge and under ~400 KB each. The portrait
  is cropped to 4:5 and project photos to 16:9, so keep the subject near the
  middle.
- Images are lazy-loaded, so they will not slow the first paint — but they
  still cost your visitors data. Compress them.
