# Sandra's Rabbit Holes

Plain static site: HTML files and one CSS file. No build step, works on any static host.

```
index.html                     home page: intro + one card per hobby (dark, witchy)
assets/home.css, home.js       home page look, moon, moth and the five secrets
assets/site.css                shared look for the inner pages
assets/favicon.svg             tab icon
speedpuzzling/index.html       hobby hub: one card per guide
speedpuzzling/ravensburger-500-grid-pattern/index.html   the die map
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

## Home page secrets
Turn the moon 8 times, click the moth, type "hex", click "weird" 3 times, shake the empty jar 3 times.
The ⁂ in the footer opens a drawer that counts them. Found secrets are remembered in the visitor's browser.
