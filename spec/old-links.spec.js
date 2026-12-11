import { example } from "./vocabulary/index.js";

// Story L: Old links land on the Dorf page
//
// Rule L1: only the old links to Dorf and to the beta move. Dorf's goes to the Dorf page; the beta's goes to the Dorf page's beta request. Every other link to the home page stays where it is.

// L1.1 An old link to Dorf
//   Given a visitor has a link to lanternrot.com/#dorf
//   When they open it
//   Then they're on the Dorf page, at its top
example("L1.1 An old link to Dorf", async s => {
  s.aVisitorHasALinkTo("lanternrot.com/#dorf");
  await s.theyOpenIt();
  await s.expectTheyAreOnTheDorfPageAtItsTop();
});

// L1.2 An old link to the beta
//   Given a visitor has a link to lanternrot.com/#beta
//   When they open it
//   Then they're on the Dorf page, at its beta request
example("L1.2 An old link to the beta", async s => {
  s.aVisitorHasALinkTo("lanternrot.com/#beta");
  await s.theyOpenIt();
  await s.expectTheyAreOnTheDorfPageAtItsBetaRequest();
});

// L1.3 An old link to Dorf, with scripts off
//   Given a visitor has a link to lanternrot.com/#dorf
//   And their browser runs no scripts
//   When they open it
//   Then they're on the home page, at the home page's Dorf part
//   And the home page's Dorf part links to the Dorf page
example("L1.3 An old link to Dorf, with scripts off", async s => {
  s.aVisitorHasALinkTo("lanternrot.com/#dorf");
  s.theVisitorRunsNoScripts();
  await s.theyOpenIt();
  await s.expectTheyAreOnTheHomePageAtItsDorfPart();
  await s.expectTheHomePagesDorfPartLinksToTheDorfPage();
});

// L1.4 An old link to the beta, with scripts off
//   Given a visitor has a link to lanternrot.com/#beta
//   And their browser runs no scripts
//   When they open it
//   Then they're on the home page, at the home page's Dorf part
//   And the home page's Dorf part links to the Dorf page's beta request
example("L1.4 An old link to the beta, with scripts off", async s => {
  s.aVisitorHasALinkTo("lanternrot.com/#beta");
  s.theVisitorRunsNoScripts();
  await s.theyOpenIt();
  await s.expectTheyAreOnTheHomePageAtItsDorfPart();
  await s.expectTheHomePagesDorfPartLinksToTheDorfPagesBetaRequest();
});

// L1.5 Other links to the home page stay put
//   Given a visitor has a link to lanternrot.com/#news
//   When they open it
//   Then they're on the home page, at the news
example("L1.5 Other links to the home page stay put", async s => {
  s.aVisitorHasALinkTo("lanternrot.com/#news");
  await s.theyOpenIt();
  await s.expectTheyAreOnTheHomePageAtTheNews();
});

// L1.6 The home page on its own stays put
//   Given a visitor has a link to lanternrot.com
//   When they open it
//   Then they're on the home page
example("L1.6 The home page on its own stays put", async s => {
  s.aVisitorHasALinkTo("lanternrot.com");
  await s.theyOpenIt();
  await s.expectTheyAreOnTheHomePage();
});

// L1.7 Back goes back
//   Given a visitor is on another site
//   And they follow a link there to lanternrot.com/#dorf
//   When they go back
//   Then they're on the other site again
example("L1.7 Back goes back", async s => {
  await s.aVisitorIsOnAnotherSite();
  await s.theyFollowALinkThereTo("lanternrot.com/#dorf");
  await s.theyGoBack();
  s.expectTheyAreOnTheOtherSiteAgain();
});

// L1.8 An old link to Now Showing stays on the home page
//   Given a visitor has a link to lanternrot.com/#now-showing
//   When they open it
//   Then they're on the home page, at its For streamers door
//   And that door links to the Now Showing page
// approved 2026-12-11
example("L1.8 An old link to Now Showing stays on the home page", async s => {
  s.aVisitorHasALinkTo("lanternrot.com/#now-showing");
  await s.theyOpenIt();
  await s.expectTheyAreOnTheHomePageAtItsForStreamersDoor();
  await s.expectThatDoorLinksToTheNowShowingPage();
});

// L1.9 An old link to the chat games stays on the home page
//   Given a visitor has a link to lanternrot.com/#games
//   When they open it
//   Then they're on the home page, at its For streamers door
//   And that door links to the Chat games page
// approved 2026-12-11
example("L1.9 An old link to the chat games stays on the home page", async s => {
  s.aVisitorHasALinkTo("lanternrot.com/#games");
  await s.theyOpenIt();
  await s.expectTheyAreOnTheHomePageAtItsForStreamersDoor();
  await s.expectThatDoorLinksToTheChatGamesPage();
});

// L1.10 An old link to the chat game request stays on the home page
//   Given a visitor has a link to lanternrot.com/#chat-game-request
//   When they open it
//   Then they're on the home page, at its For streamers door
//   And that door links to the Chat games page's request
// approved 2026-12-11
example("L1.10 An old link to the chat game request stays on the home page", async s => {
  s.aVisitorHasALinkTo("lanternrot.com/#chat-game-request");
  await s.theyOpenIt();
  await s.expectTheyAreOnTheHomePageAtItsForStreamersDoor();
  await s.expectThatDoorLinksToTheChatGamesPagesRequest();
});
