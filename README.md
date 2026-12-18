<p align="center"><a href="#quick-start-about-15-minutes-with-a-new-gravwell"><img src="docs/hero.png" alt="GUS Gravwell: See it. Ask it. Automate it." width="100%"></a></p>

# GUS Gravwell

A concept redesign of the Gravwell web app, built as a proof of concept. It runs on top of **your own** Gravwell instance through Gravwell's public API: search, cases, dashboards, an automation designer and a plain-language assistant, in one calm interface.

> **Unofficial.** This is a personal concept by Gustavo. It is not made by, endorsed by or affiliated with Gravwell. Automations in this app are **dry runs**: they never change anything in your Gravwell.

## See it work

**The mission.** Open a case and the evidence is right there. Run the search yourself, assign it to you, write the note. Nothing to switch tabs for.

![THE MISSION](docs/gifs/1-mission.gif)

**Autopilot.** Describe the response in plain English and the flow builds itself. Press Simulate and it runs against the case, with a human approval gate before anything destructive.

![AUTOPILOT](docs/gifs/2-autopilot.gif)

**Ask AI.** Add a wait, add an AI triage step, explain the whole flow. The assistant changes the flow for you, and every change can be undone.

![ASK AI](docs/gifs/3-ask-ai.gif)

**The bridge.** One screen, one plain sentence about what matters today, and Logbot to answer follow-ups about the data.

![THE BRIDGE](docs/gifs/4-bridge.gif)

The [40-second ad](docs/video/gus-gravwell-ad.mp4) strings them together.

## Install in 3 steps

```powershell
git clone https://github.com/Tootenramen/gus-gravwell.git
cd gus-gravwell
.\start.cmd          # Windows: double-click it. Mac/Linux: ./start.sh
```

The setup guide opens in your browser and walks you through the rest. **Try it without Gravwell:** open `app/index.html` straight from the folder and it runs on built-in demo data.

## Quick start (about 15 minutes with a new Gravwell)

1. Install [Node.js 18+](https://nodejs.org) (the only requirement; there is nothing to build).
2. Get a free Community Edition license and install Gravwell: <https://www.gravwell.io/download>
3. Run the guided setup:

   ```powershell
   .\start.ps1            # Windows, opens the setup guide
   ```
   ```bash
   ./start.sh             # Mac / Linux, opens the setup guide
   ```

   The guide walks you through license, install, data, and has a **Test connection** button.

Already have Gravwell running? Skip the guide:

```powershell
.\start.ps1 192.168.1.20
.\start.ps1 https://gravwell.example.com
```

Then open <http://127.0.0.1:8480/> and sign in with your Gravwell user.

## What is in here

| Path | What |
| --- | --- |
| `app/index.html` | The whole app, one file, no dependencies |
| `app/gw-proxy.mjs` | Local bridge: serves the app and forwards `/api` and websockets to your Gravwell |
| `setup/` | The guided setup page (served at `/setup`); `node setup/build-setup.mjs` rebuilds it |
| `start.ps1`, `start.sh`, `start.cmd` | One-command launchers |
| `source/` | Unbundled source and `build.mjs` (see `docs/DEVELOPING.md`) |
| `docs/SETUP.md` | The same setup walkthrough as text |

## How it connects

The browser talks to `127.0.0.1:8480`. The bridge forwards `/api/*` (including the search websocket) to the Gravwell address you give it. Your login token stays in your browser's local storage. No data goes anywhere else. Self-signed HTTPS certificates on your Gravwell are accepted by the bridge, since it only talks to the address you chose.

## Notes

- The demo story (case C-0001, the Moscow login) is sample data bundled in the app and shown when no Gravwell is connected. Once connected, searches and lists come from your instance.
- Space naming: Observatory = dashboards, Missions = cases, Telescope = Query Studio, Autopilot = automation, Star Charts = library, Cargo Bay = kits.
- "Ask AI" in Autopilot runs locally on built-in rules. It has a hook (`window.AIHOOK`) for plugging in a hosted model.
