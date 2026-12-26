# Framivo website

    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start   # builds plain files into /out and serves them

- **Words, projects, FAQs, links, numbers:** `src/content.ts`. The numbers section stays hidden while `NUMBERS` is empty, and the WhatsApp and LinkedIn buttons only show in development until `WHATSAPP` and `LINKEDIN` are filled in.
- **Going live:** every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages. In the repository, Settings > Pages > Source must be "GitHub Actions".
- **Videos:** `public/media`. `scripts/media.sh` and `scripts/work.sh` rebuild them from the source files.
- **Raw / cut section:** `public/media/before-after.mp4` holds the finished AMAO ad (left half) and its raw takes (right half). To swap in another pair: `bash scripts/compare.sh finished.mp4 raw.mp4`, then edit `MOMENTS` and `START` in `src/sections/Compare.tsx`.
- **Scenes:** `src/hero` holds the 3D frames and scroll timing, `src/sections` the rest of the page.
- **Colours and fonts:** colours are at the top of `src/app/globals.css`; fonts (Stack Sans Notch, Stack Sans Text) are in `src/app/layout.tsx`.
