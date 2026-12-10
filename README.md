# KETAN.DEV — Interactive Terminal-Inspired 3D Portfolio

Static, multi-page personal portfolio for **Ketan Kochhar** built with semantic HTML5, CSS3, Vanilla ES6+ JavaScript, and Three.js (ES modules via CDN).

## Features
- **OS / Terminal Boot Sequence**: Systemd-style boot animation on initial load (skippable via `ESC` or button, respects `prefers-reduced-motion`).
- **Interactive Terminal (`ketan-sh`)**: Inline workspace terminal on the homepage + global `Ctrl+K` / `>_ Shell` drawer on every page (`whoami`, `projects`, `experience`, `skills`, `neofetch`, `github`, `cd <page>`, `open <project>`, `theme dark|light`, `replay-boot`, `clear`, `help`).
- **Three.js 3D Visualizations**: Interactive network topology on the homepage, domain topology on `projects.html`, and subtle 3D depth on `experience.html` with `IntersectionObserver` pausing, DPR clamping, and WebGL fallbacks.
- **Live GitHub REST API Directory**: Fetches public repositories for `ketankochhar` with `localStorage` caching and `data/projects.json` fallback.

## Deploying to GitHub Pages
1. Push the contents of the `portfolio/` directory to your GitHub repository (e.g., `ketankochhar.github.io` or any project repo).
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. Because all internal links and assets use relative paths (`./` and `../`), the site works on both root domains (`https://ketankochhar.github.io/`) and repository subpaths (`https://username.github.io/repo-name/`).
