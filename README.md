# YouTube Smooth Volume

A Chrome extension that gives YouTube's existing volume controls finer adjustment near silence. It applies a fixed cubic curve while keeping the player's displayed percentages, mute behavior and original maximum.

[Download the source](https://github.com/suitablebat9/youtube-smooth-volume/archive/refs/heads/main.zip) · [Privacy policy](https://youtube-smooth-volume.pages.dev/)

Version 1.0.0 was submitted to the Chrome Web Store on December 27, 2026. The last confirmed status is pending review; the unpacked extension can be installed from this repository.

## Install

Use desktop Chrome 111 or later, or Brave. The real-player integration check used Brave; other Chromium browsers have not been tested.

1. Download and extract the source ZIP, or clone the repository. Keep the extracted folder in a permanent location.

2. Open `chrome://extensions` and turn on **Developer mode**.

3. Choose **Load unpacked** and select the repository folder containing `manifest.json`.

4. Allow access on the extension's listed YouTube sites, then reload any YouTube tabs already open.

The compiled `content.js` is included, so installation doesn't need a build tool. Brave also requires Developer mode to stay on for this unpacked installation. These steps follow Chrome's [unpacked-extension guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked).

Use YouTube's existing slider or keyboard volume controls. There is no replacement slider, popup or settings panel. To restore the original curve, disable or remove the extension and reload open YouTube pages.

## Volume curve

The extension maps a logical volume value `x` to media amplitude `x³`, then applies the inverse when the player reads it back. A 25% slider setting produces 1.5625% media amplitude; 50% produces 12.5%. Zero remains silent and full volume retains the original maximum.

![The cubic volume curve leaves more adjustment near silence and reaches the same maximum as the standard linear curve.](assets/screenshot-02-curve-1280x800.png)

This is a curve illustration, not an extension interface. Signal amplitude is not a percentage of perceived loudness. The curve changes volume adjustment; it does not normalize loudness between videos or boost the maximum.

## Site access and privacy

The content script runs only on the six HTTPS YouTube and YouTube embed hosts declared in [manifest.json](manifest.json), including matching player frames. Site access is needed to adjust the page's native media-volume property before the player initializes.

Volume values are processed locally. The extension does not access audio streams, collect browsing history, make network requests or use extension storage, accounts, analytics or remote scripts. See the [full privacy policy](docs/PRIVACY.md).

## Development

[Bun](https://bun.sh/) 1.4.5 is used for builds and tests. There are no package dependencies to install.

```sh
git clone https://github.com/suitablebat9/youtube-smooth-volume.git
cd youtube-smooth-volume
bun run build
bun test ./tests/
```

The TypeScript source is in [src/content.ts](src/content.ts). The build updates the checked-in `content.js`. The [test coverage notes](docs/TESTING.md) distinguish the automated media fixture from the real YouTube player check. Store copy and original artwork are kept in [store/](store/) and [assets/](assets/); the standalone policy page source is in [site/](site/).

## Compatibility

YouTube player changes or other volume extensions may affect compatibility. YouTube's own normalization and Stable volume features can also affect output.

The recorded live test covers one real embedded-player path in Brave. Chrome-branded builds, YouTube Music, ads, navigation and physical keyboard focus have not received exhaustive integration testing.

If the curve has no effect, confirm that the extension is enabled and has site access, then reload the page. An enabled extension with withheld site access cannot apply the curve.

YouTube Smooth Volume is independent of YouTube and Google and is not affiliated with or endorsed by either.
