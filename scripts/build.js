import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderScheduleGuide, renderScheduleHome, renderSitemap, robotsTxt, scheduleGuides } from "../lib/schedule-guides.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = path.join(rootDir, "dist");
const staticFiles = ["styles.css", "app.js", "favicon.svg"];
const venueImages = [
  "billboard-live-tokyo.webp",
  "blue-note-tokyo.jpg",
  "cotton-club.jpg",
];

await rm(outputDir, { recursive: true, force: true });
await mkdir(path.join(outputDir, "data"), { recursive: true });
await mkdir(path.join(outputDir, "assets", "venues"), { recursive: true });

await Promise.all(
  staticFiles.map((file) => copyFile(path.join(rootDir, file), path.join(outputDir, file))),
);
const [home, eventData] = await Promise.all([
  readFile(path.join(rootDir, "index.html"), "utf8"),
  readFile(path.join(rootDir, "data", "events.json"), "utf8"),
]);
const store = JSON.parse(eventData);
const buildTime = new Date();
await Promise.all([
  writeFile(path.join(outputDir, "index.html"), renderScheduleHome(home)),
  writeFile(path.join(outputDir, "data", "events.json"), eventData),
  writeFile(path.join(outputDir, "robots.txt"), robotsTxt),
  writeFile(path.join(outputDir, "sitemap.xml"), renderSitemap()),
  ...Object.keys(scheduleGuides).map(async (pathname) => {
    const directory = path.join(outputDir, pathname.slice(1));
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, "index.html"), renderScheduleGuide(pathname, store, buildTime));
  }),
]);
await Promise.all(
  venueImages.map((file) =>
    copyFile(
      path.join(rootDir, "assets", "venues", file),
      path.join(outputDir, "assets", "venues", file),
    ),
  ),
);

console.log(`Built static site in ${outputDir}`);
