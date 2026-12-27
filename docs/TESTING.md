# Testing

The automated suite runs the generated extension script against a media-accessor fixture and checks the installable package. It verifies the volume mapping and browser API contracts without playing audio.

## Run locally

Use Bun **1.4.5**, the version used to build and test the checked-in runtime. From the repository root:

```sh
bun run build
bun test ./tests/
git diff --exit-code -- content.js
```

There are no package dependencies to install. The final command checks that rebuilding reproduces the checked-in `content.js`; a diff means the source, generated file or build environment needs reconciling.

## Automated coverage

The 17 tests execute the generated `content.js`, rather than a separate implementation of its curve.

| Area | Coverage |
| --- | --- |
| Volume curve | 10,001 positions from zero to one, cubic amplitude, monotonicity, endpoints and inverse readback |
| Existing controls | Logical read-modify-write increments and independent mute state |
| Media API behavior | Input coercion, invalid values, illegal receivers and accessor flags |
| Installation behavior | Repeat injection, new media instances, unavailable accessors and host/protocol restrictions |
| Package | Manifest V3, early MAIN-world injection, six explicit HTTPS hosts, standalone JavaScript and required project files |
| Capability limits | No extra Chrome API permissions, background task or network/storage calls in the bundle |

GitHub Actions runs the same build and tests for relevant pushes and pull requests, then checks for a generated-runtime diff. The workflow uses Bun 1.4.5 and a read-only repository token; it does not publish the extension.

## Browser coverage and limits

The installed extension was also checked in Brave against one real YouTube embedded-player path at **0%, 5%, 10%, 25%, 50%, 75% and 100%**. Native amplitude, logical readback and mute state were inspected; for example, a logical 25% produced native amplitude `0.015625`.

The automated media fixture is not a browser integration test. Neither it nor the embedded-player check establishes exhaustive coverage of Chrome, YouTube Music, ads, navigation, other player variants or physical keyboard input. The tests do not measure perceived loudness or differences in recording levels between videos.
