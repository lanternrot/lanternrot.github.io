import { chromium } from "playwright-core";

const VERSION_URL = "https://raw.githubusercontent.com/Deltran/dorf/main/version.txt";

export function launchBrowser() {
  return chromium.launch();
}

/** Opens a page of the served site the way a visitor's browser does; `answer` is how GitHub replies about version.txt. */
export async function openPage(browser, origin, { path = "/", scripts = true, answer }) {
  const context = await browser.newContext({ javaScriptEnabled: scripts });
  context.setDefaultTimeout(5000);
  const page = await context.newPage();
  const warnings = [];
  page.on("console", message => {
    if (message.type() === "warning") warnings.push(message.text());
  });
  await page.route(url => !url.href.startsWith(origin), route => {
    if (route.request().url() !== VERSION_URL) return route.abort();
    return answer.kind === "version"
      ? route.fulfill({ status: 200, contentType: "text/plain", body: answer.text })
      : route.abort("failed");
  });
  await page.goto(origin + path, { waitUntil: "networkidle" });
  return { page, context, warnings };
}
