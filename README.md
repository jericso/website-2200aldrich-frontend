# 2200 Aldrich Frontend

Watch a Minneapolis intersection live, or replay a 10-minute clip from the last 48 hours.

**[Live demo](https://2200aldrich.prolegoma.com)** · [Backend code](https://github.com/jericso/website-2200aldrich-backend)

![Live camera view with the Request video panel open](docs/screenshot.png)

Built with React, Vite and Bootstrap.

## What it does

- **Live view:** embeds the camera's live stream, with a direct link to the feed.
- **Replay:** shows which times have footage, in the visitor's own time zone, so they can pick one that will work.
- **Checks before playing:** requests one byte of the clip first, so a problem can appear as a message and not a broken video player.
- **Same-origin API:** calls `/api/clips` on its own address, so it needs no CORS setup.

For how the camera, recording and video API fit together, see the [backend README](https://github.com/jericso/website-2200aldrich-backend#readme).

## Running it locally

```bash
npm install
npm run dev
```

Requests to `/api` need a proxy to a running backend, set in `vite.config.js`.