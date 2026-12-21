// Prints tools/trainee-brochure.html to the two PDFs behind the "Trainee info" button in the
// trainee section, one in Danish and one in English.
// Run after changing the brochure: node tools/gen-trainee-pdf.mjs
// Needs Edge or Chrome; set BROWSER=/path/to/browser if neither is found in the usual place.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(REPO, "tools/trainee-brochure.html");
const OUTPUTS = {
  en: "assets/trainee-info.pdf",
  da: "assets/trainee-info-da.pdf",
};

const candidates = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];
const browser = candidates.find((p) => p && fs.existsSync(p));
if (!browser) throw new Error("No Edge or Chrome found; set BROWSER=/path/to/browser");

// Edge can hand off to a background process and return before the PDF is written, so wait until the
// file exists and its size has stopped changing.
function waitForFile(file, ms = 30000) {
  const until = Date.now() + ms;
  let last = -1;
  while (Date.now() < until) {
    const size = fs.existsSync(file) ? fs.statSync(file).size : -1;
    if (size > 0 && size === last) return;
    last = size;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
  }
  throw new Error("Timed out waiting for " + file);
}

for (const [lang, file] of Object.entries(OUTPUTS)) {
  const out = path.join(REPO, file);
  fs.rmSync(out, { force: true });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "trainee-pdf-"));
  try {
    execFileSync(browser, [
      "--headless=new",
      "--disable-gpu",
      `--user-data-dir=${profile}`,
      "--no-pdf-header-footer",
      "--virtual-time-budget=5000",
      `--print-to-pdf=${out}`,
      pathToFileURL(SOURCE).href + "?lang=" + lang,
    ], { stdio: "ignore" });
    waitForFile(out);
  } finally {
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* still locked by Edge; the OS temp cleanup gets it */ }
  }
  console.log(`${lang}: ${file} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
}
