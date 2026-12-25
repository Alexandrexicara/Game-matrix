# MATRIX — THE GAME

A cross-platform 3D action game project targeting desktop browsers and mobile/tablet browsers. This repository currently contains the first playable gameplay foundation.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. For a production build:

```bash
npm run build
npm run preview
```

## Controls

- Desktop: WASD / arrow keys to move, mouse click to attack, hold Space for Bullet Time, Shift is planned for dodge.
- Touch: left virtual joystick to move; on-screen buttons to attack, dodge and activate Bullet Time.

## Implemented in this initial commit

- Real-time 3D scene rendered with Three.js/WebGL.
- Third-person player character and camera follow.
- Keyboard and touch movement.
- Enemy agents that pursue and damage the player.
- Melee hit detection, enemy health and elimination.
- Dodge action, Bullet Time slow motion, health HUD, pause and restart.
- Responsive interface and adaptive rendering resolution.

## Development status

This is the first playable slice, not the completed three-film campaign. The trilogy missions, cinematic sequences, production character assets, audio, deeper combat, persistence, accessibility and device performance certification remain to be built and tested. Browser/WebGL support and device capability are required.

## IP note

This is an unofficial fan-game development project. Matrix names, characters, designs, story elements and other franchise assets may be protected by their respective rights holders. Obtain appropriate licenses before commercial distribution.
