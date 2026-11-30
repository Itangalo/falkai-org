# Two languages on an Eleventy site (ECHO 2026-11-29)

How falkai.org runs Swedish and English side by side, written so that the same method can be used on other sites built the same way (Markdown content, Eleventy, named components – for example the aisafetyconnect.org pilot in `AISC-repo/website-2/site/`). For a site whose main language is English, read "Swedish" as "the main language" and "English" as "the second language" throughout.

## The idea in one paragraph

The main language stays at the root, so no existing address changes. The second language lives in one folder (`/en/`) with its own, natural addresses (`/en/about/`, not `/en/om/`). Pages that are the same page in two languages share a key in their frontmatter, and the language switcher in the menu uses that key to go straight to the other version. Everything that is not page text – menu labels, small words inside components, month names – lives in data files per language, never in templates. The build stops when the pairing is broken.

## Why not Eleventy's I18nPlugin

Eleventy 3 ships an I18nPlugin. It assumes every language has its own prefix (`/sv/om/` and `/en/om/`) and that both versions share the path after the prefix. On a site that already has addresses in the main language, that means moving every address (with redirects) and giving the second language addresses in the first language. A shared key and a ten-line filter is less work and keeps every old link working. On a brand-new site with no addresses to keep, the plugin is a reasonable alternative.

## The parts

1. A default language for all pages, set in `eleventy.config.js` with `eleventyConfig.addGlobalData("lang", "sv")`. Frontmatter and folder data override it.
2. A folder for the second language with a folder data file: `src/en/en.json` containing `{ "lang": "en" }`. Every page in the folder is then English without anyone remembering to say so. A single page elsewhere can still say `lang: en` (falkai.org's English blog posts do).
3. A shared key on pages that are translations of each other: `translation: about` in both `src/om.md` and `src/en/about.md`. Pages without a translation simply have no key.
4. A `counterpart` filter that finds the other version: `collections.all | counterpart(translation, lang)`. `base.njk` sets `other` once, and uses it for `<link rel="alternate" hreflang>` and the menu.
5. A check in the build: a collection called `translations` throws an error if a key is used twice in one language or has no page in the other language. A broken pair never reaches the site.
6. The menu per language in `site.yaml` (`menu: { sv: [...], en: [...] }`), and beside it a language toggle (SV | EN) with the current language filled. The toggle sits outside the menu list, so it stays visible on mobile next to the menu button instead of being hidden in the fold-out menu. It links to `other` when there is one, and to the other language's home page when there is not.
7. Interface words per language in `src/_data/strings.yaml`, used with a `t` filter in templates (`{{ "contact" | t(lang) }}`) and a `t()` helper in components. The build stops if a key exists in one language but not the other.
8. Components choose language from the page (`this.ctx.lang`), so the same `{% books %}` or `{% contact_details %}` works on both sides without an extra argument.
9. Anchors are language-neutral: a section has the same anchor name in every language, the main language's by default (`/#kontakt` and `/en/#kontakt`). Anchor names identify sections, like the `translation` key identifies pages; they are not text for readers. Because the names match, the language toggle can keep the reader's place with no mapping: a few lines in `nav.js` find the section on screen when the toggle is clicked and add its anchor to the link. `npm run check` stops if a page has an anchor that its partner lacks. A page can list anchors that only it has in `anchors_only_here` (falkai.org's Swedish media page has the testimonials, which are not translated).
10. Data that exists in both languages stays one item with fields for the second language, not two files. On falkai.org a book has an `english:` block (`title`, `meta`, `text`) and each link can have `en:` with its English text. An item without the second-language fields is left out on that side, which makes "not translated yet" visible and safe.

## Rules for editing

- When a page with a translation changes, update the other version in the same change, or say that it has fallen behind.
- Not every page needs a second-language version. Translate the pages people from outside the main language actually look for (home, about, books, media, contact on falkai.org) and leave audience-specific pages in the main language.
- Machine-made first translations are marked as unreviewed in a comment at the top of the page until a person has read them.
- Give a new section or heading anchor the same name on both language versions. Never translate an anchor name, and never rename one that is already in use – links point to it.
- Never write interface text directly in a template or component. If a new component needs words, add them to `strings.yaml` in every language.

## Reusing it on another site

Copy, in this order:

1. The language block in `eleventy.config.js` (global `lang`, `t`, `longDate`, `counterpart` and the `translations` collection) and the loading of `strings.yaml` at the top of the file.
2. `strings.yaml`, with that site's interface words.
3. The menu split in `site.yaml`, `nav.njk` with the switcher, and the `hreflang` lines and `<html lang>` in `base.njk`.
4. A folder for the second language with its folder data file.
5. The keep-your-place part of `nav.js` and the anchor check in `scripts/check.mjs`.
6. Go through every component and template for hard-coded words and dates, and move them to `strings.yaml`.

Then translate page by page, giving each pair a `translation` key.

