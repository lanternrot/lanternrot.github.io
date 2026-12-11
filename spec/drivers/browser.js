import { chromium } from "playwright-core";

const VERSION_URL = "https://raw.githubusercontent.com/Deltran/dorf/main/version.txt";
const SUBMIT_URL = "https://api.web3forms.com/submit";
export const OTHER_SITE = "https://other.example/";

export function launchBrowser() {
  return chromium.launch();
}

/**
 * Opens a page the way a visitor's browser does: one of the served site's, or the made-up other site that links to it. Two things we don't own are faked at
 * the network boundary, each read from `world` when the request is made: GitHub's version.txt (`world.answer`)
 * and the form service (`world.formService`: "takes" requests, recording them in `requests`, or "silent").
 */
export async function openPage(browser, origin, world, url) {
  // Reduced motion: a visitor who asked for it gets a link's scroll in one jump, so there is no animation to wait out.
  const context = await browser.newContext({ javaScriptEnabled: world.scripts, reducedMotion: "reduce", viewport: world.viewport });
  context.setDefaultTimeout(5000);
  const page = await context.newPage();
  const warnings = [];
  const requests = [];
  page.on("console", message => {
    if (message.type() === "warning") warnings.push(message.text());
  });
  // The clips are big and play on a loop; no example is about them, and a page that is always loading never settles.
  await page.route(url => url.pathname.endsWith(".mp4"), route => route.abort());
  await page.route(url => !url.href.startsWith(origin), route => {
    const requested = route.request().url();
    if (requested === OTHER_SITE) return route.fulfill({ status: 200, contentType: "text/html", body: "<title>Another site</title><a>lanternrot.com</a>" });
    if (requested === SUBMIT_URL) return answerFormService(route, world.formService, requests);
    if (requested !== VERSION_URL) return route.abort();
    return world.answer.kind === "version"
      ? route.fulfill({ status: 200, contentType: "text/plain", body: world.answer.text })
      : route.abort("failed");
  });
  await page.goto(url, { waitUntil: "networkidle" });
  return { page, context, warnings, requests };
}

function answerFormService(route, formService, requests) {
  if (formService === "silent") return route.abort("failed");
  requests.push(route.request().postDataJSON());
  return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) });
}
