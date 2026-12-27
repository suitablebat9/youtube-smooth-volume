/**
 * Give YouTube's existing controls finer resolution near silence.
 * Chrome runs this in the page's MAIN world before the player initializes.
 */
(() => {
  "use strict";

  const allowedHosts = new Set([
    "www.youtube.com",
    "youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "www.youtube-nocookie.com",
    "youtube-nocookie.com",
  ]);

  if (
    typeof location === "undefined" ||
    location.protocol !== "https:" ||
    !allowedHosts.has(location.hostname) ||
    typeof HTMLMediaElement === "undefined"
  ) {
    return;
  }

  const prototype = HTMLMediaElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(prototype, "volume");
  const marker = Symbol.for("youtube-smooth-volume.cubic.v1");

  if (
    !descriptor?.configurable ||
    !descriptor.get ||
    !descriptor.set ||
    Object.getOwnPropertyDescriptor(descriptor.get, marker)?.value === true
  ) {
    return;
  }

  const nativeGet = descriptor.get;
  const nativeSet = descriptor.set;

  function getVolume(this: HTMLMediaElement): number {
    // Inverse reads let YouTube keep its own slider, shortcuts and saved values.
    return Math.cbrt(nativeGet!.call(this));
  }

  function setVolume(this: HTMLMediaElement, value: number): void {
    // Preserve the native illegal-receiver check before coercing page input.
    nativeGet!.call(this);

    // Unary + follows Web IDL numeric coercion, including rejecting BigInt.
    const logical = +value;

    if (!Number.isFinite(logical) || logical < 0 || logical > 1) {
      // Let Chrome produce its own error for invalid values.
      nativeSet!.call(this, logical);
      return;
    }

    nativeSet!.call(this, logical ** 3);
  }

  // A mark on the accessor survives repeated script evaluation without placing
  // any application state or identifiers on window.
  Object.defineProperty(getVolume, marker, { value: true });
  Object.defineProperty(prototype, "volume", {
    ...descriptor,
    get: getVolume,
    set: setVolume,
  });
})();
