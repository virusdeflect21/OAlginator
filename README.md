# OAlginator

A browser extension that adds Mateo O.Algo portraits to the bottom center of YouTube thumbnails and overlays cutouts on other web images. Runs on all supported websites by default. Use the toolbar popup to turn it off, switch to My websites and add specific domains, adjust the YouTube portrait height and other image size separately, or import your own transparent images.

## Install from source

Run `npm run build` with Node.js 20 or newer. The build needs no npm packages.

- **Chrome** — Visit `chrome://extensions`, enable Developer mode, click **Load unpacked**, and select `dist/chromium`.
- **Brave** — Visit `brave://extensions` and follow the same steps.
- **Firefox 140+** — Visit `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `dist/firefox/manifest.json`. Temporary add-ons expire when Firefox closes. Permanent installation on standard Firefox requires a Mozilla-signed build.

Reload tabs that were open before installation.

## Stickers

The included pack contains 108 photorealistic Mateo cutouts generated from the supplied reference photo, including everyday reactions, costume and hobby poses, chaotic keys poses, and Jupiter Incident astronaut scenes, including cameos, plus four LARP portraits. Each WebP has a transparent background. You can import up to 120 more from the popup, within a 4 MB combined storage limit. Imported files keep existing transparency.

## Website access

OAlginator requests access to HTTP and HTTPS pages so its all-websites mode and website list can update in open tabs. It draws overlays on visible HTML images and YouTube thumbnail containers while preserving links, clicks, and layout. Browser-restricted pages, general CSS backgrounds, and images inside closed shadow roots are outside its coverage. Settings and imports stay in local browser storage. The extension makes no requests to an external service.

## Development

Run `npm test` for site matching and asset checks. The GitHub Actions workflow runs these checks and publishes Chromium and Firefox build folders as workflow artifacts.
