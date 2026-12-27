import { describe, expect, test } from "bun:test";
import { readFileSync, statSync } from "node:fs";
import { Script } from "node:vm";

const root = new URL("../", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("manifest.json", root), "utf8"));
const bundle = readFileSync(new URL("content.js", root), "utf8");

describe("package", () => {
  test("a Manifest V3 script starts in YouTube's MAIN world before page code", () => {
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.name).toBe("YouTube Smooth Volume");
    expect(manifest.minimum_chrome_version).toBe("111");
    expect(manifest.content_scripts).toHaveLength(1);
    const script = manifest.content_scripts[0];
    expect(script.js).toEqual(["content.js"]);
    expect(script.world).toBe("MAIN");
    expect(script.run_at).toBe("document_start");
    expect(script.all_frames).toBe(true);
    expect(script.matches.slice().sort()).toEqual([
      "https://www.youtube.com/*",
      "https://youtube.com/*",
      "https://m.youtube.com/*",
      "https://music.youtube.com/*",
      "https://www.youtube-nocookie.com/*",
      "https://youtube-nocookie.com/*",
    ].sort());
  });

  test("no additional APIs, background task, externally accessible code or remote resources are declared", () => {
    for (const key of ["permissions", "optional_permissions", "host_permissions", "optional_host_permissions"]) {
      expect(manifest[key] ?? []).toEqual([]);
    }
    for (const key of ["background", "web_accessible_resources", "externally_connectable", "content_security_policy", "update_url", "action"]) {
      expect(manifest[key]).toBeUndefined();
    }
    const script = manifest.content_scripts[0];
    expect(script.css ?? []).toEqual([]);
    expect(script.match_about_blank ?? false).toBe(false);
    expect(script.match_origin_as_fallback ?? false).toBe(false);
  });

  test("runtime is standalone parseable JavaScript without network or extension-storage calls", () => {
    expect(() => new Script(bundle, { filename: "content.js" })).not.toThrow();
    expect(bundle).not.toMatch(/\b(?:fetch|importScripts|XMLHttpRequest|WebSocket|AudioContext)\s*\(/);
    expect(bundle).not.toMatch(/\bchrome\s*\.\s*(?:storage|tabs|scripting)\b/);
    expect(bundle).not.toMatch(/\b(?:eval|Function)\s*\(/);
    expect(bundle).not.toMatch(/https?:\/\//);
  });

  test("install files and editable TypeScript source are present", () => {
    for (const file of ["manifest.json", "content.js", "README.md", "src/content.ts", "build.ts", "package.json"]) {
      expect(statSync(new URL(file, root)).size).toBeGreaterThan(0);
    }
    const readme = readFileSync(new URL("README.md", root), "utf8");
    expect(readme).toContain("chrome://extensions");
    expect(readme).toMatch(/Developer mode/i);
    expect(readme).toMatch(/Load unpacked/i);
    expect(readme).toMatch(/reload|refresh/i);
    const pkg = JSON.parse(readFileSync(new URL("package.json", root), "utf8"));
    expect(Object.keys(pkg.dependencies ?? {})).toHaveLength(0);
    expect(Object.keys(pkg.devDependencies ?? {})).toHaveLength(0);
  });
});
