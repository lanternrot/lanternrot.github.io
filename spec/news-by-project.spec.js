import { example } from "./vocabulary/index.js";

// Story F: Finding news by project
//
// Rule F1: the News page lists every post, newest first. It has a choice for all posts and one for each project that has posts, in the menu's order, each with its count. Choosing a project shows only that project's posts, and works with scripts off too. A project's page links to its own posts only when it has some.

// F1.1 The choices and their counts
//   Given a Bar the Door post "Bar the Door is out", published Dec 10
//   And a Dorf post "Dorf 5.7.0: Fellgarth", published Dec 8
//   And a Dorf post "Dorf 5.6.0: Coal Night", published Dec 4
//   And a Chat games post "The Fox Den opens", published Dec 2
//   And a Studio post "Lantern Rot opens its doors", published Nov 1
//   When a visitor opens the News page
//   Then its choices read "All 5", "Bar the Door 1", "Dorf 2", "Chat games 1" and "Studio 1", in that order
// approved 2026-12-11
example("F1.1 The choices and their counts", async s => {
  s.aBarTheDoorPost({ title: "Bar the Door is out", published: "Dec 10" });
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth", published: "Dec 8" });
  s.aDorfPost({ title: "Dorf 5.6.0: Coal Night", published: "Dec 4" });
  s.aChatGamesPost({ title: "The Fox Den opens", published: "Dec 2" });
  s.aStudioPost({ title: "Lantern Rot opens its doors", published: "Nov 1" });
  await s.aVisitorOpensTheNewsPage();
  await s.expectTheNewsChoicesRead(["All 5", "Bar the Door 1", "Dorf 2", "Chat games 1", "Studio 1"]);
});
