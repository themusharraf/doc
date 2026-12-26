/**
 * Renders cover scenes from scripts/covers at 3840x2160 with a local Chrome:
 *   npm run visuals:cover -- rag public/visuals/ai/rag-hero.webp
 *   npm run visuals:cover -- topics:cpu public/visuals/infrastructure/cpu.webp
 */
import { execFile } from "node:child_process";
import { createReadStream, existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";

const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TYPES = { ".html": "text/html", ".js": "text/javascript" };

const [name, output] = process.argv.slice(2);
if (!name || !output) throw new Error("Usage: npm run visuals:cover -- <scene> <output.webp>");
const root = process.cwd();
const [file, scene] = name.split(":");
const page = `/scripts/covers/${file}.html`;
if (!existsSync(path.join(root, page))) throw new Error(`No such cover scene: ${page}`);
if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME}. Set CHROME_PATH.`);

const server = createServer((request, response) => {
  const target = path.join(root, path.normalize(new URL(request.url, "http://localhost").pathname));
  if (!target.startsWith(root + path.sep) || !(path.extname(target) in TYPES) || !existsSync(target)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "Content-Type": TYPES[path.extname(target)] });
  createReadStream(target).pipe(response);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

const folder = await mkdtemp(path.join(tmpdir(), "cover-"));
try {
  // The visible area is shorter than the window, so the window is taller than the picture.
  const screenshot = path.join(folder, "cover.png");
  await promisify(execFile)(
    CHROME,
    [
      "--headless=new", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=3840,2400",
      "--virtual-time-budget=20000", `--user-data-dir=${path.join(folder, "profile")}`,
      `--screenshot=${screenshot}`, `http://127.0.0.1:${server.address().port}${page}${scene ? `?scene=${scene}` : ""}`,
    ],
    { timeout: 90_000 },
  );
  const info = await sharp(screenshot).extract({ left: 0, top: 0, width: 3840, height: 2160 }).webp({ quality: 86 }).toFile(output);
  console.log(`${output}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
} finally {
  server.close();
  await rm(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
