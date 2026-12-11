import { example } from "./vocabulary/index.js";

// Story D: Dorf's version, now on the Dorf page
//
// Rule D1: The Dorf page's version note says which Dorf version is out. The home page has no version note. "What's new" opens that version's post when it has one.

// D1.1 Out and posted, with Studio news on top
//   Given a Dorf post "Dorf 5.5.0: Bowl Night" for version 5.5.0, published Nov 29
//   And a Studio post "Now Showing opens: every friend gets a premiere", published Nov 30
//   And Dorf's published version is 5.5.0
//   When a visitor opens the Dorf page
//   Then the Dorf page's version note reads "Android only · free · Now on 5.5.0 · What's new →"
//   And "What's new" opens the Dorf 5.5.0 post
example("D1.1 Out and posted, with Studio news on top", async s => {
  s.aDorfPost({ title: "Dorf 5.5.0: Bowl Night", version: "5.5.0", published: "Nov 29" });
  s.aStudioPost({ title: "Now Showing opens: every friend gets a premiere", published: "Nov 30" });
  s.dorfsPublishedVersionIs("5.5.0");
  await s.aVisitorOpensTheDorfPage();
  await s.expectTheDorfPagesVersionNoteReads("Android only · free · Now on 5.5.0 · What's new →");
  await s.expectWhatsNewOpensThePost("Dorf 5.5.0: Bowl Night");
});

// D1.2 A release with no post (not yet, or never)
//   Given a Dorf post "Dorf 5.5.0: Bowl Night" for version 5.5.0, published Nov 29
//   And Dorf's published version is 5.5.1
//   When a visitor opens the Dorf page
//   Then the Dorf page's version note reads "Android only · free · Now on 5.5.1"
example("D1.2 A release with no post (not yet, or never)", async s => {
  s.aDorfPost({ title: "Dorf 5.5.0: Bowl Night", version: "5.5.0", published: "Nov 29" });
  s.dorfsPublishedVersionIs("5.5.1");
  await s.aVisitorOpensTheDorfPage();
  await s.expectTheDorfPagesVersionNoteReads("Android only · free · Now on 5.5.1");
});

// D1.3 The next release's post is up before the release
//   Given a Dorf post "Dorf 5.5.0: Bowl Night" for version 5.5.0, published Nov 29
//   And a Dorf post "Dorf 5.6.0: First Frost" for version 5.6.0, published Dec 1
//   And Dorf's published version is 5.5.0
//   When a visitor opens the Dorf page
//   Then the Dorf page's version note reads "Android only · free · Now on 5.5.0 · What's new →"
//   And "What's new" opens the Dorf 5.5.0 post
example("D1.3 The next release's post is up before the release", async s => {
  s.aDorfPost({ title: "Dorf 5.5.0: Bowl Night", version: "5.5.0", published: "Nov 29" });
  s.aDorfPost({ title: "Dorf 5.6.0: First Frost", version: "5.6.0", published: "Dec 1" });
  s.dorfsPublishedVersionIs("5.5.0");
  await s.aVisitorOpensTheDorfPage();
  await s.expectTheDorfPagesVersionNoteReads("Android only · free · Now on 5.5.0 · What's new →");
  await s.expectWhatsNewOpensThePost("Dorf 5.5.0: Bowl Night");
});

// D1.4 The home page has no version note
//   Given a Dorf post "Dorf 5.5.0: Bowl Night" for version 5.5.0, published Nov 29
//   And Dorf's published version is 5.5.0
//   When a visitor opens the home page
//   Then the home page has no version note
example("D1.4 The home page has no version note", async s => {
  s.aDorfPost({ title: "Dorf 5.5.0: Bowl Night", version: "5.5.0", published: "Nov 29" });
  s.dorfsPublishedVersionIs("5.5.0");
  await s.aVisitorOpensTheHomePage();
  await s.expectTheHomePageHasNoVersionNote();
});

// Rule D2: When Dorf's published version can't be read, or the visitor's browser runs no scripts, the note uses the version of the most recently published Dorf post. When scripts run, the console warns that this happened.

// D2.1 The version can't be reached
//   Given a Dorf post "Dorf 5.5.0: Bowl Night" for version 5.5.0, published Nov 29
//   And a Studio post "Now Showing opens: every friend gets a premiere", published Nov 30
//   And Dorf's published version can't be reached
//   When a visitor opens the Dorf page
//   Then the Dorf page's version note reads "Android only · free · Now on 5.5.0 · What's new →"
//   And "What's new" opens the Dorf 5.5.0 post
//   And the console warns that Dorf's version couldn't be read
example("D2.1 The version can't be reached", async s => {
  s.aDorfPost({ title: "Dorf 5.5.0: Bowl Night", version: "5.5.0", published: "Nov 29" });
  s.aStudioPost({ title: "Now Showing opens: every friend gets a premiere", published: "Nov 30" });
  s.dorfsPublishedVersionCantBeReached();
  await s.aVisitorOpensTheDorfPage();
  await s.expectTheDorfPagesVersionNoteReads("Android only · free · Now on 5.5.0 · What's new →");
  await s.expectWhatsNewOpensThePost("Dorf 5.5.0: Bowl Night");
  await s.expectTheConsoleWarnsThatDorfsVersionCouldntBeRead();
});

// D2.2 The visitor runs no scripts
//   Given a Dorf post "Dorf 5.5.0: Bowl Night" for version 5.5.0, published Nov 29
//   And the visitor's browser runs no scripts
//   When a visitor opens the Dorf page
//   Then the Dorf page's version note reads "Android only · free · Now on 5.5.0 · What's new →"
//   And "What's new" opens the Dorf 5.5.0 post
example("D2.2 The visitor runs no scripts", async s => {
  s.aDorfPost({ title: "Dorf 5.5.0: Bowl Night", version: "5.5.0", published: "Nov 29" });
  s.theVisitorRunsNoScripts();
  await s.aVisitorOpensTheDorfPage();
  await s.expectTheDorfPagesVersionNoteReads("Android only · free · Now on 5.5.0 · What's new →");
  await s.expectWhatsNewOpensThePost("Dorf 5.5.0: Bowl Night");
});

// D2.3 Can't be read while the next release's post is already up
//   Given a Dorf post "Dorf 5.5.0: Bowl Night" for version 5.5.0, published Nov 29
//   And a Dorf post "Dorf 5.6.0: First Frost" for version 5.6.0, published Dec 1
//   And Dorf's published version can't be reached
//   When a visitor opens the Dorf page
//   Then the Dorf page's version note reads "Android only · free · Now on 5.6.0 · What's new →"
//   And "What's new" opens the 5.6.0 post
example("D2.3 Can't be read while the next release's post is already up", async s => {
  s.aDorfPost({ title: "Dorf 5.5.0: Bowl Night", version: "5.5.0", published: "Nov 29" });
  s.aDorfPost({ title: "Dorf 5.6.0: First Frost", version: "5.6.0", published: "Dec 1" });
  s.dorfsPublishedVersionCantBeReached();
  await s.aVisitorOpensTheDorfPage();
  await s.expectTheDorfPagesVersionNoteReads("Android only · free · Now on 5.6.0 · What's new →");
  await s.expectWhatsNewOpensThePost("Dorf 5.6.0: First Frost");
});
