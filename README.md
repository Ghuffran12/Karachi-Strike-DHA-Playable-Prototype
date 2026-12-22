# KARACHI STRIKE — DHA Vertical Slice

A playable early browser-game build based on the master brief. This is the first development milestone, not the complete 5-chapter / 6-map release.

## Included in this build
- Three.js 3D Karachi-inspired DHA street environment
- Third-person follow camera and player movement
- Basic infected AI: dormant, awakening, pursuit, attack and defeat
- Functional firing, hit detection, enemy health and ammunition
- Reloading, player health, armour and medkit use
- Interactive ammunition, medkit, armour and radio pickups
- Radio objective and extraction checkpoint
- Main menu, HUD, pause, mission success/failure screens
- Desktop keyboard and mouse controls

## Run locally
1. Install Node.js (18+ recommended).
2. Extract the ZIP.
3. Open a terminal in the project folder.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local URL printed by Vite.

## Controls
- WASD: move
- Mouse: look around (click the game to capture the mouse)
- Left mouse: fire
- R: reload
- E: collect / interact
- Shift: sprint
- H: use medkit
- Esc: pause

## Current scope and next milestones
This is a vertical slice to validate the core loop. It does not yet include the full cinematic intro, animated character rigs, detailed interiors, all five Karachi chapters, six competitive maps, mobile touch controls, multiplayer, or persistent progression. Those should be added in staged development after this core loop is tested.

## Build
- `npm run build`
- `npm run preview`

All gameplay logic and environment geometry in this slice are original procedural code. Three.js and Vite are installed through the package manifest.
