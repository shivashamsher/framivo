# Framivo website

    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start   # builds plain files into /out and serves them

- **Words, projects, FAQs, links, numbers:** `src/content.ts`. The numbers section stays hidden while `NUMBERS` is empty.
- **Going live:** `bash scripts/publish.sh "What changed"` builds the site and puts the finished files on the `main` branch, which GitHub Pages serves at www.framivo.in. This project lives on the `source` branch.
- **Videos:** `public/media`. `scripts/media.sh` and `scripts/work.sh` rebuild them from the source files.
- **Client logos:** `node scripts/logos.mjs <folder>` cuts them out and sharpens them; names and order are `CLIENTS` in `src/content.ts`.
- **Widescreen projects:** `scripts/extra.sh` prepares them; `scripts/previews.sh` makes the small silent loop each project plays in the slider.
- **Raw / cut section:** `public/media/before-after.mp4` holds the finished AMAO ad (left half) and its raw takes (right half). To swap in another pair: `bash scripts/compare.sh finished.mp4 raw.mp4`, then edit `MOMENTS` and `START` in `src/sections/Compare.tsx`.
- **Scenes:** `src/hero` holds the 3D frames and scroll timing, `src/sections` the rest of the page.
- **Colours and fonts:** colours are at the top of `src/app/globals.css`; fonts (Stack Sans Notch, Stack Sans Text) are in `src/app/layout.tsx`.
