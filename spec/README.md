# Acceptance specs

The examples in this folder are Patrick's. Each one is a Given / When / Then he
approved, in the problem's own words, and together they are the contract for
what the home page says.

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
  Only what we don't own is faked: GitHub's `version.txt`, answered at the
  browser's network boundary (a version, or no answer at all), and the
  third-party fonts and analytics, which are blocked so the specs run offline.
  "Runs no scripts" is a browser context with JavaScript off.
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
- `dorf-note.spec.js`: Dorf's version in the Dorf section (Story D).
- `vocabulary/`: the domain actions the examples are written in.
- `drivers/`: how the vocabulary reaches the system. `site.js` builds and
  serves the real site, `browser.js` drives it in Chromium and fakes GitHub.

Run them with `npm run spec`.
