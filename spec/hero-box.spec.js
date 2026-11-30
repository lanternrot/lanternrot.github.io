import test, { after, before } from "node:test";
import { launchBrowser } from "./drivers/browser.js";
import { scenario } from "./vocabulary/index.js";

let browser;
before(async () => { browser = await launchBrowser(); });
after(() => browser.close());

async function inScenario(example) {
  const visitor = scenario(browser);
  try {
    await example(visitor);
  } finally {
    await visitor.leave();
  }
}

// Story N: the hero box points at the newest news
//
// Rule N1: The hero box shows the newest post's title, whatever the post is about, and nothing from Dorf's published version.

// N1.1 The newest post isn't about Dorf
//   Given a Dorf post "Dorf 5.5.0: Bowl Night" for version 5.5.0, published Nov 29
//   And a Studio post "Now Showing opens: every friend gets a premiere", published Nov 30
//   And Dorf's published version is 5.5.0
//   When a visitor opens the home page
//   Then the hero box reads "Latest: Now Showing opens: every friend gets a premiere"
//   And it opens the Now Showing post
test("N1.1 The newest post isn't about Dorf", () => inScenario(async s => {
  s.aDorfPost({ title: "Dorf 5.5.0: Bowl Night", version: "5.5.0", published: "Nov 29" });
  s.aStudioPost({ title: "Now Showing opens: every friend gets a premiere", published: "Nov 30" });
  s.dorfsPublishedVersionIs("5.5.0");
  await s.aVisitorOpensTheHomePage();
  await s.expectTheHeroBoxReads("Latest: Now Showing opens: every friend gets a premiere");
  await s.expectTheHeroBoxOpensThePost("Now Showing opens: every friend gets a premiere");
}));

// N1.2 The newest post is a Dorf release, and a newer version is out
//   Given a Dorf post "Dorf 5.5.0: Bowl Night" for version 5.5.0, published Nov 29
//   And Dorf's published version is 5.5.1
//   When a visitor opens the home page
//   Then the hero box reads "Latest: Dorf 5.5.0: Bowl Night"
//   And it opens the Dorf 5.5.0 post
test("N1.2 The newest post is a Dorf release, and a newer version is out", () => inScenario(async s => {
  s.aDorfPost({ title: "Dorf 5.5.0: Bowl Night", version: "5.5.0", published: "Nov 29" });
  s.dorfsPublishedVersionIs("5.5.1");
  await s.aVisitorOpensTheHomePage();
  await s.expectTheHeroBoxReads("Latest: Dorf 5.5.0: Bowl Night");
  await s.expectTheHeroBoxOpensThePost("Dorf 5.5.0: Bowl Night");
}));
