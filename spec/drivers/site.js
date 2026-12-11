import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const LEFT_OUT = new Set(["_posts", "_site", ".git", ".jekyll-cache", "node_modules", "spec", "tests"]);
const LINKED = new Set(["vendor", ".bundle"]);
const RUBY_BIN = join(process.env.HOME, ".local/ruby-3.4/bin");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".xml": "application/xml" };

/** Builds the real site with the real Jekyll from a copy of the source whose _posts/ holds only `posts`. A build that stops throws, with Jekyll's own words in `stdout` and `stderr`. */
export function buildSite(posts) {
  const dir = mkdtempSync(join(tmpdir(), "lanternrot-spec-"));
  const source = join(dir, "source");
  const built = join(dir, "built");
  mkdirSync(join(source, "_posts"), { recursive: true });
  for (const entry of readdirSync(ROOT)) {
    if (LEFT_OUT.has(entry)) continue;
    if (LINKED.has(entry)) symlinkSync(join(ROOT, entry), join(source, entry));
    else cpSync(join(ROOT, entry), join(source, entry), { recursive: true });
  }
  for (const post of posts) writeFileSync(join(source, "_posts", post.file), post.text);
  try {
    execFileSync("bundle", ["exec", "jekyll", "build", "-d", built], {
      cwd: source,
      env: { ...process.env, PATH: `${RUBY_BIN}:${process.env.PATH}` },
      stdio: "pipe",
    });
  } catch (error) {
    rmSync(dir, { recursive: true, force: true });
    throw error;
  }
  return { dir, built };
}

/** Serves a built site on localhost. */
export async function serve({ dir, built }) {
  const server = createServer((request, response) => {
    let path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (path.endsWith("/")) path += "index.html";
    try {
      const body = readFileSync(join(built, path));
      response.writeHead(200, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream" });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(done => server.listen(0, "127.0.0.1", done));
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: async () => {
      await new Promise(done => server.close(done));
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
