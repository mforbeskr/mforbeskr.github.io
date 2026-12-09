// Flattens each scene's layers (assets/scene/night-2-sky.svg, -far, -mid, ...) into one picture,
// assets/scene/night-2.webp, which is all the page shows. One flat image per scene keeps the
// scenery steady on every screen: no stack of full-screen layers for the graphics card to juggle.
// Run with: node tools/flatten-scene.mjs   (gen-scene.mjs runs it too). Needs Microsoft Edge.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(REPO, "assets/scene");
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const LAYERS = ["sky", "sky-fx", "far", "far-fx", "mid", "near", "front"];
const RASTER = ["webp", "avif", "png", "jpg", "jpeg", "svg"];
const W = 2560, H = 1440;

// Whatever file a layer has, your own raster first (see gen-scene.mjs).
const fileFor = (base) => RASTER.map((ext) => `${base}.${ext}`).find((f) => fs.existsSync(path.join(DIR, f)));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flatten-"));
try {
  for (const set of ["night", "day"]) {
    for (const k of [1, 2, 3]) {
      const files = LAYERS.map((l) => fileFor(`${set}-${k}-${l}`)).filter(Boolean)
        .filter((f) => !(f.includes("-fx.") && f.endsWith(".svg") && !fs.existsSync(path.join(DIR, f.replace("-fx.svg", ".svg")))));
      if (!files.length) continue;
      const urls = files.map((f) => pathToFileURL(path.join(DIR, f)).href);
      const page = path.join(tmp, `${set}-${k}.html`);
      fs.writeFileSync(page, `<!DOCTYPE html><body><script>
        const c = document.createElement("canvas"); c.width = ${W}; c.height = ${H};
        const g = c.getContext("2d");
        const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(u); i.src = u; });
        Promise.all(${JSON.stringify(urls)}.map(load)).then((imgs) => {
          imgs.forEach((i) => g.drawImage(i, 0, 0, ${W}, ${H}));
          document.body.textContent = "DATA:" + c.toDataURL("image/webp", 0.86);
        }, (u) => { document.body.textContent = "FAIL:" + u; });
      </script></body>`);
      const run = spawnSync(EDGE, [
        "--headless=new", "--disable-gpu", "--allow-file-access-from-files",
        `--user-data-dir=${path.join(tmp, "ud-" + set + k)}`, "--virtual-time-budget=30000", "--dump-dom",
        pathToFileURL(page).href,
      ], { encoding: "utf8", maxBuffer: 64 << 20 });
      const m = /DATA:data:image\/webp;base64,([A-Za-z0-9+/=]+)/.exec(run.stdout || "");
      if (!m) throw new Error(`${set}-${k}: ${(/FAIL:\S+/.exec(run.stdout || "") || ["no output"])[0]}`);
      const out = path.join(DIR, `${set}-${k}.webp`);
      fs.writeFileSync(out, Buffer.from(m[1], "base64"));
      console.log(`${path.relative(REPO, out)}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB  (${files.join(", ")})`);
    }
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
