# 3D Hardware & CAD Portfolio — Hari Kumar Aditya

An interactive 3D engineering portfolio showcasing aerospace, marine robotics, composite aero, and production motorcycle hardware systems. Built with vanilla HTML, CSS, JavaScript, and Three.js (`r128` + `OrbitControls`) with zero build steps.

## Featured Hardware Systems

1. **Autonomous Underwater Glider** — Nuclear radiation-mapping underwater glider
2. **Triumph Tiger Pro Bars & Handguards** — Production motorcycle protection hardware
3. **Autosub Long Range 6000 AUV** — 6,000 m polar research AUV propulsion & servo-actuator system
4. **Modular Tricopter UAV** — Tilt-tail Y3 flight prototype
5. **FSAE Carbon Side Pods** — Venturi composite aero ducting
6. **Rolls-Royce Trent XWB-84EP** — 3-shaft high-bypass turbofan
7. **Mini-ROV** — 4-thruster subsea observation concept

## Features

- **Interactive 3D CAD Viewport**: Orbit, zoom, camera presets (`Iso`, `Front`, `Top`, `Side`), exploded-view slider (`0–100%`), and material modes (`Shaded`, `Cutaway / X-Ray`, `CAD Mesh`).
- **Part-by-Part Engineering Inspector**: Clickable 3D callout pins and assembly tree displaying material/process specs, verification protocols, design rationale, and a CAD/hardware photo lightbox.
- **Responsive Layout**: Full three-column workbench on desktop and a tabbed (`3D View`, `Systems`, `Details`) layout for mobile and compact windows.
- **Focus Mode & Ambient Audio**: Distraction-free viewport toggle and an optional Web Audio API generative ambient synth.

## Project Structure

```text
portfolio-3d/
├── index.html      # Hero overlay, workbench shell, and media lightbox
├── styles.css      # Dark CAD studio theme and responsive layout
├── app.js          # Three.js scene, raycasting, UI state, and Web Audio synth
├── data.js         # Assembly metadata, part specs, and verification media
├── assemblies.js   # Procedural Three.js 3D geometry and part animations
└── assets/         # Hardware and CAD verification images
```

## Running Locally

Because the site is pure static HTML/CSS/JS, you can open `index.html` directly in a browser or run a local static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deployment

Designed for static hosting on **GitHub Pages** (`Settings → Pages → Deploy from a branch → main / (root)`).

## Contact

- **Email**: `hariaditya@live.in`
- **GitHub**: [github.com/hariaditya97](https://github.com/hariaditya97)
