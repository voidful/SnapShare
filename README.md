# SnapShare

Send a short note or a URL from your phone to an open browser tab on your computer.
The controller also has presentation, touchpad and drawing modes. The current web app
uses React, PeerJS and WebRTC. It does not need a local Flask or Socket.IO backend.

## Try text sharing on one computer

From a checkout, use Node.js 22 and npm. This starts a local development server.

```sh
cd website
npm ci
npm start
```

1. Open [the receiving tab](http://localhost:3000/SnapShare/?demo). If the server
   chose another port, append `?demo` to the URL printed by the server.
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
For development on a trusted LAN, use the computer's network address on both devices,
for example `http://192.168.1.23:3000/SnapShare/` with your own address and port.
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

Inside `website/`, run `npm test -- --watch=false --runInBand`. The default production
build targets `/SnapShare/`. Use `PUBLIC_URL=/ npm run build` for a web server at the root.
Set `BUILD_PATH` to a separate output directory to leave a checked-in `build/` untouched.

## License ![PyPI - License](https://img.shields.io/github/license/voidful/SnapShare)

* [License](LICENSE)

## Icons reference
<div>Icons made by <a href="https://icon54.com/" title="Pixel perfect">Pixel perfect</a> from <a href="https://www.flaticon.com/" title="Flaticon">www.flaticon.com</a></div>
