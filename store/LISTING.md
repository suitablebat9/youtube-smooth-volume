# Chrome Web Store listing

Listing copy for version 1.0.0, submitted on December 27, 2026. Submission does not imply Google approval or public availability.

| Field | Value |
| --- | --- |
| Name | YouTube Smooth Volume |
| Summary | Finer control near silence using YouTube's existing volume slider and keyboard shortcuts. |
| Language | English |
| Category | Tools |
| Privacy policy | https://youtube-smooth-volume.pages.dev/ |

## Description

Make quiet listening easier with YouTube's existing volume controls.

YouTube Smooth Volume gives the lower end of the volume slider finer adjustment. Move the same slider or use the same keyboard volume shortcuts, with smaller changes near silence and the original maximum at full volume.

- Keep the familiar player controls; there is no replacement slider or settings panel.

- Keep the displayed volume percentages and keyboard steps.

- Keep normal mute and unmute behavior.

- Apply the adjustment automatically on supported YouTube pages after a reload.

How it works: the extension applies a fixed cubic volume curve. For example, a 50% slider setting maps to 12.5% media amplitude. This changes the control curve; it does not equalize loudness between videos or boost the maximum volume.

Privacy: volume values are processed locally in the page. The extension does not collect or transmit personal data, watch history, video identities or audio content. It has no analytics, accounts or extension storage.

Site access is limited to the listed YouTube hosts, including YouTube Music and YouTube's privacy-enhanced embedded player hosts. Access is needed to adjust the page's media-volume property before the player initializes. It does not run on unrelated sites.

After installation, reload any open YouTube tabs. To restore the original volume curve, disable or remove the extension and reload those tabs.

If your browser withholds site access, allow the extension on its listed YouTube sites and reload the page.

YouTube Smooth Volume is an independent extension and is not affiliated with or endorsed by YouTube or Google.

## Assets

The [assets directory](../assets/) contains the original 128px store icon, two 1280×800 screenshots, optional 440×280 and 1400×560 promotional images, and editable SVG sources. The player screenshot uses a real YouTube embed on a labelled demonstration page. The curve image is an explanatory illustration; neither adds controls to the extension.

Package metadata comes from [manifest.json](../manifest.json). Future releases need an incremented version, a runtime-only ZIP with the manifest at its root, and disclosures that match the shipped code. See Google's [package preparation](https://developer.chrome.com/docs/webstore/prepare) and [listing guidance](https://developer.chrome.com/docs/webstore/cws-dashboard-listing).
