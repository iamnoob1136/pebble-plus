# Pebble+

A calm, local-first personal life planner. This repository contains the first working MVP: overview dashboard, daily planner, tasks, habits, focus timer, notes, goals and theme toggle.

## Run locally

No build step or package manager is required.

1. Clone the repository.
2. Open `index.html` in a browser, or serve the folder with any static web server.
3. Your data is saved in browser localStorage on that device.

## Deploy to GitHub Pages

The included GitHub Actions workflow publishes the static site whenever code is pushed to `main`.

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Push to `main` (or rerun the Actions workflow).
4. The site will be published at `https://iamnoob1136.github.io/pebble-plus/`.

## Current MVP scope

- Responsive desktop and mobile navigation
- Overview with task, habit and focus summaries
- Tasks with priority, time and completion state
- Daily timeline
- Habit tracking
- Focus timer (25 / 45 / 60 minutes)
- Notes and goals
- Light and dark themes
- Local persistence in the browser

## Product direction

The next milestones are health and fitness tracking, meals and grocery planning, personal finance, richer calendar controls, optional account sync, and an opt-in AI companion with a confirmation-first action system.

## Privacy and limitations

This MVP stores information in the browser on the current device. It does not yet include account sync, encryption at rest, cloud backup, notifications, or AI integration. Avoid entering highly sensitive information until those protections are implemented. Clearing browser data may erase this planner's local records.

## License

Copyright (c) 2026. Add a license before distributing the code under an open-source license.

## Google Calendar integration

Pebble+ includes an optional browser-based Google Calendar connection.

1. In [Google Cloud Console](https://console.cloud.google.com/), create or select a project.
2. Enable **Google Calendar API**.
3. Configure the OAuth consent screen / Google Auth Platform and add your Google account as a test user while the app is in testing.
4. Create an OAuth client ID of type **Web application**.
5. Add this authorised JavaScript origin: `https://iamnoob1136.github.io`.
6. Open Pebble+ → **Calendar**, paste the OAuth client ID, and choose **Connect Google**.
7. Approve the Calendar permission request.

The app requests the `calendar.events` scope so it can read, create, edit and delete events in the primary calendar. The OAuth client ID is not a secret; never put a client secret in this public repository. Access tokens are kept in memory and are not written to localStorage. After a page reload, reconnect to obtain a new access token.

Calendar events are fetched when you connect, refresh, or change the displayed month. Edits made in Pebble+ are sent to Google Calendar immediately. Changes made elsewhere in Google Calendar appear the next time you refresh. This static GitHub Pages version does not run background sync while the page is closed; that would require a backend and securely managed refresh tokens.


## ADHD-friendly Momentum workspace

The optional **Momentum** page adds low-friction supports for executive-function challenges:

- A daily Top 3 instead of another endless list.
- A brain-dump inbox that can turn captured thoughts into ordinary Pebble+ tasks.
- A task breakdown area for turning an overwhelming outcome into small next actions.
- Five-, fifteen- and twenty-five-minute focus starts.
- A distraction parking lot and a gentle restart prompt.
- A small dashboard summary of today's three priorities.

Momentum data is stored under its own \`pebble-plus-momentum-v1\` localStorage key. It does not rewrite or migrate the existing Pebble+ task, calendar, habit, notes, goals, Google Calendar, or theme data. It adds no streak penalties or shame-based scores. Like the rest of this static app, this feature is device/browser-local.

The feature design is informed by practical guidance from:
- [Leicestershire Partnership NHS Trust — ADHD strategies and support](https://www.leicspart.nhs.uk/while-you-wait/adhd/strategies-and-support/)
- [BMJ Best Practice — ADHD in adults: strategies for managing daily tasks](https://bestpractice.bmj.com/patient-leaflets/en-gb/download/1438269531193/Coping%20strategies%20for%20teenagers%20and%20adults%20with%20ADHD.pdf)
- [CHADD — Time Management and Using a Day Planner](https://chadd.org/wp-content/uploads/2018/05/Time-Management-and-Using-a-Day-Planner.pdf)
- [NICE guideline NG87 — ADHD: diagnosis and management](https://www.nice.org.uk/guidance/ng87)

These are optional self-management supports, not a diagnostic or treatment tool.


## Smart planning (SkedPal-inspired)

The **Smart plan** workspace adapts useful scheduling concepts: preferred-time maps, a daily time budget, deadline-aware scheduling across a seven-day horizon, and a priority board. Tasks can carry an estimated duration, deadline, priority and preferred time map. The scheduler places unfinished tasks into 15-minute-aligned slots and avoids overlapping Google Calendar events when those events have been loaded in the current session.

This is a local-first scheduling assistant, not a full clone of SkedPal's proprietary AI scheduler. It does not edit Google Calendar events, infer hospital duty hours, or run background rescheduling while the app is closed. Users choose their own availability and rebuild the plan when commitments change. Smart plan settings and generated blocks are stored separately under `pebble-plus-smartplan-v1`; existing task, habit, note, goal, calendar and theme data are preserved.


## Simplified workspace navigation

Pebble+ now uses four primary destinations: **Today**, **Plan**, **Calendar**, and **Library**. Task capture and voice planning live in Plan, alongside automatic scheduling. Task management and the Momentum tools remain one click away from Plan. Habits, Focus, Notes, Goals, and the daily timeline are grouped in Library rather than occupying permanent sidebar slots. The Today dashboard prioritises current tasks, habits, focus and upcoming calendar items. This is a navigation and information-architecture simplification; existing feature views, local data stores, Google Calendar integration, and theme preference are retained.
