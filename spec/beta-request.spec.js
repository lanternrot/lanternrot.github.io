import { example } from "./vocabulary/index.js";

// Story B: The beta request
//
// Rule B1: the beta request asks the visitor for an email and an Android phone, and nothing else.

// B1.1 What it asks
//   Given a visitor is on the Dorf page
//   Then the beta request asks only for an email and an Android phone
example("B1.1 What it asks", async s => {
  await s.aVisitorIsOnTheDorfPage();
  await s.expectTheBetaRequestAsksOnlyFor(["email", "Android phone"]);
});

// B1.2 A request carries the email and the phone, and nothing more
//   Given a visitor is on the Dorf page
//   And the form service takes requests
//   When they request a spot with the email mira@example.com and the phone "Pixel 8"
//   Then Patrick gets a beta request from mira@example.com for a Pixel 8
//   And the request says nothing about how they heard of Dorf, or about news
example("B1.2 A request carries the email and the phone, and nothing more", async s => {
  await s.aVisitorIsOnTheDorfPage();
  s.theFormServiceTakesRequests();
  await s.theyRequestASpot({ email: "mira@example.com", phone: "Pixel 8" });
  s.expectPatrickGetsABetaRequest({ from: "mira@example.com", forPhone: "Pixel 8" });
  s.expectTheRequestSaysNothingAboutHowTheyHeardOfDorfOrAboutNews();
});

// B1.3 After sending, the visitor is told where the link goes
//   Given a visitor is on the Dorf page
//   And the form service takes requests
//   When they request a spot with the email mira@example.com and the phone "Pixel 8"
//   Then the page says the download link and install steps go to mira@example.com
example("B1.3 After sending, the visitor is told where the link goes", async s => {
  await s.aVisitorIsOnTheDorfPage();
  s.theFormServiceTakesRequests();
  await s.theyRequestASpot({ email: "mira@example.com", phone: "Pixel 8" });
  await s.expectThePageSaysTheDownloadLinkAndInstallStepsGoTo("mira@example.com");
});
