# Acceptance specs

The examples in this folder are Patrick's. Each one is a Given / When / Then he
approved, in the problem's own words, and together they are the contract for
what the site says.

## Rules

- **Never edit, weaken, skip or delete an approved example** without asking
  Patrick first. Changing one changes the contract. A new example is drafted,
  reviewed and approved before it lands here.
- **Each example is one test**, named with its id and title (`N1.1 The newest
  post isn't about Dorf`), with its Given / When / Then text as a comment right
  above it, word for word as approved.
- **The examples run against the real system:** the real Jekyll builds the real
  site from a temp copy of the source whose `_posts/` holds only that example's
  posts, the built output is served on localhost, and a real browser opens it.
  Only what we don't own is faked, all at the browser's network boundary:
  GitHub's `version.txt` (a version, or no answer at all), the form service
  (it takes requests and records what it got, or it doesn't answer), and the
  other site a visitor follows a link from. Third-party fonts and analytics are
  blocked so the specs run offline, and so are the video clips, which no
  example is about. "Runs no scripts" is a browser context with JavaScript off.
  Every visitor has asked for reduced motion, so a link's scroll is one jump.
- **Examples speak the vocabulary, never the system.** An example calls domain
  actions (`aDorfPost(...)`, `dorfsPublishedVersionIs('5.5.1')`); it never
  names a selector, a route or a file. The vocabulary grows one example at a
  time, never ahead of one.
- **Each outcome is defined once.** "The hero box reads" means exactly what
  `expectTheHeroBoxReads` checks, and nothing else in this folder decides it.
- **Post dates are in 2025:** Jekyll hides future-dated posts, and the examples
  name no year.

## Layout

- `hero-box.spec.js`: the hero box points at the newest news (Story N).
- `dorf-note.spec.js`: Dorf's version, now on the Dorf page (Story D).
- `old-links.spec.js`: old links to Dorf and the beta land on the Dorf page, and the others stay on the home page (Story L).
- `beta-request.spec.js`: the beta request asks for an email and an Android phone (Story B).
- `dorf-box.spec.js`: the Dorf box on Dorf posts (Story W).
- `post-project.spec.js`: every post names its project, or the build stops (Story P).
- `menu.spec.js`: the menu leads to, and marks, the page you're on, and on a phone sits behind a Menu button (Story M).
- `latest-news.spec.js`: the home page's latest news, one post from each of the three most recent projects (Story H).
- `news-by-project.spec.js`: the News page's choices by project, and the links to them (Story F).
- `chat-game-request.spec.js`: the chat game request on the Chat games page (Story C).
- `vocabulary/`: the domain actions the examples are written in.
- `drivers/`: how the vocabulary reaches the system. `site.js` builds and
  serves the real site, `browser.js` drives it in Chromium and fakes what we
  don't own.

Run them with `npm run spec`.
