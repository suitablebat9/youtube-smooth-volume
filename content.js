(() => {
  // src/content.ts
  (() => {
    const allowedHosts = new Set([
      "www.youtube.com",
      "youtube.com",
      "m.youtube.com",
      "music.youtube.com",
      "www.youtube-nocookie.com",
      "youtube-nocookie.com"
    ]);
    if (typeof location === "undefined" || location.protocol !== "https:" || !allowedHosts.has(location.hostname) || typeof HTMLMediaElement === "undefined") {
      return;
    }
    const prototype = HTMLMediaElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(prototype, "volume");
    const marker = Symbol.for("youtube-smooth-volume.cubic.v1");
    if (!descriptor?.configurable || !descriptor.get || !descriptor.set || Object.getOwnPropertyDescriptor(descriptor.get, marker)?.value === true) {
      return;
    }
    const nativeGet = descriptor.get;
    const nativeSet = descriptor.set;
    function getVolume() {
      return Math.cbrt(nativeGet.call(this));
    }
    function setVolume(value) {
      nativeGet.call(this);
      const logical = +value;
      if (!Number.isFinite(logical) || logical < 0 || logical > 1) {
        nativeSet.call(this, logical);
        return;
      }
      nativeSet.call(this, logical ** 3);
    }
    Object.defineProperty(getVolume, marker, { value: true });
    Object.defineProperty(prototype, "volume", {
      ...descriptor,
      get: getVolume,
      set: setVolume
    });
  })();
})();
