# Sandra's Rabbit Holes

Plain static site: HTML files and one CSS file. No build step, works on any static host.

```
index.html                     home page: intro + one card per hobby (dark, witchy)
assets/home.css, home.js       home page look, moon, moth and the five secrets
assets/site.css                shared dark academia style for every inner page
assets/maps.css                dark academia skin for the die map pages
assets/favicon.svg             tab icon
speedpuzzling/index.html       hobby hub: one card per guide
speedpuzzling/ravensburger-500-grid-pattern/index.html   the die map
reading/index.html             the bookshelf page
reading/books.js               YOUR BOOKS: titles, ratings and notes (the only file to edit)
reading/shelf.js               puts the books on the shelves (no need to edit)
reading/spines/                your own spine photos, e.g. the-night-circus.jpg (optional)
assets/bookshelf.css           the bookcase and book card look
404.html, robots.txt, sitemap.xml
```

## Before going live
Replace every `https://example.com` with the real domain (index pages, die map page, robots.txt, sitemap.xml).

## Add a new page to an existing hobby
1. Copy `speedpuzzling/index.html` into a new folder, e.g. `speedpuzzling/my-new-guide/index.html`, and replace the content.
2. Give it its own `<title>`, `<meta name="description">`, canonical link and og: tags. These are what search engines show.
3. Add a card for it in `speedpuzzling/index.html`.
4. Add its URL to `sitemap.xml`.

## Add a new hobby
1. Create a folder, e.g. `birdsong/`, with an `index.html` copied from `speedpuzzling/index.html`.
2. Add a card on the home page and a link in the site bar (`<nav>`) on every page.
3. Add it to `sitemap.xml`.

Keep URLs short, lowercase, hyphenated and descriptive: they are part of what people search for.

## Uploading to GitHub Pages
Upload the *contents* of this folder (not the folder itself) to the repository root, then turn on
Settings > Pages > Deploy from branch > main / root. Links inside the site are relative, so it works
both at username.github.io and at username.github.io/repo-name/.

## The bookshelf (reading/)
Open `reading/books.js` in any text editor. Each line is one book:
`{title: "...", author: "...", rating: 4.5, note: "...", tags: ["classics"], finished: "2025-03-20", isbn: "..."},`
- **Rating:** 0 to 5 (halves and quarters are fine), or `null` for no stars.
- **Note:** your words, shown when someone opens the book. `""` for none. Hide spoilers with `[spoiler]...[/spoiler]`,
  start a new paragraph with `\n`, and write `\"` for a quote mark.
- **Add a book:** copy a line, paste it at the top of the list, change it. Keep the comma at the end.
- **Fresh StoryGraph import:** on StoryGraph go to your profile picture > Manage Account > Export StoryGraph Library.
  It emails or downloads a CSV. Don't put that file in this folder (it would be published); hand it to Claude to
  merge into `books.js` without losing the notes and ratings you wrote here.
Covers load from Open Library by ISBN; books without an ISBN simply show no cover.

**Spine photos:** drop a photo of a real spine into `reading/spines/`, named after the title in lower case with
hyphens and `.jpg`, e.g. `the-night-circus.jpg`. It replaces the painted spine; books without a photo keep the
painted one. `reading/spines/README.txt` lists the exact file name for every book.

## Home page secrets
Turn the moon 8 times, click the moth, type "hex", click "weird" 3 times, shake the empty jar 3 times.
The ⁂ in the footer opens a drawer that counts them. Found secrets are remembered in the visitor's browser.

## Style guide (use this for every new page)
The whole site is **dark academia**: a late-night college library.
- **Colours:** walnut ink `#17110c` background, parchment `#e9dcc0` text, sepia `#c9b48e` for quieter text,
  brass `#c9a25c` for links, headings and rules, oxblood `#b4483f` for one accent per page, moss `#8c9a68` rarely.
- **Fonts:** UnifrakturMaguntia (blackletter) for page titles, the site name and card titles only;
  IM Fell English SC for section headings, labels, nav and footer; EB Garamond for all reading text.
- **Details:** double brass rules under the site bar and above the footer, a red blackletter drop cap on the
  first paragraph (`class="lede"`), a ❦ ornament between big sections, hobby and guide cards as parchment
  catalogue cards.
- **New inner page:** copy `speedpuzzling/index.html`, keep its `<head>` font link and `site.css`, then write the
  content. Everything above comes from `site.css` automatically.
- **New die map page:** build it from an existing map page; it already loads `maps.css`.
- Keep it plain HTML, CSS and a little JavaScript, with relative links, so it runs on GitHub Pages.
