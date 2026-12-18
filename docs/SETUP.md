# Setup, start to finish (text version of the guided setup)

For the clickable version run `start.ps1` / `start.sh`; it opens a guide at <http://127.0.0.1:8480/setup>.

## 1. Get a Community Edition license
Register at <https://www.gravwell.io/download>. Community Edition is free and permits commercial use, with a daily ingest limit stated on that page. You receive a license file by email.

## 2. Install Gravwell
- **Linux installer (Debian/Ubuntu):** download the installer from the page above and run `sudo bash gravwell_installer_*.sh`. Quick Start: <https://docs.gravwell.io/quickstart/quickstart.html>
- **Docker:** follow <https://docs.gravwell.io/configuration/docker.html>
- **VM:** create an Ubuntu Server VM your computer can reach, use the Linux installer inside it, and note its IP (`ip a`).

Check: open `http://YOUR-ADDRESS` and you should see Gravwell's login page.

## 3. Activate
Sign in as `admin` (set the password on first visit) and upload your license if asked. Docs: <https://docs.gravwell.io/license/license.html>

## 4. Add data
Install a Kit from Gravwell's Kits page for the logs you have, or follow Gravwell's ingest docs for syslog or files. The built-in demo story uses SSH authentication logs under the tag `linux-auth`.

## 5. Run this app
```
git clone https://github.com/Tootenramen/gus-gravwell.git
cd gus-gravwell
.\start.ps1 <gravwell address>        # Windows
./start.sh <gravwell address>         # Mac / Linux
```

## 6. Test and use
Open the guide's "Test connection" step, or just open <http://127.0.0.1:8480/> and sign in with your Gravwell user.

## Troubleshooting
- **Connection refused:** Gravwell is not listening on that address/port, or a firewall is in the way.
- **No answer:** wrong IP, or your machine cannot reach the VM's network.
- **Secure address:** prefix with `https://`.
- **Login works but searches are empty:** you have no data in the time window yet; the app defaults to the demo window of 2026-04-01 to 2026-04-03. Install a Kit or ingest data, and change the time range.
