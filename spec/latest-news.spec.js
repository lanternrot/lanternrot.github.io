import { example } from "./vocabulary/index.js";

// Story H: The home page's latest news
//
// Rule H1: the home page shows the newest post from each of the three projects that posted most recently, newest first. When fewer than three projects have posts, the next-newest posts fill it up to three, in date order.

// H1.1 Three projects
//   Given a Dorf post "Dorf 5.7.0: Fellgarth", published Dec 8
//   And a Dorf post "Dorf 5.6.0: Coal Night", published Dec 4
//   And a Now Showing post "Now Showing: new looks", published Nov 30
//   And a Studio post "Lantern Rot opens its doors", published Nov 1
//   When a visitor opens the home page
//   Then the latest news lists "Dorf 5.7.0: Fellgarth", "Now Showing: new looks" and "Lantern Rot opens its doors", in that order
// approved 2026-12-11
example("H1.1 Three projects", async s => {
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth", published: "Dec 8" });
  s.aDorfPost({ title: "Dorf 5.6.0: Coal Night", published: "Dec 4" });
  s.aNowShowingPost({ title: "Now Showing: new looks", published: "Nov 30" });
  s.aStudioPost({ title: "Lantern Rot opens its doors", published: "Nov 1" });
  await s.aVisitorOpensTheHomePage();
  await s.expectTheLatestNewsLists(["Dorf 5.7.0: Fellgarth", "Now Showing: new looks", "Lantern Rot opens its doors"]);
});

// H1.2 Only two projects have posts
//   Given a Dorf post "Dorf 5.7.0: Fellgarth", published Dec 8
//   And a Dorf post "Dorf 5.6.0: Coal Night", published Dec 4
//   And a Now Showing post "Now Showing: new looks", published Nov 30
//   When a visitor opens the home page
//   Then the latest news lists "Dorf 5.7.0: Fellgarth", "Dorf 5.6.0: Coal Night" and "Now Showing: new looks", in that order
// approved 2026-12-11
example("H1.2 Only two projects have posts", async s => {
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth", published: "Dec 8" });
  s.aDorfPost({ title: "Dorf 5.6.0: Coal Night", published: "Dec 4" });
  s.aNowShowingPost({ title: "Now Showing: new looks", published: "Nov 30" });
  await s.aVisitorOpensTheHomePage();
  await s.expectTheLatestNewsLists(["Dorf 5.7.0: Fellgarth", "Dorf 5.6.0: Coal Night", "Now Showing: new looks"]);
});

// H1.3 A fourth project that posted earlier is left out
//   Given a Bar the Door post "Bar the Door is out", published Dec 10
//   And a Dorf post "Dorf 5.7.0: Fellgarth", published Dec 8
//   And a Now Showing post "Now Showing: new looks", published Nov 30
//   And a Studio post "Lantern Rot opens its doors", published Nov 1
//   When a visitor opens the home page
//   Then the latest news lists "Bar the Door is out", "Dorf 5.7.0: Fellgarth" and "Now Showing: new looks", in that order
// approved 2026-12-11
example("H1.3 A fourth project that posted earlier is left out", async s => {
  s.aBarTheDoorPost({ title: "Bar the Door is out", published: "Dec 10" });
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth", published: "Dec 8" });
  s.aNowShowingPost({ title: "Now Showing: new looks", published: "Nov 30" });
  s.aStudioPost({ title: "Lantern Rot opens its doors", published: "Nov 1" });
  await s.aVisitorOpensTheHomePage();
  await s.expectTheLatestNewsLists(["Bar the Door is out", "Dorf 5.7.0: Fellgarth", "Now Showing: new looks"]);
});

// H1.4 Only one post
//   Given a Studio post "Lantern Rot opens its doors", published Nov 1
//   When a visitor opens the home page
//   Then the latest news lists "Lantern Rot opens its doors" only
// approved 2026-12-11
example("H1.4 Only one post", async s => {
  s.aStudioPost({ title: "Lantern Rot opens its doors", published: "Nov 1" });
  await s.aVisitorOpensTheHomePage();
  await s.expectTheLatestNewsLists(["Lantern Rot opens its doors"]);
});

// H1.5 Two posts on the same day
//   Given a Dorf post "Dorf 5.7.1: Fixes", published Dec 8 at 9:00
//   And a Bar the Door post "Bar the Door is out", published Dec 8 at 18:00
//   When a visitor opens the home page
//   Then the latest news lists "Bar the Door is out" and "Dorf 5.7.1: Fixes", in that order
//   And the hero box reads "Latest: Bar the Door is out"
// approved 2026-12-11
example("H1.5 Two posts on the same day", async s => {
  s.aDorfPost({ title: "Dorf 5.7.1: Fixes", published: "Dec 8", at: "9:00" });
  s.aBarTheDoorPost({ title: "Bar the Door is out", published: "Dec 8", at: "18:00" });
  await s.aVisitorOpensTheHomePage();
  await s.expectTheLatestNewsLists(["Bar the Door is out", "Dorf 5.7.1: Fixes"]);
  await s.expectTheHeroBoxReads("Latest: Bar the Door is out");
});
