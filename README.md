# saulius d3v portfolio

The live portfolio is the static site in [`web/`](web/). It contains the case studies index, individual case studies, and all project images. The earlier Next.js source remains in the repository for reference.

## Preview locally

```bash
npm --prefix design-variants ci
npm run dev
```

Open http://localhost:8000. In **Design variants**, use **Shell** to switch between
Original and Shadcn, or **Gallery** on a case study to compare gallery designs.
The flag toggles between the current page’s variants and all variants. Local
selections persist across reloads. `npm start` previews the production Shadcn site.

## Project images

The original PNGs remain in `web/assets/`. The site serves lossless WebP versions
and responsive 320/640/960-pixel variants, selecting the right size for the screen
and pixel density. Full-size WebP files are checked against the original pixels.

After adding or replacing project images, regenerate the assets with Pillow installed:

```bash
python3 scripts/optimize-images.py
```

`imageDimensions` in `web/portfolio.js` records non-1600×1200 image dimensions to
reserve the correct space before loading. Update it for new images of other sizes.

## Deploy

Cloudflare Pages serves https://saulius-portfolio.pages.dev/ from the `saulius-portfolio` project. Use Direct Upload for the production files in `web/` including the WebP images. Keep local previews and original PNG screenshots out of the upload. The old Vercel project only forwards existing links.
