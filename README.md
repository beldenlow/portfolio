# Belden Low

[Live portfolio](https://beldenlow.web.app/) · [LinkedIn](https://www.linkedin.com/in/beldenlow/)

Technical mind. Creative perspective.

My portfolio brings together desktop engineering, IT support, graphic design and video editing. It includes a data migration covering more than 2,000 users and eight collections of creative work.

![Portfolio homepage](public/share.jpg)

## Run locally

Open `public/index.html` in a browser. For a local server, run `python -m http.server 8000 --directory public` and visit http://localhost:8000.

## How it works

- **HTML and CSS** define the responsive layout, navigation and galleries.
- **welcome.js** draws a particle network and dissolves the signature when you enter.
- **app.js** projects a three-dimensional ribbon onto a canvas. Move the pointer or drag a finger to rotate it.
- **gallery.js** handles image navigation, video loading and ten-second playback controls.

## Hosting

Cloudflare Pages serves the complete site from `public/`. Firebase Hosting serves a smaller copy with the full-size gallery media linked to Cloudflare. Run `python build.py` to generate `firebase-site/` from the same source.

The repository links to the published resume. For a production build, place the original PDF at `public/Belden-Low-Resume.pdf` before building. The build restores the local download link and copies the PDF to both versions. PDFs and generated files stay out of Git.

The artwork, videos and personal branding are included for portfolio display. No third-party rights are granted.
