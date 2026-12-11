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
