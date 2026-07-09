# Strike Force Team Management System

A simple web app for managing friendly matches, training sessions, player availability, waitlists, and past results.

The project began with a real problem from a team manager:

> "When we get invites for friendly matches or training, I post them in the group as polls. Everyone clicks yes or no. When more players sign up than we need, it becomes difficult to track who responded first."

Strike Force replaces that manual process with one shared team page. Players can respond to upcoming events, while the app preserves signup order and automatically separates the selected squad from the waitlist.

## The Problem

Group-chat polls work until:

- More players respond “yes” than there are available places.
- The manager has to manually determine who signed up first.
- Match details become buried among other messages.
- Upcoming fixtures and past scorelines are difficult to find.
- Training attendance and match attendance are tracked separately.

## The Solution

Strike Force gives the team a lightweight hub where:

- Managers post friendly matches and training sessions.
- Players RSVP with their name and a **Yes** or **No** response.
- Confirmed players are selected in chronological signup order.
- Extra players are automatically placed on a waitlist.
- Managers can adjust squad limits and remove responses.
- Completed matches and scorelines remain available in match history.

## Features

### For Players

- View upcoming matches and training sessions.
- See dates, times, venues, opponents, and squad limits.
- Submit or update an RSVP.
- See the confirmed squad and ordered waitlist.
- Browse completed matches and scorelines.

### For Managers

- Unlock manager tools with a passcode.
- Create match and training invitations.
- Change the number of available player places.
- Remove individual RSVPs.
- Delete events.
- Record final scores and move fixtures into match history.
- Change the manager passcode.

## How Signup Priority Works

Every RSVP includes a timestamp.

1. Players who respond **Yes** are ordered by signup time.
2. The earliest responses fill the available squad places.
3. Once the player limit is reached, later responses join the waitlist.
4. A player changing from **No** to **Yes** joins the end of the current queue.

No spreadsheets, screenshots, or scrolling through poll responses required.

## Tech Stack

- React 19
- TypeScript
- Vite
- Express
- Tailwind CSS
- Motion
- Lucide React
- JSON file persistence

## Run Locally

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- npm

### Installation

```bash
git clone https://github.com/ACLUW/Strike-Force-Team-management-System.git
cd Strike-Force-Team-management-System
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The app creates `matches_db.json` automatically on first run. The initial manager passcode is:

```text
coach123
```

Change this passcode from the Manager Portal before using the app with a real team.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express server with Vite development middleware |
| `npm run lint` | Run TypeScript type checking |
| `npm run build` | Build the frontend and production server |
| `npm start` | Start the compiled production server |
| `npm run clean` | Remove generated build and local database files |

## Production Build

```bash
npm install
npm run build
npm start
```

The server listens on port `3000`.

> [!IMPORTANT]
> This is a full-stack application, so GitHub Pages alone cannot run it. GitHub hosts the public source code and this project page, while a platform that supports a persistent Node.js server is required for a live deployment.

## Deploy to Render

The repository includes a `render.yaml` Blueprint for a free Render web service.

1. Sign in to [Render](https://dashboard.render.com/).
2. Select **New** and then **Blueprint**.
3. Connect this GitHub repository.
4. Confirm the `strike-force-team-manager` service.
5. Apply the Blueprint and wait for the first deployment to finish.

Render will provide a public URL similar to:

```text
https://strike-force-team-manager.onrender.com
```

> [!WARNING]
> Render's free web services use an ephemeral filesystem. Match changes and passcode updates stored in `matches_db.json` can be lost when the service restarts, spins down, or redeploys. Use a paid persistent disk or migrate the app to a managed database before relying on it for permanent team data.

## Data and Security Notes

- Match data and the manager passcode are stored in `matches_db.json`.
- Manager access is designed for a small trusted group, not high-security authentication.
- The JSON file approach is suitable for a simple MVP or single-server deployment.
- A production version should use a managed database, environment-based secrets, authenticated sessions, validation, backups, and HTTPS.

## Project Vision

Keep team coordination simple:

- One link for the whole squad.
- One clear queue for player selection.
- One place for upcoming events and previous results.
- Less admin for the manager.

## Roadmap

- Player accounts and secure manager authentication
- Notifications and shareable invitation links
- Team and player profiles
- Multiple squads or clubs
- Database-backed persistence
- Attendance and performance statistics
- Mobile-friendly installable PWA

## Repository

Source code: [github.com/ACLUW/Strike-Force-Team-management-System](https://github.com/ACLUW/Strike-Force-Team-management-System)

Contributions, suggestions, and issue reports are welcome.
