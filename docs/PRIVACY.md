# Privacy policy for YouTube Smooth Volume

This policy describes **YouTube Smooth Volume version 1.0.0**.

## What the extension does

YouTube Smooth Volume gives YouTube's existing volume controls finer adjustment near silence. It changes the numeric media-volume setting locally in the page using a fixed cubic curve. It does not read, record or process the audio stream.

## Local processing

The extension receives numeric volume reads and writes to apply the curve and return the logical volume value to the page. It also checks the current page's hostname and protocol to limit execution to the supported HTTPS YouTube hosts. These values are used transiently for those functions; the extension does not log them, build a browsing record or store a copy.

The supported hosts are `www.youtube.com`, `youtube.com`, `m.youtube.com`, `music.youtube.com`, `www.youtube-nocookie.com` and `youtube-nocookie.com`. The script can run in matching frames, including YouTube's privacy-enhanced embedded players.

## Collection, storage and sharing

The extension does not collect or transmit personal data. It does not inspect video identities, watch history, credentials, page text or audio content. It does not use analytics, tracking, advertising, accounts, cookies, local storage or Chrome extension storage.

No volume history or other extension data is sent to the publisher or any third party. The extension has no backend service and makes no network requests. It does not sell data or use data for advertising, credit decisions or lending.

The extension does not create a stored user record, so there is no extension-held record to access, export or delete. YouTube and your browser may separately retain their own settings or data; this extension does not control their practices.

## Why site access is needed

Site access allows the extension to adjust the page's media-volume property before the player initializes. The script runs in the page's execution context so the existing player controls can use the adjusted behavior. Its declared access is limited to the supported YouTube hosts; it does not run on unrelated sites.

## Your controls

You can disable or remove the extension through your browser's extension manager. Reload open YouTube pages afterward to restore the original volume behavior. The extension has no separate settings panel.

## Support and contact

To contact the publisher, use the Support section of the extension's Chrome Web Store listing or the publisher contact email displayed there. Information you choose to include in a support request is provided through that support channel, rather than collected automatically by the extension. Share only what is needed to explain the issue and do not include passwords or other sensitive information.

Chrome Web Store support features and YouTube operate under their own privacy practices. This policy describes the extension itself.

## Changes

This policy will be updated if the extension's data practices change. The current policy is the version linked from the extension's Chrome Web Store listing.
