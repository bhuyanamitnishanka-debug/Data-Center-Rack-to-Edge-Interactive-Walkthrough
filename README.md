# Data Center Rack-to-Edge Walkthrough (V2.2A)

[![Deploy static content to Pages](https://github.com/bhuyanamitnishanka-debug/Data-Center-Rack-to-Edge-Interactive-Walkthrough/actions/workflows/static.yml/badge.svg)](https://github.com/bhuyanamitnishanka-debug/Data-Center-Rack-to-Edge-Interactive-Walkthrough/actions/workflows/static.yml)

**Live GitHub Pages Demo:** [https://bhuyanamitnishanka-debug.github.io/Data-Center-Rack-to-Edge-Interactive-Walkthrough/](https://bhuyanamitnishanka-debug.github.io/Data-Center-Rack-to-Edge-Interactive-Walkthrough/)

An interactive, client-side **42U Digital Twin & Infrastructure Simulator** combining a rotatable **Three.js 3D server rack**, a **7-module PCB schematic**, **thermal / power / network failover labs**, an **engineering validation core**, synced **4K walkthrough videos**, and **multilingual essays** (English, हिंदी, ଓଡ଼ିଆ).

> **Engineering Notice:** All calculations run locally in the browser using simplified steady-state analytical equations. This app is **not** connected to live hardware telemetry, is **not** a 3D CFD solver, and is **not** experimentally calibrated against physical rack measurements.

## Features

### 1. Interactive 3D 42U Server Rack (`Rack3DViewport`)
- Orbit, pan, and zoom a multi-part **42U server cabinet** grounded on a raised data-center floor with procedural U-ruler markings, textured front server bezels, vertical 0U power busbars, liquid cooling manifolds, and top-of-rack conduits for OFC fiber, 5G, and LEO satellite egress.
- Click or hover any of the **10 equipment groups** covering **U1–U42** (`UPS`, `Battery`, `PDU`, `CDU Cooling`, `Storage`, `CPU Servers`, `GPU Servers`, `BMC Mgmt`, `ToR Optical`, `5G / Sat Edge`) to highlight and sync with the right-side cockpit, PCB schematic, essays, and video guide.
- Collapsible bottom control dock (toggle with **`H`** or the dock button): camera presets (`Iso`, `Front`, `Rear`, `Top`, `Reset`), **Open Chassis** exploded view exposing internal heatsinks/cold-plates/PCBs, **Airflow** particles tinted cool-to-warm by fan RPM and calculated temperatures, and **Heat Zones** thermal overlay.
- Built with vanilla **Three.js** using `RoomEnvironment`, `ACESFilmicToneMapping`, instanced airflow particles/screws, and an automatic software-WebGL pacing guard.

### 2. Interactive 7-Module PCB Schematic (`CircuitSchematic`)
- Switch between **3D Rack** and **PCB Schematic** from the header bar.
- Click any chip block (`U0`–`U6`), signal trace, or legend item to highlight its active electrical, optical, liquid-cooling, or RF paths and dim unrelated lines.
- Includes guided route navigation (`Data route`: `CPU/GPU → Optical DSP → 5G Tower → Satellite`, `Keeps it running`: `VRM → BMC → CDU Cooling`), URL hash syncing (`#cpu`, `#cooling`, etc.), keyboard `←` / `→` shortcuts, and a quick **Cut OFC Fiber** failover toggle.

### 3. Engineering Cockpit Labs
- **Inspect:** 42U elevation selector (U42 → U1), nameplate rating (`ILLUSTRATIVE`), estimated zone temperature (`CALCULATED`), internal assembly list, and quick jump to the linked PCB module or multilingual essay.
- **Thermal Lab:** Cooling mode (`Air`, `Hybrid`, `Liquid`), inlet air temperature and fan RPM sliders, calculated airflow (CFM), air ΔT rise, liquid heat share, and multi-zone temperature estimates (`Inlet`, `CPU/GPU`, `Optical DSP`, `Power/PSU`, `Rear Exhaust`).
- **Power Lab:** IT rack load (kW), 48V DC bus voltage, VRM efficiency, and UPS efficiency sliders with calculated grid input power, 48V bus current, conversion losses, overall efficiency, estimated PUE, and UPS → PDU → group breakdown.
- **Network Lab:** Simultaneous, independent fault switches for **OFC Optical Fiber**, **5G Tower**, and **LEO Satellite**, with automatic failover selection (`OFC → 5G → LEO → Offline`), estimated RTT, illustrative availability targets, and synced 3D conduit colors.
- **Validate (V2.2A Validation Core):**
  - **Model Versioning & Reproducible Record:** Displays App version (`2.2.0-cockpit`), Model version (`analytical-v2.2a`), and a deterministic scenario hash (`SCN-XXXXXXXX`).
  - **Live Automated Diagnostics:** Runtime checks computed from current state (42U allocation/overlap/gap check, input constraint ranges, power/thermal energy-balance residual `< 1e-6 kW`, thermal envelope check, plus honest warnings for experimental validation and hardware telemetry).
  - **Documented Equations:** IDs (`EQ-PWR-01`, `EQ-PWR-02`, `EQ-THM-01`, `EQ-THM-02`, `EQ-NET-01`), formulas, valid operating ranges, and simplifying assumptions.
  - **Export Record JSON:** Downloads a complete reproducible snapshot with inputs, outputs, provenance tags, validation confidence, and diagnostic results.
- **Guide (Essay & Video):**
  - **Multilingual Engineering Essay:** Instant switching between **English**, **हिंदी (Hindi)**, and **ଓଡ଼ିଆ (Odia)** across all 7 modules (`What it is`, `How the circuit works`, `Why it matters`, and signal metrics).
  - **Synced Walkthrough Video Player:** Two embedded 4K clips (**Rack Interior** and **OFC-Tower-Satellite**) resolved cleanly with `src/utils/asset.ts` (`import.meta.env.BASE_URL`), timestamped chapter jumps synced to schematic modules, and **Load .mp4** for local preview via browser object URL.

## Data Provenance vs. Validation Confidence

The simulator keeps **data origin** strictly separate from **validation confidence**:

| Data Provenance (Origin) | Meaning |
| :--- | :--- |
| **`MEASURED`** | Verified physical instrument/sensor reading (unavailable offline; never falsely assigned) |
| **`USER-REPORTED`** | Operator-edited input with **User-reported input mode** enabled (not independently verified) |
| **`CALCULATED`** | Output derived mathematically from simplified equations |
| **`ILLUSTRATIVE`** | Untouched defaults, 42U rack layout, nameplate ratings, and design targets |

| Validation Confidence (Status) | Meaning |
| :--- | :--- |
| **`SOFTWARE VERIFIED`** | Passed automated numerical and allocation checks for the current state |
| **`CHECK FAILED`** | One or more automated numerical or allocation checks failed |
| **`EXP. UNVALIDATED`** | Agreement with physical hardware measurements has not been established |
| **`NO TELEMETRY`** | No physical BMC, PDU, or sensor hardware is connected |

## Semiconductor Modules & Signal Domains

| Designator | Module | Primary Role | Signal Color |
| :--- | :--- | :--- | :--- |
| **U0** | VRM & GaN Power ICs | Steps 48V DC busbar input down to regulated 0.8V–1.2V core rails | Red (`#EF4444`) |
| **U1** | Host CPU & AI GPUs | Core compute and parallel AI workloads linked over PCIe Gen5 & NVLink | Purple (`#A855F7`) |
| **U2** | BMC Controller | Out-of-band thermal monitoring, I2C/SMBus telemetry, and cooling fan PWM | Orange (`#F97316`) |
| **U3** | Optical Transceiver DSP | Converts copper LAN electrical signals into 800G OFC laser pulses | Lime / Blue (`#A3E635` / `#3B82F6`) |
| **U4** | 5G Baseband ASIC & GaN PA | Terminates eCPRI optical fronthaul and drives 28 GHz mmWave tower antennas | Cyan (`#06B6D4`) |
| **U5** | Satellite Modem & Ka-Band Amp | Non-terrestrial failover uplink beaming RF to LEO satellites | Gold (`#F59E0B`) |
| **U6** | CDU & Liquid Cooling Controller | Closed-loop direct-to-chip coolant circulation to CPU/GPU cold-plates | Teal (`#14B8A6`) |

## GitHub Pages Deployment

This repository deploys automatically via `.github/workflows/static.yml` whenever commits are pushed to `main` (or triggered manually via **Actions → Deploy static content to Pages → Run workflow**):

1. Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**.
2. Push changes (including `.github/workflows/static.yml` and `public/assets/aistudio/*.mp4`) to `main`.
3. The workflow uses Node.js 22, runs `npm install --legacy-peer-deps` and `npm run build` (`base: './'` and `target: 'es2020'` in `vite.config.ts`), and publishes `./dist` to:
   **https://bhuyanamitnishanka-debug.github.io/Data-Center-Rack-to-Edge-Interactive-Walkthrough/**

> **Asset path helper:** Relative public assets (`public/assets/aistudio/*.mp4`) are referenced without a leading slash in `src/data/circuitData.ts` and wrapped with `asset()` (`src/utils/asset.ts`) at render time using `import.meta.env.BASE_URL`. Local `blob:` URLs from **Load .mp4** are left untouched.

## Tech Stack

- **React 19** + **TypeScript**
- **Three.js** (vanilla WebGL renderer, `OrbitControls`, `RoomEnvironment`)
- **Vite 8** (`base: './'`, `build.target: 'es2020'`)
- **Tailwind CSS v4**
- **Lucide React** icons
- Fonts: `Wix Madefor Display`, `Instrument Sans`, `Source Code Pro`, `Noto Sans Devanagari`, `Noto Sans Oriya`

## Project Structure

```text
├── .github/workflows/static.yml      # GitHub Pages build & deploy workflow (Node 22, ./dist)
├── index.html                        # Entry HTML, metadata, and Google Fonts
├── metadata.json                     # App name and description metadata
├── package.json                      # Dependencies and npm scripts
├── vite.config.ts                    # Vite config (base: './', build.target: 'es2020')
├── public/
│   ├── .nojekyll                     # Disables Jekyll processing on GitHub Pages
│   └── assets/aistudio/              # Embedded walkthrough MP4 video clips
└── src/
    ├── main.tsx                      # React root mount with ErrorBoundary & fatal handler
    ├── index.css                     # Tailwind v4 theme tokens (forest-green & gold PCB palette)
    ├── App.tsx                       # Header, stage switcher, KPI strip, cockpit tabs & tour footer
    ├── utils/
    │   └── asset.ts                  # BASE_URL-safe asset helper (preserves blob/data/http URLs)
    ├── three/
    │   └── rackTextures.ts           # Procedural CanvasTextures (U-ruler, bezels, floor, shadow)
    ├── data/
    │   ├── circuitData.ts            # U0–U6 modules, signal domains, chapters & EN/HI/OR essays
    │   └── simulatorModel.ts         # 42U map, 4-level provenance, equations, checks & JSON export
    └── components/
        ├── Rack3DViewport.tsx        # Three.js 42U rack, airflow, heat zones & collapsible dock
        ├── CircuitSchematic.tsx      # Interactive 7-module SVG schematic with mobile auto-scroll
        ├── LabPanels.tsx             # Inspect, Thermal, Power, Network & Validate lab panels
        ├── ProvenanceBadge.tsx       # Data provenance & separate validation confidence badges
        ├── EngineeringEssayCard.tsx  # Multilingual What/How/Why essay card & specs
        └── VideoWalkthrough.tsx      # HTML5 video player, tabs, chapters & local MP4 uploader
```

## Getting Started

### Prerequisites
- Node.js 20+ (Node.js 22 recommended to match CI)

### Install & Run Locally

```bash
npm install --legacy-peer-deps
npm run dev
```

The development server runs at `http://localhost:3000`.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite dev server on port 3000 |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run clean` | Remove build artifacts (`dist/`) |

## Using Your Own Video

Inside **Guide → Walkthrough Video**, click **Load .mp4** to preview any local `.mp4`, `.webm`, or `.mov` file instantly via browser object URL—no rebuild required.

## Credits

This application was developed with assistance from:

- **GitHub Copilot**
- **Claude Code**
- **Perplexity AI**
- **ChatGPT**
- **Gemini**
