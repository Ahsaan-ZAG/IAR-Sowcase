# Bayline — The Motor Gallery

An unofficial automotive portfolio concept. Not affiliated with any car maker.

```sh
npm ci
npm run dev
npm test
npm run build
```

The build exports static files to `out/`.

## Current implementation

- Image-free 3D forecourt and hall, with CSS fallbacks. The forecourt can be dragged to look around; its entrance animates the cars, slatted gate, and camera before moving to the hall. Hall car selection changes the 3D camera stop. The [reference screenshots](https://github.com/alagappan567/bayline-showcase/tree/main/screenshots) informed the design but are not bundled.
- Seven-car catalogue and 34 concept paint entries. The selected car and each car's paint are shared between the hall, studio, and booking preview while the page is open.
- One fixed Three.js canvas on the GSAP ticker. The forecourt, hall, studio, race, wind tunnel, collection, and booking stage render into visible panes. The last four scenes are constructed on first visibility. Studio previews paint with five camera presets. The Ferrari 458 Italia uses a sourced GLB; the other six cars currently use procedural stand-ins. Without WebGL, the catalogue and paint controls remain usable.
- Lenis smooths desktop wheel scrolling. Touch keeps native scrolling, and reduced-motion preferences disable wheel smoothing and Studio camera transitions.

- The 0–100 race counts down on five lights, runs against catalogue times, and shows finish positions. The collection links each car to Studio. Booking validates a name and date and creates a local downloadable demo pass.

## Next steps

Source and integrate licensed meshes for the other six cars, then refine the gate-to-hall handoff, extend the bay stops to scrolling and swiping, and tune lighting. The public reference repository contains implementation notes and screenshots, not its private source code or assets. Finish the unfinished stunt gallery, films, and physics finale. The wind tunnel currently illustrates airflow rather than using CFD. The collection is a static overhead view and demo passes download as plain text, not a rendered ticket image.

## Car asset credits

The Ferrari 458 Italia GLB is by **vicent091036**, licensed CC BY 4.0 and redistributed from the Three.js examples. It replaces the SF90 slot so the displayed car and specifications match. See [model credits](public/models/CREDITS.txt) and the bundled [Draco license](public/draco/LICENSE.txt).
