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
