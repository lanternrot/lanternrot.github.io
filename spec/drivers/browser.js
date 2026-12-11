import { chromium } from "playwright-core";

const VERSION_URL = "https://raw.githubusercontent.com/Deltran/dorf/main/version.txt";

export function launchBrowser() {
  return chromium.launch();
}

/** Opens a page of the served site the way a visitor's browser does; `world.answer` is how GitHub replies about version.txt, read when the request is made. */
export async function openPage(browser, origin, world, path) {
  const context = await browser.newContext({ javaScriptEnabled: world.scripts });
  context.setDefaultTimeout(5000);
  const page = await context.newPage();
  const warnings = [];
  page.on("console", message => {
    if (message.type() === "warning") warnings.push(message.text());
  });
  await page.route(url => !url.href.startsWith(origin), route => {
    if (route.request().url() !== VERSION_URL) return route.abort();
    return world.answer.kind === "version"
      ? route.fulfill({ status: 200, contentType: "text/plain", body: world.answer.text })
      : route.abort("failed");
  });
  await page.goto(origin + path, { waitUntil: "networkidle" });
  return { page, context, warnings };
}
