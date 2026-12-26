# Data Center Rack-to-Edge Walkthrough

[![Deploy static content to Pages](https://github.com/bhuyanamitnishanka-debug/Data-Center-Rack-to-Edge-Interactive-Walkthrough/actions/workflows/static.yml/badge.svg)](https://github.com/bhuyanamitnishanka-debug/Data-Center-Rack-to-Edge-Interactive-Walkthrough/actions/workflows/static.yml)

**Live GitHub Pages Demo:** [https://bhuyanamitnishanka-debug.github.io/Data-Center-Rack-to-Edge-Interactive-Walkthrough/](https://bhuyanamitnishanka-debug.github.io/Data-Center-Rack-to-Edge-Interactive-Walkthrough/)

A minimalist, single-screen interactive walkthrough explaining how data flows from inside a 42U server rack out to optical fiber trunks, nearby 5G mobile towers, and orbiting LEO satellites.

Designed as a clean, dark-slate 2-panel interface for live engineering demos and portfolio presentations:
- **Left Panel (~58% width):** Interactive 6-module SVG PCB schematic with animated color-coded signal paths and a single-row legend.
- **Right Panel (~42% width):** Embedded HTML5 walkthrough video player with synced chapter buttons and local `.mp4` upload, stacked above a dynamic multilingual **Engineering Essay** card.

## Features

- **Interactive Semiconductor Schematic:** Click any of the 6 modules, signal traces, or legend items to highlight its active electrical, optical, or RF paths and dim unrelated lines.
- **Synced Walkthrough Video Player:** Switch between two embedded 4K walkthrough clips:
  - **Rack Interior** — zooms through the 42U blade chassis, CPU/GPU silicon, copper LAN cables, Top-of-Rack switch, and blue OFC laser pulses.
  - **OFC-Tower-Satellite** — follows underground optical fiber conduits from the server aisle out to a 5G tower and Ka-Band satellite dish uplink.
- **Chapter Quick-Jumps & Local MP4 Preview:** Jump directly to timestamped chapters synced with the schematic modules, or click **Load .mp4** to preview any local video file directly in the browser.
- **Multilingual Engineering Essay:** Switch instantly between **English** (default), **हिंदी (Hindi)**, and **ଓଡ଼ିଆ (Odia)** from the top header. Each module presents a concise **What it is**, **How the circuit works**, and **Why it matters** breakdown alongside key signal metrics (*Signal Medium*, *Throughput / Efficiency*, and *Latency / Response*).
- **Zero Backend Required:** Runs entirely client-side with static data and no API keys needed.

## Semiconductor Modules

| Designator | Module | Primary Role | Signal Color |
| :--- | :--- | :--- | :--- |
| **U0** | VRM & GaN Power ICs | Steps 48V DC busbar input down to regulated 0.8V–1.2V core rails | Red (`#EF4444`) |
| **U1** | Host CPU & AI GPUs | Core compute and parallel AI workloads linked over PCIe Gen5 & NVLink | Purple (`#A855F7`) |
| **U2** | BMC Controller | Out-of-band thermal monitoring, I2C/SMBus telemetry, and cooling fan PWM | Orange (`#F97316`) |
| **U3** | Optical Transceiver DSP | Converts green copper LAN electrical signals into blue 800G OFC laser pulses | Green / Blue (`#22C55E` / `#3B82F6`) |
| **U4** | 5G Baseband ASIC & GaN PA | Terminates eCPRI optical fronthaul and drives 28 GHz mmWave tower antennas | Cyan (`#06B6D4`) |
| **U5** | Satellite Modem & Ka-Band Amp | Non-terrestrial failover uplink beaming RF to LEO satellites | Gold (`#F59E0B`) |

## Signal Domains

- **VRM Power** — 48V DC busbar to processor core power rails
- **BMC I2C** — Out-of-band thermal sensors and fan PWM control
- **PCIe / NVLink** — High-speed CPU/GPU compute interconnect
- **Copper LAN** — Short-reach switch ingress and 1GbE management
- **OFC Optical Fiber** — Coherent 800G ZR+ laser transport
- **5G Tower** — eCPRI fronthaul to 28 GHz macro sector antennas
- **Satellite RF** — Ka-Band LEO failover uplink

## GitHub Pages Deployment

This repository deploys automatically to GitHub Pages via `.github/workflows/static.yml` whenever commits are pushed to the `main` branch (or triggered manually via **Actions → Deploy static content to Pages → Run workflow**):

1. Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**.
2. Push your code (including `.github/workflows/static.yml` and `public/assets/aistudio/*.mp4`) to `main`.
3. The workflow runs `npm install` and `npm run build` with relative asset paths (`base: './'` in `vite.config.ts`) and publishes `./dist` to:
   **https://bhuyanamitnishanka-debug.github.io/Data-Center-Rack-to-Edge-Interactive-Walkthrough/**

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Lucide React** icons
- Fonts: `Wix Madefor Display`, `Instrument Sans`, `Source Code Pro`, `Noto Sans Devanagari`, `Noto Sans Oriya`

## Project Structure

```text
├── .github/
│   └── workflows/
│       └── static.yml                # Automated GitHub Pages build & deploy workflow
├── index.html                        # Entry HTML, metadata, and Google Fonts
├── metadata.json                     # App name and description metadata
├── package.json                      # Dependencies and npm scripts
├── vite.config.ts                    # Vite config (relative base './' for GitHub Pages)
├── public/
│   ├── .nojekyll                     # Disables Jekyll processing on GitHub Pages
│   └── assets/aistudio/              # Embedded walkthrough MP4 video clips
└── src/
    ├── main.tsx                      # React root mount
    ├── index.css                     # Tailwind theme tokens, PCB grid & flow animations
    ├── App.tsx                       # Minimal header and 2-panel workspace layout
    ├── data/
    │   └── circuitData.ts            # Module specs, signal colors, chapters & EN/HI/OR essays
    └── components/
        ├── CircuitSchematic.tsx      # Interactive 6-module SVG schematic & legend
        ├── VideoWalkthrough.tsx      # HTML5 video player, tabs, chapters & local MP4 uploader
        └── EngineeringEssayCard.tsx  # Multilingual What/How/Why essay card & specs
```

## Getting Started

### Prerequisites
- Node.js 20+ (or Bun)

### Install & Run Locally

```bash
npm install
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

Click **Load .mp4** beneath the video player to preview any local `.mp4`, `.webm`, or `.mov` file instantly via browser object URL—no rebuild required.
