import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { OTHER_SITE, launchBrowser, openPage } from "../drivers/browser.js";
import { buildSite, serve } from "../drivers/site.js";

/** The pages the examples name, and where they are. */
const PAGES = {
  "the home page": "/",
  "the Bar the Door page": "/bar-the-door/",
  "the Dorf page": "/dorf/",
  "the Now Showing page": "/now-showing/",
  "the Chat games page": "/chat-games/",
  "the News page": "/news/",
};

/** A computer's window, and a phone's. Without either, the browser's own default window. */
const WINDOWS = { computer: { width: 1280, height: 800 }, phone: { width: 390, height: 844 } };

const MONTHS = { Nov: "11", Dec: "12" };

function slugOf(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** A post as Jekyll will find it. Without a `summary` it has none; `published` defaults to a day of its own, and `at` to noon. */
function aPost({ title, project, version, published = "Dec 1", at = "12:00", summary }) {
  const [month, day] = published.split(" ");
  const [year, monthNumber, dayNumber] = ["2025", MONTHS[month], day.padStart(2, "0")];
  const date = [year, monthNumber, dayNumber].join("-");
  const lines = [`title: ${JSON.stringify(title)}`];
  if (project) lines.push(`project: ${project}`);
  if (version) lines.push(`version: ${version}`);
  if (summary) lines.push(`summary: ${JSON.stringify(summary)}`);
  lines.push(`date: ${date} ${at.padStart(5, "0")}:00 -0500`);
  const slug = slugOf(title);
  return { title, project, url: `/news/${year}/${monthNumber}/${dayNumber}/${slug}/`, file: `${date}-${slug}.md`, text: `---\n${lines.join("\n")}\n---\n${title}\n` };
}

let browser;
before(async () => { browser = await launchBrowser(); });
after(() => browser.close());

/** One example: a fresh scenario, left again whatever happens. */
export function example(name, body) {
  test(name, async () => {
    const visitor = scenario(browser);
    try {
      await body(visitor);
    } finally {
      await visitor.leave();
    }
  });
}

/** What a person reads, with lines and runs of spaces as one space. */
const oneLine = text => text.replace(/\s+/g, " ").trim();

/** Where a project's posts are listed. */
const newsOf = project => `/news/${slugOf(project)}/`;

/** The path and hash of a link to the site, which the specs name as lanternrot.com. */
const pathOf = link => link.replace("lanternrot.com", "") || "/";

/** One visitor's world: the posts that exist, what Dorf publishes, and the page they open. */
function scenario(browser) {
  const posts = [];
  const world = { answer: undefined, scripts: true };
  let site;
  let visit;

  const heroBox = () => visit.page.locator(".chip");
  const versionNote = () => visit.page.locator(".note:has(#dorf-now)");
  const dorfBox = () => visit.page.locator(".dorf-box");
  /** The page's request form: the beta request on the Dorf page, the chat game request on the Chat games page. */
  const requestForm = () => visit.page.locator("#beta-form, #cg-form");
  const requestSaid = () => visit.page.locator(".result.ok");
  const requestFailed = () => visit.page.locator(".result.bad");
  const menu = () => visit.page.getByRole("navigation", { name: "Lantern Rot" });
  const menuList = () => menu().locator(".menu-list");
  const menuButton = () => menu().locator("summary");
  const markedInTheMenu = () => menu().locator('[aria-current="page"]').allInnerTexts().then(names => names.map(oneLine));
  const newsChoices = () => visit.page.locator('nav[aria-label="News by project"] a');

  const serveTheSite = async () => { site = await serve(buildSite(posts)); };
  async function open(path) {
    await serveTheSite();
    visit = await openPage(browser, site.origin, world, site.origin + path);
  }
  const openTheDorfPage = () => open(PAGES["the Dorf page"]);
  const openTheNewsPage = () => open(PAGES["the News page"]);

  /** The page has stopped moving: loaded, and any redirect that was coming has come. */
  const settled = () => visit.page.waitForLoadState("networkidle");
  const whereTheyAre = () => {
    const { pathname, hash } = new URL(visit.page.url());
    return { path: pathname, hash };
  };
  /** True when the part of the page named by `selector` is what the top of the window shows, or as near as the end of the page lets it be. */
  const isAtTheTopOfTheWindow = selector => visit.page.locator(selector).evaluate(part => {
    const { top, bottom } = part.getBoundingClientRect();
    const atTheEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    return (top <= 100 && bottom > 100) || (atTheEnd && top >= 0 && top < innerHeight);
  });

  /** Fills the form's fields by their labels, leaving out the ones not given, and sends it. */
  async function fillAndSend(answers, sendLabel) {
    const form = requestForm();
    for (const [label, answer] of Object.entries(answers)) {
      if (answer) await form.getByLabel(label).fill(answer);
    }
    await form.getByRole("button", { name: sendLabel }).click();
    // The button is disabled while a request is out, so enabled again means the form has settled.
    await visit.page.waitForFunction(() => ![...document.querySelectorAll("form button[type=submit]")].some(button => button.disabled));
  }

  /** A keyboard visitor tabs to the Menu button and presses Enter; anyone else clicks it. */
  async function pressTheMenuButton() {
    if (!world.keyboardOnly) return menuButton().click();
    for (let tabs = 0; tabs < 20; tabs++) {
      if (await menuButton().evaluate(button => button === document.activeElement)) break;
      await visit.page.keyboard.press("Tab");
    }
    await visit.page.keyboard.press("Enter");
  }

  const checkNothingWasSent = () => assert.equal(visit.requests.length, 0);

  async function checkTheyAreOnTheDorfPageAtItsTop() {
    await settled();
    assert.deepEqual(whereTheyAre(), { path: "/dorf/", hash: "" });
    assert.equal(await visit.page.evaluate(() => scrollY), 0);
  }

  async function checkTheyAreOnTheDorfPageAtItsBetaRequest() {
    await settled();
    assert.deepEqual(whereTheyAre(), { path: "/dorf/", hash: "#beta" });
    assert.ok(await isAtTheTopOfTheWindow("#beta"), "the beta request isn't what the window shows");
  }

  /** Follows a link in the Dorf box, checks where it lands, and comes back for the next. */
  async function followFromTheDorfBox(name, check) {
    await dorfBox().getByRole("link", { name }).click();
    await check();
    await visit.page.goBack();
  }

  return {
    aDorfPost: args => posts.push(aPost({ ...args, project: "Dorf" })),
    aStudioPost: args => posts.push(aPost({ ...args, project: "Studio" })),
    aBarTheDoorPost: args => posts.push(aPost({ ...args, project: "Bar the Door" })),
    aNowShowingPost: args => posts.push(aPost({ ...args, project: "Now Showing" })),
    aChatGamesPost: args => posts.push(aPost({ ...args, project: "Chat games" })),
    dorfsPublishedVersionIs: text => { world.answer = { kind: "version", text }; },
    dorfsPublishedVersionCantBeReached: () => { world.answer = { kind: "unreachable" }; },
    aPostThatNamesNoProject: title => posts.push(aPost({ title })),
    aPostThatNamesTheProject: (title, project) => posts.push(aPost({ title, project })),
    async theSiteIsBuilt() {
      try {
        site = await serve(buildSite(posts));
      } catch (error) {
        world.buildStopped = `${error.stdout}${error.stderr}`;
      }
    },
    expectTheBuildStops() {
      assert.ok(world.buildStopped !== undefined, "the site built");
    },
    expectTheBuildNames(title) {
      assert.ok(world.buildStopped.includes(title), `the build stopped without naming ${title}:\n${world.buildStopped}`);
    },
    theFormServiceTakesRequests: () => { world.formService = "takes"; },
    theFormServiceDoesntAnswer: () => { world.formService = "silent"; },
    theVisitorRunsNoScripts: () => { world.scripts = false; },

    aVisitorHasALinkTo: link => { world.link = pathOf(link); },
    theyOpenIt: () => open(world.link),
    async aVisitorIsOnAnotherSite() {
      await serveTheSite();
      visit = await openPage(browser, site.origin, world, OTHER_SITE);
    },
    async theyFollowALinkThereTo(link) {
      await visit.page.locator("a").evaluate((a, href) => { a.href = href; }, site.origin + pathOf(link));
      await visit.page.locator("a").click();
      await settled();
    },
    theyGoBack: () => visit.page.goBack(),
    aVisitorOpensTheHomePage: () => open(PAGES["the home page"]),
    aVisitorOpensTheNewsPage: openTheNewsPage,
    aVisitorIsOnTheNewsPage: openTheNewsPage,
    aVisitorIsOnTheChatGamesPage: () => open(PAGES["the Chat games page"]),
    aVisitorOpensTheBarTheDoorPage: () => open(PAGES["the Bar the Door page"]),
    aVisitorIsOn: page => open(PAGES[page]),
    theVisitorIsOnAComputer: () => { world.viewport = WINDOWS.computer; },
    theVisitorIsOnAPhone: () => { world.viewport = WINDOWS.phone; },
    theVisitorUsesOnlyTheKeyboard: () => { world.keyboardOnly = true; },
    async theyChooseInTheMenu(item) {
      await menu().getByRole("link", { name: item, exact: true }).click();
      await settled();
    },
    async expectTheyAreOn(page) {
      await settled();
      assert.equal(whereTheyAre().path, PAGES[page]);
    },
    async expectTheMenuMarks(item) {
      assert.deepEqual(await markedInTheMenu(), [item]);
    },
    async expectTheMenuMarksNothing() {
      assert.deepEqual(await markedInTheMenu(), []);
    },
    async expectItMarksNothingElse() {
      assert.equal((await markedInTheMenu()).length, 1);
    },
    theyOpenTheMenu: pressTheMenuButton,
    theyPressTheMenuButton: pressTheMenuButton,
    theyPressEscape: () => visit.page.keyboard.press("Escape"),
    async expectTheMenuLists(items) {
      const lines = (await menuList().innerText()).split("\n").map(line => line.trim()).filter(Boolean);
      assert.deepEqual(lines, items);
    },
    async expectTheMenuListIsHidden() {
      assert.equal(await menuList().isVisible(), false, "the menu's list is showing");
    },
    async expectTheyAreOnTheMenuButton() {
      assert.ok(await menuButton().evaluate(button => button === document.activeElement), "focus isn't on the Menu button");
    },
    noBarTheDoorPosts: () => assert.ok(!posts.some(post => post.project === "Bar the Door")),
    async theyChoose(choice) {
      await visit.page.getByRole("navigation", { name: "News by project" }).getByRole("link", { name: choice, exact: true }).click();
      await settled();
    },
    async theyFollowTheLinkToAllPostsOf(project) {
      await visit.page.locator(`main a[href="${newsOf(project)}"]`).click();
      await settled();
    },
    aVisitorOpensTheDorfPage: openTheDorfPage,
    aVisitorIsOnTheDorfPage: openTheDorfPage,

    expectTheyAreOnTheDorfPageAtItsTop: checkTheyAreOnTheDorfPageAtItsTop,
    expectTheyAreOnTheDorfPageAtItsBetaRequest: checkTheyAreOnTheDorfPageAtItsBetaRequest,

    async expectTheyAreOnTheHomePageAtItsDorfPart() {
      await settled();
      assert.equal(whereTheyAre().path, "/");
      assert.ok(await isAtTheTopOfTheWindow("#dorf"), "the home page's Dorf part isn't what the window shows");
    },

    async expectTheyAreOnTheHomePageAtItsForStreamersDoor() {
      await settled();
      assert.equal(whereTheyAre().path, "/");
      assert.ok(await isAtTheTopOfTheWindow("#streamers"), "the home page's For streamers door isn't what the window shows");
    },

    async expectThatDoorLinksToTheNowShowingPage() {
      assert.ok(await visit.page.locator('#streamers a[href="/now-showing/"]').count(), "the For streamers door has no link to the Now Showing page");
    },

    async expectThatDoorLinksToTheChatGamesPage() {
      assert.ok(await visit.page.locator('#streamers a[href="/chat-games/"]').count(), "the For streamers door has no link to the Chat games page");
    },

    async expectThatDoorLinksToTheChatGamesPagesRequest() {
      assert.ok(await visit.page.locator('#streamers a[href="/chat-games/#chat-game-request"]').count(), "the For streamers door has no link to the Chat games page's request");
    },

    async expectTheyAreOnTheHomePageAtTheNews() {
      await settled();
      assert.equal(whereTheyAre().path, "/");
      assert.ok(await isAtTheTopOfTheWindow("#news"), "the news isn't what the window shows");
    },

    expectTheyAreOnTheOtherSiteAgain() {
      assert.equal(visit.page.url(), OTHER_SITE);
    },

    async expectTheyAreOnTheHomePage() {
      await settled();
      assert.deepEqual(whereTheyAre(), { path: "/", hash: "" });
    },

    async expectTheHomePagesDorfPartLinksToTheDorfPage() {
      assert.ok(await visit.page.locator('#dorf a[href="/dorf/"]').count(), "no link to the Dorf page");
    },

    async expectTheHomePagesDorfPartLinksToTheDorfPagesBetaRequest() {
      assert.ok(await visit.page.locator('#dorf a[href="/dorf/#beta"]').count(), "no link to the Dorf page's beta request");
    },

    async expectTheHeroBoxReads(text) {
      assert.equal((await heroBox().innerText()).replace(/\s+/g, " ").trim().replace(/ →$/, ""), text);
    },

    async expectTheNewsChoicesRead(choices) {
      assert.deepEqual((await newsChoices().allInnerTexts()).map(oneLine), choices);
    },

    async expectTheNewsPageLists(titles) {
      assert.deepEqual(await visit.page.locator("main .log .t").allInnerTexts(), titles);
    },

    async expectIsMarkedAsChosen(choice) {
      const chosen = await newsChoices().evaluateAll(links => links.filter(link => link.hasAttribute("aria-current")).map(link => link.innerText));
      assert.deepEqual(chosen.map(oneLine), [choice]);
    },

    async expectItHasNoLinkToPostsOf(project) {
      assert.equal(await visit.page.locator(`main a[href="${newsOf(project)}"]`).count(), 0);
    },

    async expectTheNewsPageHasNoChoiceFor(project) {
      await visit.page.goto(site.origin + "/news/");
      assert.equal(await newsChoices().filter({ hasText: project }).count(), 0);
    },

    async expectTheLatestNewsLists(titles) {
      assert.deepEqual(await visit.page.locator("#news .log .t").allInnerTexts(), titles);
    },

    async expectTheHeroBoxOpensThePost(title) {
      await heroBox().click();
      assert.equal(await visit.page.locator("h1").innerText(), title);
    },

    async expectTheDorfPagesVersionNoteReads(text) {
      assert.equal((await versionNote().innerText()).replace(/\s+/g, " ").trim(), text);
    },

    async aVisitorOpensThePost(title) {
      await open(posts.find(post => post.title === title).url);
    },

    async expectThePostsDorfBoxSays(text) {
      assert.ok((await dorfBox().innerText()).replace(/\s+/g, " ").includes(text));
    },

    async expectThePostsDorfBoxHasNoSummary() {
      assert.equal(await dorfBox().locator(".dorf-box-summary").count(), 0);
    },

    async expectThePostHasNoDorfBox() {
      assert.equal(await dorfBox().count(), 0);
    },

    async expectWhatItIsOpensTheDorfPage() {
      await followFromTheDorfBox("What it is", checkTheyAreOnTheDorfPageAtItsTop);
    },

    async expectRequestASpotOpensTheDorfPageAtItsBetaRequest() {
      await followFromTheDorfBox("Request a spot", checkTheyAreOnTheDorfPageAtItsBetaRequest);
    },

    expectTheBetaRequestAsksOnlyFor(asks) {
      return this.expectTheRequestAsksOnlyFor(asks);
    },

    async expectTheRequestAsksOnlyFor(asks) {
      // The honeypot has no label: it's a trap for bots, not something people are asked.
      const fields = requestForm().locator("input:visible, textarea:visible, select:visible");
      const labels = await fields.evaluateAll(els => els.filter(el => el.labels.length).map(el => el.labels[0].firstChild.textContent.trim().toLowerCase()));
      assert.deepEqual(labels, asks.map(ask => ask.toLowerCase()));
    },

    async theyAskForAChatGame({ email, channel, idea }) {
      await fillAndSend({ Email: email, "Twitch channel": channel, "What do you have in mind?": idea }, "Send request");
    },

    async expectTheChatGameRequestAsksOnlyFor(asks) {
      const labelOf = { "what they have in mind": "what do you have in mind?" };
      await this.expectTheRequestAsksOnlyFor(asks.map(ask => labelOf[ask.toLowerCase()] ?? ask));
    },

    expectPatrickGetsAChatGameRequest({ from, forChannel, saying }) {
      assert.equal(visit.requests.length, 1);
      assert.equal(visit.requests[0].subject, "Chat game request");
      assert.equal(visit.requests[0].email, from);
      assert.equal(visit.requests[0].channel, forChannel);
      if (saying !== undefined) assert.equal(visit.requests[0].idea, saying);
    },

    async expectThePageSaysPatrickWillWriteBackTo(email) {
      assert.ok(oneLine(await requestSaid().innerText()).includes(`Patrick will write back to ${email}`));
    },

    async theyRequestASpot({ email, phone }) {
      await fillAndSend({ Email: email, "Android phone": phone }, "Send my beta request");
    },

    expectPatrickGetsNoBetaRequest: checkNothingWasSent,
    expectPatrickGetsNoChatGameRequest: checkNothingWasSent,

    async expectTheFormAsksForThe(field) {
      const asked = await requestForm().getByLabel(field).evaluate(el => el === document.activeElement && !el.validity.valid);
      assert.ok(asked, `the form didn't stop at its ${field} field`);
    },

    expectPatrickGetsABetaRequest({ from, forPhone }) {
      assert.equal(visit.requests.length, 1);
      assert.equal(visit.requests[0].subject, "Dorf beta request");
      assert.equal(visit.requests[0].email, from);
      assert.equal(visit.requests[0].phone, forPhone);
    },

    expectTheRequestSaysNothingAboutHowTheyHeardOfDorfOrAboutNews() {
      const bookkeeping = ["access_key", "subject", "from_name"];
      const answers = Object.keys(visit.requests[0]).filter(key => !bookkeeping.includes(key));
      assert.deepEqual(answers, ["email", "phone"]);
    },

    async expectThePageSaysTheDownloadLinkAndInstallStepsGoTo(email) {
      const said = oneLine(await requestSaid().innerText());
      assert.ok(said.includes(`the download link and install steps go to ${email}`), said);
    },

    async expectThePageSaysTheRequestDidntSend() {
      const said = requestFailed();
      assert.ok(await said.isVisible(), "the page doesn't show that the request failed");
      assert.match(await said.innerText(), /Request didn't send/i);
    },

    async expectTheFormStillHolds(...answers) {
      const held = await requestForm().locator("input:visible:not([type=checkbox]), textarea:visible").evaluateAll(fields => fields.map(field => field.value));
      assert.deepEqual(held, answers);
    },

    async expectTheHomePageHasNoVersionNote() {
      assert.equal(await versionNote().count(), 0);
    },

    async expectWhatsNewOpensThePost(title) {
      await versionNote().locator("a").click();
      assert.equal(await visit.page.locator("h1").innerText(), title);
    },

    expectTheConsoleWarnsThatDorfsVersionCouldntBeRead() {
      const warned = visit.warnings.some(warning => warning.includes("Dorf's version couldn't be read"));
      assert.ok(warned, `console warnings: ${JSON.stringify(visit.warnings)}`);
    },

    async leave() {
      await visit?.context.close();
      await site?.close();
    },
  };
}
