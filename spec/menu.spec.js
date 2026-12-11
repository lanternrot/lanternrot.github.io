import { example } from "./vocabulary/index.js";

// Story M: The menu
//
// Rule M1: every page's menu leads to Bar the Door, Dorf, Now Showing, Chat games and News. It marks the page you're on, for screen readers too. A post counts as News. On a phone, the menu sits behind a Menu button.

const FIVE = ["Bar the Door", "Dorf", "Now Showing", "Chat games", "News"];

// M1.1 The menu leads to each page (one row each)
//   Given a visitor on a computer is on the News page
//   When they choose <item> in the menu
//   Then they're on <page>
// approved 2026-12-11
for (const [item, page] of [
  ["Bar the Door", "the Bar the Door page"],
  ["Dorf", "the Dorf page"],
  ["Now Showing", "the Now Showing page"],
  ["Chat games", "the Chat games page"],
  ["News", "the News page"],
]) {
  example(`M1.1 The menu leads to each page: ${item}`, async s => {
    s.theVisitorIsOnAComputer();
    await s.aVisitorIsOn("the News page");
    await s.theyChooseInTheMenu(item);
    await s.expectTheyAreOn(page);
  });
}

// M1.2 The menu marks where you are (one row each)
//   Given a visitor on a computer is on <page>
//   Then the menu marks <marked> as the page they're on
//   And it marks nothing else
// approved 2026-12-11
for (const [page, marked] of [
  ["the Dorf page", "Dorf"],
  ["the Now Showing page", "Now Showing"],
  ["the News page", "News"],
]) {
  example(`M1.2 The menu marks where you are: ${page}`, async s => {
    s.theVisitorIsOnAComputer();
    await s.aVisitorIsOn(page);
    await s.expectTheMenuMarks(marked);
    await s.expectItMarksNothingElse();
  });
}

example('M1.2 The menu marks where you are: a Dorf post "Dorf 5.7.0: Fellgarth"', async s => {
  s.aDorfPost({ title: "Dorf 5.7.0: Fellgarth" });
  s.theVisitorIsOnAComputer();
  await s.aVisitorOpensThePost("Dorf 5.7.0: Fellgarth");
  await s.expectTheMenuMarks("News");
  await s.expectItMarksNothingElse();
});

example("M1.2 The menu marks where you are: the home page", async s => {
  s.theVisitorIsOnAComputer();
  await s.aVisitorIsOn("the home page");
  await s.expectTheMenuMarksNothing();
});

// M1.3 On a phone, the menu opens
//   Given a visitor on a phone is on the home page
//   When they open the menu
//   Then it lists Bar the Door, Dorf, Now Showing, Chat games and News, and nothing else
// approved 2026-12-11
example("M1.3 On a phone, the menu opens", async s => {
  s.theVisitorIsOnAPhone();
  await s.aVisitorIsOn("the home page");
  await s.theyOpenTheMenu();
  await s.expectTheMenuLists(FIVE);
});

// M1.4 On a phone, the Menu button closes it
//   Given a visitor on a phone has opened the menu
//   When they press the Menu button again
//   Then the list is hidden
// approved 2026-12-11
example("M1.4 On a phone, the Menu button closes it", async s => {
  s.theVisitorIsOnAPhone();
  await s.aVisitorIsOn("the home page");
  await s.theyOpenTheMenu();
  await s.theyPressTheMenuButton();
  await s.expectTheMenuListIsHidden();
});

// M1.5 Escape closes it
//   Given a visitor on a phone, using only the keyboard, has opened the menu
//   When they press Escape
//   Then the list is hidden
//   And they're on the Menu button
// approved 2026-12-11
example("M1.5 Escape closes it", async s => {
  s.theVisitorIsOnAPhone();
  s.theVisitorUsesOnlyTheKeyboard();
  await s.aVisitorIsOn("the home page");
  await s.theyOpenTheMenu();
  await s.theyPressEscape();
  await s.expectTheMenuListIsHidden();
  await s.expectTheyAreOnTheMenuButton();
});

// M1.6 With scripts off, the phone menu still works
//   Given a visitor on a phone is on the home page
//   And their browser runs no scripts
//   When they open the menu
//   Then it lists Bar the Door, Dorf, Now Showing, Chat games and News, and nothing else
// approved 2026-12-11
example("M1.6 With scripts off, the phone menu still works", async s => {
  s.theVisitorIsOnAPhone();
  s.theVisitorRunsNoScripts();
  await s.aVisitorIsOn("the home page");
  await s.theyOpenTheMenu();
  await s.expectTheMenuLists(FIVE);
});
