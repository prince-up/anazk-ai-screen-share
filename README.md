# Beam — one-click screen sharing

Beam lets one person share their screen and another watch it live in the browser,
over a direct peer-to-peer WebRTC connection. No install, no sign-up. Everyone can
see when a screen is being shared — it is ordinary, consensual screen sharing (like
Google Meet's "share screen" or Getscreen), not a hidden overlay.

## Files

- `index.html` — the whole app (host + viewer), with a 3D animated background.
- `three.min.js` — the 3D library, bundled locally so the page needs no CDN or internet to load its look.
- `server.js` — a tiny WebSocket signaling server (needed only for different devices).
- `package.json` — declares the one dependency (`ws`).

## How it works

1. The sharer clicks **Share my screen** and picks a window or the whole screen.
2. They get a short **code** and a **link**. They send either to the viewer.
3. The viewer opens the link (or enters the code) and sees the screen live.

The screen video travels **directly between the two browsers** (WebRTC). The signaling
server only passes the small "let's connect" messages; it never sees your screen.

## Try it on one computer (no server)

Open `index.html`, click **Share my screen**, copy the link, and open it in a second
tab. On the same computer the two tabs find each other through the browser itself, so
no server is needed. This is good for a quick demo.

## Use it across different devices / networks

Different devices can't use the browser-only channel, so run the signaling server:

```bash
npm install
npm start          # starts the server on port 8099
```

Put the server on a host with a public HTTPS/WSS address (Render, Railway, Fly.io, a
VPS with a reverse proxy, etc.). Browsers require a secure `wss://` address when the
page is served over HTTPS. Then point Beam at it in one of two ways:

- Add it to the URL: `index.html?server=wss://your-server`
- Or paste it into the **“Across different devices / networks?”** box on the home screen.

The share link Beam generates automatically carries the server address, so the viewer
connects to the same one.

## Deploy the page

`index.html` is a single static file — host it anywhere (GitHub Pages, Netlify,
Vercel, Cloudflare Pages, or your own site). Screen sharing needs **HTTPS** (or
`localhost`); browsers block `getDisplayMedia` on plain `http://`.

## Notes and limits

- Works in Chrome, Edge, and Firefox on desktop. Mobile browsers can **view** a shared
  screen but usually cannot share one (an OS limitation, not Beam's).
- This version is **view-only** — the viewer watches but cannot control the host's
  computer. That is deliberate; remote control is a much larger security surface.
- For many viewers at once or production scale, add a TURN server (for strict networks)
  and consider an SFU. The STUN servers configured by default cover most home networks.

## Customize

- Change the name/colours at the top of `index.html` (the `:root` CSS variables).
- Change the signaling port with the `PORT` environment variable for `server.js`.
