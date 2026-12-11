import { example } from "./vocabulary/index.js";

// Story P: Every post names its project
//
// Rule P1: every post names exactly one project, from Bar the Door, Dorf, Now Showing, Chat games or Studio. A post that names none, or one not on that list, stops the site from building, and the build says which post it was.

// P1.1 A post with no project
//   Given a post "Untitled" that names no project
//   When the site is built
//   Then the build stops
//   And it names "Untitled"
// approved 2026-12-11
example("P1.1 A post with no project", async s => {
  s.aPostThatNamesNoProject("Untitled");
  await s.theSiteIsBuilt();
  s.expectTheBuildStops();
  s.expectTheBuildNames("Untitled");
});

// P1.2 A post with a project that doesn't exist
//   Given a post "Wrong" that names the project "Dorff"
//   When the site is built
//   Then the build stops
//   And it names "Wrong"
// approved 2026-12-11
example("P1.2 A post with a project that doesn't exist", async s => {
  s.aPostThatNamesTheProject("Wrong", "Dorff");
  await s.theSiteIsBuilt();
  s.expectTheBuildStops();
  s.expectTheBuildNames("Wrong");
});
