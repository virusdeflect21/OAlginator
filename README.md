<p align="center">
  <img src="src/icon.png" width="96" alt="OAlginator icon">
</p>

<h1 align="center">OAlginator</h1>

<p align="center"><strong>Put Mateo O.Algo on your YouTube feed and all over the web.</strong></p>
<p align="center">Chrome · Brave · Firefox 140+</p>

<p align="center">
  <img src="src/stickers/001.webp" width="145" alt="Mateo sticker from the included pack">
  <img src="src/stickers/040.webp" width="145" alt="Another Mateo sticker">
  <img src="src/stickers/100.webp" width="145" alt="A third Mateo sticker">
</p>

## What it does

- **YouTube:** Mateo pops up at the bottom center of thumbnails, including new thumbnails as you scroll.
- **Other websites:** Transparent cutouts appear over supported images while keeping links clickable and the page layout intact.
- **Your feed, your rules:** Use the toolbar popup to pause overlays, limit them to **My websites**, or size YouTube portraits and other overlays separately.
- **Bring your own cutouts:** Start with 108 included stickers spanning reaction faces, costumes, the Jupiter Incident, and LARP. Import up to 120 more within a combined 4 MB limit.

## Install

Extract the ZIP for your browser from the release, or build both versions from source with Node.js 20 or newer. The build has zero npm dependencies.

```sh
npm run build
```

| Browser | Load the extension |
| --- | --- |
| Chrome / Brave | Open `chrome://extensions` or `brave://extensions`. Enable **Developer mode**, click **Load unpacked**, and select the extracted folder or `dist/chromium`. |
| Firefox 140+ | Open `about:debugging#/runtime/this-firefox`. Click **Load Temporary Add-on** and select `manifest.json` in the extracted folder or `dist/firefox`. |

Reload any tabs you already had open, then click OAlginator in the toolbar to adjust it. Firefox removes temporary add-ons when it closes. Permanent installation in standard Firefox requires a Mozilla-signed build.

## Website access

OAlginator runs on HTTP and HTTPS pages to find images and apply your website settings. Settings and imported stickers stay in local browser storage. The extension makes no requests to an external service. Browser-restricted pages, general CSS backgrounds, and images inside closed shadow roots are outside its coverage.

## Development

Run `npm test` to check site matching and bundled assets. GitHub Actions tests and builds both browser versions.
