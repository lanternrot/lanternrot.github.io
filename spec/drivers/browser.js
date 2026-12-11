import { chromium } from "playwright-core";

const VERSION_URL = "https://raw.githubusercontent.com/Deltran/dorf/main/version.txt";
const SUBMIT_URL = "https://api.web3forms.com/submit";

export function launchBrowser() {
  return chromium.launch();
}

/**
 * Opens a page of the served site the way a visitor's browser does. Two things we don't own are faked at
 * the network boundary, each read from `world` when the request is made: GitHub's version.txt (`world.answer`)
 * and the form service (`world.formService`: "takes" requests, recording them in `requests`, or "silent").
 */
export async function openPage(browser, origin, world, path) {
  // Reduced motion: a visitor who asked for it gets a link's scroll in one jump, so there is no animation to wait out.
  const context = await browser.newContext({ javaScriptEnabled: world.scripts, reducedMotion: "reduce" });
  context.setDefaultTimeout(5000);
  const page = await context.newPage();
  const warnings = [];
  const requests = [];
  page.on("console", message => {
    if (message.type() === "warning") warnings.push(message.text());
  });
  await page.route(url => !url.href.startsWith(origin), route => {
    const url = route.request().url();
    if (url === SUBMIT_URL) return answerFormService(route, world.formService, requests);
    if (url !== VERSION_URL) return route.abort();
    return world.answer.kind === "version"
      ? route.fulfill({ status: 200, contentType: "text/plain", body: world.answer.text })
      : route.abort("failed");
  });
  await page.goto(origin + path, { waitUntil: "networkidle" });
  return { page, context, warnings, requests };
}

function answerFormService(route, formService, requests) {
  if (formService === "silent") return route.abort("failed");
  requests.push(route.request().postDataJSON());
  return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) });
}
