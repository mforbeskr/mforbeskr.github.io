// Prints resume.html (using its print styles) to the PDFs that the resume's download button serves,
// one in English and one in Danish.
// Run after changing the resume: node tools/gen-cv-pdf.mjs
// Needs Edge or Chrome; set BROWSER=/path/to/browser if neither is found in the usual place.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUTS = {
  en: "assets/Magnus-Forbes-Kjaer-Rasmussen-CV.pdf",
  da: "assets/Magnus-Forbes-Kjaer-Rasmussen-CV-da.pdf",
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

// The phone number goes on the downloadable PDF only, never into the site's HTML or this repo.
// It's read from tools/cv-private.json ({ "phone": "+45 12 34 56 78" }, git-ignored) and put into a
// temporary copy of resume.html that is printed and then deleted.
const privateFile = path.join(REPO, "tools/cv-private.json");
const phone = fs.existsSync(privateFile) ? JSON.parse(fs.readFileSync(privateFile, "utf8")).phone : "";
if (!phone) console.warn("No phone in tools/cv-private.json: the PDFs are printed without one.");
const PHONE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.96.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
const resume = fs.readFileSync(path.join(REPO, "resume.html"), "utf8");
const marker = /(<dd data-i18n="cv\.location">[^<]*<\/dd>\s*<\/div>)/;
if (phone && !marker.test(resume)) throw new Error("Location row not found in resume.html");
const printable = phone
  ? resume.replace(marker, (m) => m + `<div>${PHONE_ICON}<dt data-i18n="cv.phone">Phone</dt><dd><a href="tel:${phone.replace(/\s/g, "")}">${phone}</a></dd></div>`)
  : resume;
const printFile = path.join(REPO, ".cv-print.html");
fs.writeFileSync(printFile, printable);

for (const [lang, file] of Object.entries(OUTPUTS)) {
  const out = path.join(REPO, file);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "cv-pdf-"));
  try {
    execFileSync(browser, [
      "--headless=new",
      "--disable-gpu",
      `--user-data-dir=${profile}`,
      "--no-pdf-header-footer",
      "--virtual-time-budget=5000",
      `--print-to-pdf=${out}`,
      pathToFileURL(printFile).href + "?lang=" + lang,
    ], { stdio: "ignore" });
  } finally {
    fs.rmSync(profile, { recursive: true, force: true });
  }
  console.log(file, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
}
fs.rmSync(printFile, { force: true });
