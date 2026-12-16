# WALL-EYE RV01 — Public project website

A responsive, four-page project showcase for the WALL-EYE intelligent rover for through-wall movement sensing.
This is **not** the operator application's live control/authentication service.

## 1. Preview in VS Code

Install Node.js 22 LTS (Node.js 18 or later also works), unzip the archive, and open the extracted `wall-eye-website` folder in VS Code. In Terminal → New Terminal:

```bash
npm ci
npm run dev
```

Open http://localhost:5173 in your browser. No API keys, external services or packages are required. Stop the server with Ctrl+C.

## 2. Check the production version

```bash
npm run build
npm test
npm run preview
```

Open http://localhost:5173 (stop the dev server first). The build copies the complete public site to `dist/`.

## 3. Deploy on Render

Render deploys from a Git repository, not directly from a ZIP. Create a new empty GitHub repository for this website (separate from the rover's private control software). In the VS Code terminal:

```bash
git init
git add .
git commit -m "Create WALL-EYE public website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the URL with your own repository URL.

**Option A — Static Site (simplest)**

1. Go to https://dashboard.render.com/ and sign in.
2. Select **New → Static Site** and connect your GitHub repository.
3. Select your main branch and leave Root Directory empty.
4. Build Command: `npm ci && npm run build`
5. Publish Directory: `dist`
6. Click Create Static Site / Deploy.

**Option B — Blueprint**

The included `render.yaml` defines a single static site. Commit and push it to the GitHub repository, then select **New → Blueprint** in your Render dashboard, connect that repository, review and apply. If you have Render CLI installed, you can first run `render blueprints validate render.yaml`. No database, secrets, ports or start command are needed for static hosting. Check the hosted URL after deployment.

## 4. File structure

- `public/index.html` — home and mission
- `public/technology.html` — architecture, sensing explanation and outcome examples
- `public/interface.html` — dark/light approved application preview gallery
- `public/project.html` — reference model video, research plan, project team and FAQ
- `public/assets/site.css` — responsive layout, brand colors, typography and radar animation
- `public/assets/site.js` — mobile menu, screen gallery, preview modal and sensing examples
- `public/assets/images/` — rover visualizations, original 3D turntable, approved interface images
- `public/assets/fonts/` — locally bundled Inter fonts and license
- `scripts/` — dependency-free development server, production build and automated smoke tests
- `render.yaml` — Render static-site Blueprint

All content is ordinary HTML, CSS and JavaScript. Edit the HTML pages directly. The website includes no hardware connections, credentials, AI backend or data collection.

## Content and status

The project description, team names, supervisors, technical architecture, limitations and evaluation target are based on the provided WALL-EYE Software Design Description (v1.0). The homepage hero is an AI-generated **concept visualization** based on the supplied rover artwork and reference model, not a photo of built hardware. The turntable and control interface screenshots are the project's existing assets. All displayed app telemetry and sensing outcomes are illustrative.

Before public deployment, the project team should confirm the names, research wording, ownership/permission for supplied artwork, and any university branding requirements. Final RF hardware, experimental accuracy and safety performance remain subject to selection and validation. Do not expose live rover control, real credentials or participant data on this public website.

The local build and production path smoke tests are included. Render deployment is not performed by this package.
