import assert from "node:assert/strict";
import { openPage } from "../drivers/browser.js";
import { buildSite, serve } from "../drivers/site.js";

const MONTHS = { Nov: "11", Dec: "12" };

function slugOf(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function aPost({ title, kind, version, published }) {
  const [month, day] = published.split(" ");
  const date = `2025-${MONTHS[month]}-${day.padStart(2, "0")}`;
  const lines = [`title: ${JSON.stringify(title)}`, `kind: ${kind}`];
  if (version) lines.push(`version: ${version}`);
  lines.push(`summary: ${JSON.stringify(title)}`, `date: ${date} 12:00:00 -0500`);
  return { title, file: `${date}-${slugOf(title)}.md`, text: `---\n${lines.join("\n")}\n---\n${title}\n` };
}

/** One visitor's world: the posts that exist, what Dorf publishes, and the page they open. */
export function scenario(browser) {
  const posts = [];
  const world = { answer: undefined, scripts: true };
  let site;
  let visit;

  const heroBox = () => visit.page.locator(".chip");

  return {
    aDorfPost: args => posts.push(aPost({ ...args, kind: "Dorf" })),
    aStudioPost: args => posts.push(aPost({ ...args, kind: "Studio" })),
    dorfsPublishedVersionIs: text => { world.answer = { kind: "version", text }; },

    async aVisitorOpensTheHomePage() {
      site = await serve(buildSite(posts));
      visit = await openPage(browser, site.origin, world);
    },

    async expectTheHeroBoxReads(text) {
      assert.equal((await heroBox().innerText()).replace(/\s+/g, " ").trim().replace(/ →$/, ""), text);
    },

    async expectTheHeroBoxOpensThePost(title) {
      await heroBox().click();
      assert.equal(await visit.page.locator("h1").innerText(), title);
    },

    async leave() {
      await visit?.context.close();
      await site?.close();
    },
  };
}
