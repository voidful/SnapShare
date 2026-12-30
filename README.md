# SnapShare

Send a short note or a URL from your phone to an open browser tab on your computer.
The controller also has presentation, touchpad and drawing modes. The current web app
uses React, PeerJS and WebRTC. It does not need a local Flask or Socket.IO backend.

[Compose configuration](docker-compose.yml) · [Web client](website)

## Try text sharing on one computer

From a checkout, use Node.js 22.13+ on the 22.x line or Node.js 24 LTS and npm.

```sh
cd website
npm ci
npm start
```

1. Open [the receiving tab](http://127.0.0.1:3000/SnapShare/?demo). If port 3000 is in use,
   run `PORT=3001 npm start` and append `?demo` to the URL printed by Vite.
2. Click **開啟傳送分頁** (open sender). Keep both tabs open in the **same browser
   profile**. The demo only uses BroadcastChannel inside this origin. It does not
   contact a PeerJS server or pair a phone.
3. Paste these two lines into **傳到電腦的文字** and press **傳送文字**.

   ```text
   Taipei 10:05
   會議室 B · bring a pen
   ```

4. Look for **電腦已收到文字** on the sender and both lines on the receiver.
   **複製文字** copies them. If the browser denies clipboard access, the text is
   selected for you to copy manually. **兩端清除** clears the displayed note
   and the sender's draft after confirmation. It cannot clear the OS clipboard.

The receiver shows only the latest note. If no confirmation arrives in six seconds,
check the receiver first. The sender keeps the text so you can retry. Close the
sender tab to return to the pairing screen. Refreshing a tab can discard unsaved text.

## Pair two devices

Open the computer page **without** `?demo`, using a URL the phone can reach.
The local development server listens on loopback by default. For a test on a trusted
LAN only, bind to the computer's LAN address with `npm start -- --host 192.168.1.23`
and open `http://192.168.1.23:3000/SnapShare/` on the computer. Substitute your own
LAN address in both places. Stop the development server when finished.
Use HTTPS for a hosted site. A phone's `localhost` points to the phone itself.

1. Leave the computer page open and scan the QR code with your phone, or open the
   pairing link on that device. Only share it with a device you control.
2. On the phone choose **文字** (text), then follow steps 3 and 4 above. Pick
   **連結** only if you want the computer tab to open a URL.
3. Use a fresh code after refreshing the receiver. Pair one controller at a time.
   For a quick connection check on one device, **在新分頁配對** opens the regular
   WebRTC controller in a second tab.

Real pairing needs access to PeerJS signaling and STUN services. Some networks
block peer connections. The local demo checks the text interaction only. Closing the
computer page ends the session. Keep pairing links private and use sample text when testing.

## Run with Docker

From the repository root, run `docker compose up --build`. The Compose file publishes
port 80. Open [the local demo](http://localhost/?demo), or the computer's LAN address
without `?demo` to pair a phone. Stop the service with `docker compose down`.

## Development

Inside `website/`, run `npm test` for the UI and transport tests, then
`npm run test:build` for both hosting paths. `npm run build` generates `build/`
for `/SnapShare/`. Use `PUBLIC_URL=/ npm run build` to serve at the root.
See [the web app guide](website/README.md) for custom output paths and CI options.

## License ![PyPI - License](https://img.shields.io/github/license/voidful/SnapShare)

* [License](LICENSE)

## Icons reference
<div>Icons made by <a href="https://icon54.com/" title="Pixel perfect">Pixel perfect</a> from <a href="https://www.flaticon.com/" title="Flaticon">www.flaticon.com</a></div>
