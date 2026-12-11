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
  await s.aVisitorIsOn("the News page");
  await s.expectTheNewsChoicesRead(["All 5", "Bar the Door 1", "Dorf 2", "Chat games 1", "Studio 1"]);
});

// F1.2 Choosing a project
//   Given a Dorf post "Dorf 5.7.0: Fellgarth", published Dec 8
//   And a Dorf post "Dorf 5.6.0: Coal Night", published Dec 4
//   And a Studio post "Lantern Rot opens its doors", published Nov 1
//   When a visitor on the News page chooses "Dorf 2"
//   Then the News page lists "Dorf 5.7.0: Fellgarth" and "Dorf 5.6.0: Coal Night" only, in that order
//   And "Dorf 2" is marked as chosen
// approved 2026-12-11
example("F1.2 Choosing a project", async s => {
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth", published: "Dec 8" });
  s.aDorfPost({ title: "Dorf 5.6.0: Coal Night", published: "Dec 4" });
  s.aStudioPost({ title: "Lantern Rot opens its doors", published: "Nov 1" });
  await s.aVisitorIsOn("the News page");
  await s.theyChoose("Dorf 2");
  await s.expectTheNewsPageLists(["Dorf 5.7.0: Fellgarth", "Dorf 5.6.0: Coal Night"]);
  await s.expectIsMarkedAsChosen("Dorf 2");
});

// F1.3 Back to all
//   Given a Dorf post "Dorf 5.7.0: Fellgarth", published Dec 8
//   And a Studio post "Lantern Rot opens its doors", published Nov 1
//   And a visitor on the News page has chosen "Dorf 1"
//   When they choose "All 2"
//   Then the News page lists "Dorf 5.7.0: Fellgarth" and "Lantern Rot opens its doors", in that order
// approved 2026-12-11
example("F1.3 Back to all", async s => {
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth", published: "Dec 8" });
  s.aStudioPost({ title: "Lantern Rot opens its doors", published: "Nov 1" });
  await s.aVisitorIsOn("the News page");
  await s.theyChoose("Dorf 1");
  await s.theyChoose("All 2");
  await s.expectTheNewsPageLists(["Dorf 5.7.0: Fellgarth", "Lantern Rot opens its doors"]);
});

// F1.4 From a project's page
//   Given a Dorf post "Dorf 5.7.0: Fellgarth", published Dec 8
//   And a Studio post "Lantern Rot opens its doors", published Nov 1
//   When a visitor on the Dorf page follows its link to all Dorf posts
//   Then the News page lists "Dorf 5.7.0: Fellgarth" only
//   And "Dorf 1" is marked as chosen
// approved 2026-12-11
example("F1.4 From a project's page", async s => {
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth", published: "Dec 8" });
  s.aStudioPost({ title: "Lantern Rot opens its doors", published: "Nov 1" });
  await s.aVisitorIsOn("the Dorf page");
  await s.theyFollowTheLinkToAllPostsOf("Dorf");
  await s.expectTheNewsPageLists(["Dorf 5.7.0: Fellgarth"]);
  await s.expectIsMarkedAsChosen("Dorf 1");
});

// F1.5 Choosing a project with scripts off
//   Given a Dorf post "Dorf 5.7.0: Fellgarth", published Dec 8
//   And a Studio post "Lantern Rot opens its doors", published Nov 1
//   And the visitor's browser runs no scripts
//   When a visitor on the News page chooses "Dorf 1"
//   Then the News page lists "Dorf 5.7.0: Fellgarth" only
// approved 2026-12-11
example("F1.5 Choosing a project with scripts off", async s => {
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth", published: "Dec 8" });
  s.aStudioPost({ title: "Lantern Rot opens its doors", published: "Nov 1" });
  s.theVisitorRunsNoScripts();
  await s.aVisitorIsOn("the News page");
  await s.theyChoose("Dorf 1");
  await s.expectTheNewsPageLists(["Dorf 5.7.0: Fellgarth"]);
});

// F1.6 A project with no posts yet
//   Given a Dorf post "Dorf 5.7.0: Fellgarth", published Dec 8
//   And no Bar the Door posts
//   When a visitor opens the Bar the Door page
//   Then it has no link to Bar the Door posts
//   And the News page has no "Bar the Door" choice
// approved 2026-12-11
example("F1.6 A project with no posts yet", async s => {
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth", published: "Dec 8" });
  s.noBarTheDoorPosts();
  await s.aVisitorIsOn("the Bar the Door page");
  await s.expectItHasNoLinkToPostsOf("Bar the Door");
  await s.expectTheNewsPageHasNoChoiceFor("Bar the Door");
});
