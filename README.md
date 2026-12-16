# 3D Hardware Portfolio — Hari Kumar Aditya

Interactive 3D CAD and hardware portfolio built with plain HTML, CSS, JavaScript, and Three.js (`r128` + `OrbitControls`). No build step required.

## Projects

1. **Autonomous Underwater Glider** — Oceanic radiation-mapping glider (MSc dissertation, University of Sheffield)
2. **Triumph Tiger Pro Bars** — Upper engine protection bars (`A9788193`)
3. **Triumph Tiger Handguards** — Enduro handguards (`A9638994`)
4. **Autosub Long Range 6000 AUV** — Stern magnetic-coupling propulsion and rear fin actuators
5. **Modular Tricopter UAV** — Tilt-tail Y3 flight prototype
6. **FSAE Carbon Side Pods** — Venturi composite aero ducting
7. **Rolls-Royce Trent XWB-84EP** — 3-shaft high-bypass turbofan cutaway
8. **Mini-ROV** — 4-thruster subsea observation concept

## Files

- `index.html` — Page layout, hero overlay, and lightbox modal
- `styles.css` — Dark studio theme and responsive layout
- `app.js` — Three.js viewport, camera presets, explode/raycast controls, and ambient synth
- `data.js` — Project metadata, specs, and gallery entries
- `assemblies.js` — Procedural Three.js geometry and animations
- `assets/` — CAD renders and hardware photos

## Running locally

Open `index.html` in a browser or serve the folder locally:

```bash
python3 -m http.server 8000
