# SnapShare web app

Use Node 22.13+ on the 22.x line or Node 24 LTS. From this directory run
`npm ci` followed by `npm start`. The Vite development server listens on
`127.0.0.1:3000`. If that port is occupied, set `PORT` before starting it.

Try the [offline pairing demo](http://127.0.0.1:3000/SnapShare/?demo)
in a single browser profile. Open the sender tab from the receiver and try
sending a short note. The [project guide](../README.md) explains real-device
pairing, support for phone controllers and network requirements.

## Test

- `npm test` runs the Vitest suite once. `npm test -- --watch` watches for edits.
- The previous CI invocation `npm test -- --watch=false --runInBand` also works.
- `npm run test:build` builds both hosting profiles in temporary directories,
  checks the paths and existence of the files referenced by each HTML entry,
  then removes only the temporary builds.

## Build

`npm run build` writes `build/` for hosting under `/SnapShare/`. Serve the
complete directory at that path. For a server at the domain root, including
the Docker image, run `PUBLIC_URL=/ npm run build`. Set `BUILD_PATH` for a
dedicated alternate destination. Vite clears the default build directory
between builds. Use a fresh directory for custom output.

The source entry is `index.html`. Vite copies static icons and the web app
manifest from `public/`. Static output is generated locally. The existing
GitHub Pages publish script is separate from a build.
