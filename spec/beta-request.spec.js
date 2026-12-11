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

// B1.4 No phone, nothing sent
//   Given a visitor is on the Dorf page
//   When they request a spot with the email mira@example.com and no phone
//   Then Patrick gets no beta request
//   And the form asks for the phone
example("B1.4 No phone, nothing sent", async s => {
  await s.aVisitorIsOnTheDorfPage();
  await s.theyRequestASpot({ email: "mira@example.com" });
  s.expectPatrickGetsNoBetaRequest();
  await s.expectTheFormAsksForThe("Android phone");
});

// B1.5 No email, nothing sent
//   Given a visitor is on the Dorf page
//   When they request a spot with no email and the phone "Pixel 8"
//   Then Patrick gets no beta request
//   And the form asks for the email
example("B1.5 No email, nothing sent", async s => {
  await s.aVisitorIsOnTheDorfPage();
  await s.theyRequestASpot({ phone: "Pixel 8" });
  s.expectPatrickGetsNoBetaRequest();
  await s.expectTheFormAsksForThe("Email");
});

// B1.6 The form service doesn't answer
//   Given a visitor is on the Dorf page
//   And the form service doesn't answer
//   When they request a spot with the email mira@example.com and the phone "Pixel 8"
//   Then Patrick gets no beta request
//   And the page says the request didn't send
//   And the form still holds mira@example.com and "Pixel 8"
example("B1.6 The form service doesn't answer", async s => {
  await s.aVisitorIsOnTheDorfPage();
  s.theFormServiceDoesntAnswer();
  await s.theyRequestASpot({ email: "mira@example.com", phone: "Pixel 8" });
  s.expectPatrickGetsNoBetaRequest();
  await s.expectThePageSaysTheRequestDidntSend();
  await s.expectTheFormStillHolds("mira@example.com", "Pixel 8");
});
