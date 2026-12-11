import { example } from "./vocabulary/index.js";

// Story W: The Dorf box on Dorf posts
//
// Rule W1: every Dorf post has a Dorf box. It says what Dorf is, links to the Dorf page and its beta request, and gives the post's own summary when it has one. Other posts have no Dorf box.

// W1.1 A Dorf post
//   Given a Dorf post "Dorf 5.7.0: Fellgarth", with the summary "Nine fights, three story stops and three heroes to bring home."
//   When a visitor opens the post
//   Then the post's Dorf box says "Dorf is a free dark-fantasy hero battler for Android. Nothing to buy, ever."
//   And the post's Dorf box says "Nine fights, three story stops and three heroes to bring home."
//   And "What it is" opens the Dorf page
//   And "Request a spot" opens the Dorf page at its beta request
example("W1.1 A Dorf post", async s => {
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth", summary: "Nine fights, three story stops and three heroes to bring home." });
  await s.aVisitorOpensThePost("Dorf 5.7.0: Fellgarth");
  await s.expectThePostsDorfBoxSays("Dorf is a free dark-fantasy hero battler for Android. Nothing to buy, ever.");
  await s.expectThePostsDorfBoxSays("Nine fights, three story stops and three heroes to bring home.");
  await s.expectWhatItIsOpensTheDorfPage();
  await s.expectRequestASpotOpensTheDorfPageAtItsBetaRequest();
});

// W1.2 A Dorf post with no summary
//   Given a Dorf post "Dorf 5.7.1: Fixes", with no summary
//   When a visitor opens the post
//   Then the post's Dorf box says "Dorf is a free dark-fantasy hero battler for Android. Nothing to buy, ever."
//   And "What it is" opens the Dorf page
//   And "Request a spot" opens the Dorf page at its beta request
//   And the post's Dorf box has no summary
example("W1.2 A Dorf post with no summary", async s => {
  s.aDorfPost({ title: "Dorf 5.7.1: Fixes" });
  await s.aVisitorOpensThePost("Dorf 5.7.1: Fixes");
  await s.expectThePostsDorfBoxSays("Dorf is a free dark-fantasy hero battler for Android. Nothing to buy, ever.");
  await s.expectWhatItIsOpensTheDorfPage();
  await s.expectRequestASpotOpensTheDorfPageAtItsBetaRequest();
  await s.expectThePostsDorfBoxHasNoSummary();
});

// W1.3 A Studio post
//   Given a Studio post "Now Showing opens: every friend gets a premiere"
//   When a visitor opens the post
//   Then the post has no Dorf box
example("W1.3 A Studio post", async s => {
  s.aStudioPost({ title: "Now Showing opens: every friend gets a premiere" });
  await s.aVisitorOpensThePost("Now Showing opens: every friend gets a premiere");
  await s.expectThePostHasNoDorfBox();
});
