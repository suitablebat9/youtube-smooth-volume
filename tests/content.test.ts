import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const bundle = readFileSync(new URL("../content.js", import.meta.url), "utf8");

// This fixture models the native volume accessor's contract, not a browser.
// The production bundle is what runs; no production curve helper is reimplemented.
function harness(options: { host?: string; protocol?: string; configurable?: boolean; missing?: boolean } = {}) {
  const values = new WeakMap<object, number>();
  class Media {
    muted = false;
    constructor() { values.set(this, 1); }
    declare volume: number;
  }
  const original = {
    configurable: options.configurable ?? true,
    enumerable: true,
    get(this: object): number {
      if (!values.has(this)) throw new TypeError("Illegal invocation");
      return values.get(this)!;
    },
    set(this: object, input: unknown) {
      if (!values.has(this)) throw new TypeError("Illegal invocation");
      // Unary + intentionally follows ToNumber, including BigInt/Symbol errors.
      const value = +(input as number);
      if (!Number.isFinite(value)) throw new TypeError("Non-finite double");
      if (value < 0 || value > 1) {
        throw new DOMException("Volume outside [0, 1]", "IndexSizeError");
      }
      values.set(this, value);
    },
  };
  if (!options.missing) Object.defineProperty(Media.prototype, "volume", original);
  const location = { hostname: options.host ?? "www.youtube.com", protocol: options.protocol ?? "https:" };
  const scope: Record<string, unknown> = {
    HTMLMediaElement: Media,
    location,
    DOMException,
    console,
  };
  scope.window = scope;
  const existing = new Media();
  const install = () => runInNewContext(bundle, scope, { filename: "content.js" });
  install();
  return { Media, existing, original, install, scope };
}

function errorName(call: () => unknown): string {
  try { call(); return "NO_ERROR"; }
  catch (error) { return (error as Error).name; }
}

describe("curve", () => {
  test("a dense sweep uses cubic amplitude and preserves logical values", () => {
    const { Media, original } = harness();
    const media = new Media();
    let previous = -1;
    for (let i = 0; i <= 10_000; i++) {
      const logical = i / 10_000;
      media.volume = logical;
      const actual = original.get.call(media);
      expect(Math.abs(actual - logical ** 3)).toBeLessThan(1e-14);
      expect(Math.abs(media.volume - logical)).toBeLessThan(1e-12);
      expect(actual).toBeGreaterThan(previous);
      expect(actual).toBeGreaterThanOrEqual(0);
      expect(actual).toBeLessThanOrEqual(1);
      previous = actual;
    }
  });

  test("quiet slider positions have finer control, with unchanged endpoints", () => {
    const { Media, original } = harness();
    const media = new Media();
    for (const [logical, amplitude] of [[0, 0], [0.1, 0.001], [0.2, 0.008], [0.5, 0.125], [1, 1]]) {
      media.volume = logical!;
      expect(original.get.call(media)).toBeCloseTo(amplitude!, 12);
      expect(media.volume).toBeCloseTo(logical!, 12);
    }
    media.volume = 0.05;
    const first = original.get.call(media);
    media.volume = 0.1;
    const quietStep = original.get.call(media) - first;
    media.volume = 0.9;
    const loud = original.get.call(media);
    media.volume = 0.95;
    const loudStep = original.get.call(media) - loud;
    expect(quietStep).toBeLessThan(loudStep / 100);
  });

  test("repeated read-modify-write keyboard increments stay on the logical scale", () => {
    const { Media, original } = harness();
    const media = new Media();
    media.volume = 0;
    for (let i = 1; i <= 20; i++) {
      media.volume = Math.min(1, media.volume + 0.05);
      expect(media.volume).toBeCloseTo(i * 0.05, 12);
      expect(original.get.call(media)).toBeCloseTo((i * 0.05) ** 3, 12);
    }
  });
});

describe("contract", () => {
  test("mute remains independent of the stored level", () => {
    const { Media, original } = harness();
    const media = new Media();
    media.volume = 0.2;
    media.muted = true;
    expect(media.volume).toBeCloseTo(0.2, 12);
    expect(original.get.call(media)).toBeCloseTo(0.008, 12);
    media.volume = 0.3;
    expect(media.muted).toBe(true);
    media.muted = false;
    expect(media.volume).toBeCloseTo(0.3, 12);
  });

  test("new media instances inherit the installed curve", () => {
    const { Media, original, existing } = harness();
    expect(existing.volume).toBe(1);
    const later = new Media();
    later.volume = 0.25;
    expect(original.get.call(later)).toBeCloseTo(0.015625, 12);
    existing.volume = 0.25;
    expect(original.get.call(existing)).toBeCloseTo(0.015625, 12);
  });

  test("reinjection neither compounds the curve nor rewrites the accessor", () => {
    const { Media, original, install } = harness();
    const media = new Media();
    media.volume = 0.4;
    const before = Object.getOwnPropertyDescriptor(Media.prototype, "volume")!;
    install();
    install();
    const after = Object.getOwnPropertyDescriptor(Media.prototype, "volume")!;
    expect(after.get).toBe(before.get);
    expect(after.set).toBe(before.set);
    expect(media.volume).toBeCloseTo(0.4, 12);
    expect(original.get.call(media)).toBeCloseTo(0.064, 12);
    media.volume = 0.5;
    expect(original.get.call(media)).toBeCloseTo(0.125, 12);
  });

  test("accessor flags and invalid receiver errors are preserved", () => {
    const { Media, original } = harness();
    const descriptor = Object.getOwnPropertyDescriptor(Media.prototype, "volume")!;
    expect(descriptor.enumerable).toBe(original.enumerable);
    expect(descriptor.configurable).toBe(original.configurable);
    expect(errorName(() => descriptor.get!.call({}))).toBe("TypeError");
    expect(errorName(() => descriptor.set!.call({}, 0.5))).toBe("TypeError");
    expect(errorName(() => descriptor.get!.call(null))).toBe("TypeError");
    let conversions = 0;
    const input = { valueOf() { conversions++; return 0.5; } };
    expect(errorName(() => descriptor.set!.call({}, input))).toBe("TypeError");
    expect(conversions).toBe(0);
  });

  test("out-of-range and non-finite assignments retain native errors and previous volume", () => {
    const { Media, original } = harness();
    const media = new Media();
    media.volume = 0.4;
    for (const value of [-1, -0.01, 1.0001, 2]) {
      expect(errorName(() => { media.volume = value; })).toBe("IndexSizeError");
      expect(media.volume).toBeCloseTo(0.4, 12);
    }
    for (const value of [NaN, Infinity, -Infinity, undefined, Symbol("volume"), 1n]) {
      expect(errorName(() => { media.volume = value as number; })).toBe("TypeError");
      expect(original.get.call(media)).toBeCloseTo(0.064, 12);
    }
  });

  test("native string, null, boolean and object coercions are retained", () => {
    const { Media, original } = harness();
    const media = new Media();
    for (const [input, logical] of [["0.25", 0.25], [null, 0], [true, 1], [false, 0], ["", 0]]) {
      media.volume = input as number;
      expect(media.volume).toBeCloseTo(logical as number, 12);
      expect(original.get.call(media)).toBeCloseTo((logical as number) ** 3, 12);
    }
    let conversions = 0;
    media.volume = { valueOf() { conversions++; return 0.5; } } as unknown as number;
    expect(conversions).toBe(1);
    expect(original.get.call(media)).toBeCloseTo(0.125, 12);
  });

  test("non-configurable or unavailable accessors fail open without a page error", () => {
    expect(() => harness({ configurable: false })).not.toThrow();
    expect(() => harness({ missing: true })).not.toThrow();
    const { Media, original } = harness({ configurable: false });
    const media = new Media();
    media.volume = 0.5;
    expect(original.get.call(media)).toBe(0.5);
  });

  test("accidental execution on unrelated hosts does not alter media", () => {
    for (const host of ["example.com", "youtube.com.example.com", "evilyoutube.com", "youtube-nocookie.com.example.com"]) {
      const { Media, original } = harness({ host });
      const media = new Media();
      media.volume = 0.5;
      expect(original.get.call(media)).toBe(0.5);
      expect(Object.getOwnPropertyDescriptor(Media.prototype, "volume")!.get).toBe(original.get);
    }
  });

  test("non-HTTPS contexts and a missing media global are safe no-ops", () => {
    const { Media, original } = harness({ protocol: "http:" });
    const media = new Media();
    media.volume = 0.5;
    expect(original.get.call(media)).toBe(0.5);
    const scope = { location: { hostname: "www.youtube.com", protocol: "https:" } };
    expect(() => runInNewContext(bundle, scope)).not.toThrow();
  });

  test("every explicit YouTube host gets the same curve", () => {
    for (const host of ["www.youtube.com", "youtube.com", "m.youtube.com", "music.youtube.com", "www.youtube-nocookie.com", "youtube-nocookie.com"]) {
      const { Media, original } = harness({ host });
      const media = new Media();
      media.volume = 0.5;
      expect(original.get.call(media)).toBeCloseTo(0.125, 12);
    }
  });
});
