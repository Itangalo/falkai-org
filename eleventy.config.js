// Eleventy configuration for falkai.org.
// Content lives in src/ as Markdown. Layouts are in src/_includes/layouts,
// and the named components used in page bodies are defined below.
// Everything in static/ is copied to the site as it is (link pages, glosor, lyssna and more).

import fs from "node:fs";
import yaml from "js-yaml";
import markdownIt from "markdown-it";

const LAYOUTS = ["base", "page", "post", "home", "hero"];
const LANGS = ["sv", "en"];

// Interface texts per language (src/_data/strings.yaml). Every key must exist in every language.
// Read again whenever the file changes, so that edits show up in the preview without a restart.
const STRINGS_FILE = "src/_data/strings.yaml";
let strings, stringsTime;
const loadStrings = () => {
  const time = fs.statSync(STRINGS_FILE).mtimeMs;
  if (time === stringsTime) return strings;
  const s = yaml.load(fs.readFileSync(STRINGS_FILE, "utf8"));
  for (const l of LANGS) for (const key of Object.keys(s.sv)) {
    if (!(key in s[l])) throw new Error(`strings.yaml: "${key}" is missing under "${l}".`);
  }
  strings = s; stringsTime = time;
  return s;
};
loadStrings();
const t = (key, lang = "sv") => {
  const s = loadStrings();
  const text = (s[lang] || s.sv)[key];
  if (text === undefined) throw new Error(`strings.yaml has no "${key}".`);
  return text;
};
const longDate = (date, lang = "sv") => {
  const d = new Date(date);
  return `${d.getUTCDate()} ${t("months", lang)[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

export default function (eleventyConfig) {
  // --- Markdown ------------------------------------------------------------
  // External links open in a new tab, as on the old site.
  // A heading can get an id: "## Heading {:#name}".
  // An image alone in a paragraph becomes a figure; its title (the text in quotes) becomes the caption.
  const md = markdownIt({ html: true, typographer: false });
  const defaultLinkOpen = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const href = tokens[idx].attrGet("href") || "";
    if (/^https?:\/\//.test(href) && !href.startsWith("https://falkai.org")) {
      tokens[idx].attrSet("target", "_blank");
    }
    return defaultLinkOpen(tokens, idx, options, env, self);
  };
  // A heading ending in {:#name} gets that id, so it can be linked to: "## Omdömen {:#omdomen}" → /media/#omdomen.
  md.core.ruler.push("heading-ids", (state) => {
    const t = state.tokens;
    for (let i = 0; i < t.length - 1; i++) {
      if (t[i].type !== "heading_open" || t[i + 1].type !== "inline") continue;
      const m = t[i + 1].content.match(/\s*\{:#([\w-]+)\}\s*$/);
      if (!m) continue;
      t[i].attrSet("id", m[1]);
      t[i + 1].content = t[i + 1].content.slice(0, m.index);
      const last = t[i + 1].children[t[i + 1].children.length - 1];
      if (last && last.type === "text") last.content = last.content.replace(/\s*\{:#[\w-]+\}\s*$/, "");
    }
  });
  md.core.ruler.push("figures", (state) => {
    const t = state.tokens;
    for (let i = 0; i < t.length - 2; i++) {
      if (t[i].type !== "paragraph_open" || t[i + 1].type !== "inline" || t[i + 2].type !== "paragraph_close") continue;
      const kids = t[i + 1].children || [];
      const linked = kids.length === 3 && kids[0].type === "link_open" && kids[1].type === "image" && kids[2].type === "link_close";
      if (!linked && (kids.length !== 1 || kids[0].type !== "image")) continue;
      const img = linked ? kids[1] : kids[0];
      const caption = img.attrGet("title");
      if (caption) img.attrs = img.attrs.filter(([k]) => k !== "title");
      t[i].type = "figure_open"; t[i].tag = "figure";
      t[i + 2].type = "figure_close"; t[i + 2].tag = "figure";
      img.meta = { caption };
    }
  });
  md.renderer.rules.figure_open = () => "<figure>";
  md.renderer.rules.figure_close = (tokens, idx) => {
    const img = (tokens[idx - 1].children || []).find((c) => c.type === "image");
    const caption = img && img.meta && img.meta.caption;
    return caption ? `<figcaption>${md.renderInline(caption)}</figcaption></figure>\n` : "</figure>\n";
  };
  const defaultImage = md.renderer.rules.image;
  md.renderer.rules.image = (tokens, idx, options, env, self) => {
    const html = defaultImage(tokens, idx, options, env, self);
    const caption = tokens[idx].meta && tokens[idx].meta.caption;
    return html;
  };
  eleventyConfig.setLibrary("md", md);

  // Components render their own Markdown. Their HTML has no blank lines, so the
  // page's Markdown pass leaves it alone, and it is surrounded by blank lines so
  // that text after it is read as Markdown again.
  const block = (html) => `\n\n${html.replace(/\n\s*\n/g, "\n").trim()}\n\n`;
  const render = (text = "") => md.render(dedent(text)).trim();
  const inline = (text = "") => md.renderInline(String(text).trim());
  const esc = (t = "") => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const listItems = (text) => dedent(text).split(/\n(?=- )/).map((s) => s.trim()).filter((s) => s.startsWith("- ")).map((s) => s.slice(2).replace(/\n\s*/g, " ").trim());
  // "[Name](url) – description" → { link, desc }. Everything before the first " – " outside the link is the link part.
  const linkAndDesc = (item) => {
    let depth = 0, i = -1;
    for (let n = 0; n < item.length; n++) {
      const c = item[n];
      if (c === "[" || c === "(") depth++;
      else if (c === "]" || c === ")") depth--;
      else if (depth === 0 && item.startsWith(" – ", n)) { i = n; break; }
    }
    return i < 0 ? { link: inline(item), desc: "" } : { link: inline(item.slice(0, i)), desc: inline(item.slice(i + 3)) };
  };
  // "**Title** text" → { title, text }
  const boldAndText = (item) => {
    const m = item.match(/^\*\*(.+?)\*\*\s*(.*)$/);
    return m ? { title: inline(m[1]), text: m[2] } : { title: "", text: item };
  };

  // --- Files copied as they are ------------------------------------------
  eleventyConfig.addPassthroughCopy({ static: "/" });
  eleventyConfig.addDataExtension("yaml", (contents) => yaml.load(contents));
  eleventyConfig.setServerOptions({ showAllHosts: false });

  // --- Layouts -------------------------------------------------------------
  eleventyConfig.addPreprocessor("check-layout", "md,njk,html", (data) => {
    const name = (data.layout || "").replace(/^layouts\//, "").replace(/\.njk$/, "");
    if (name && !LAYOUTS.includes(name)) {
      throw new Error(`Unknown layout "${data.layout}" in ${data.page.inputPath}. Use one of: ${LAYOUTS.join(", ")}`);
    }
  });
  for (const name of LAYOUTS) eleventyConfig.addLayoutAlias(name, `layouts/${name}.njk`);

  // --- Languages -----------------------------------------------------------
  // Swedish is the default and lives at the root. English pages are in src/en/ (en.json sets lang: en),
  // and a page elsewhere can say "lang: en" itself (as English blog posts do).
  // Two pages that are the same page in two languages share a "translation" key in their frontmatter.
  eleventyConfig.addGlobalData("lang", "sv");
  eleventyConfig.addFilter("t", (key, lang) => t(key, lang));
  // collections.all | counterpart(translation, lang) → the same page in the other language, or nothing.
  eleventyConfig.addFilter("counterpart", (all, key, lang) =>
    key ? (all || []).find((p) => p.data.translation === key && p.data.lang !== lang) : undefined
  );
  // The build stops if a translation key is used twice in one language or has no page in the other language.
  eleventyConfig.addCollection("translations", (api) => {
    const byKey = {};
    for (const p of api.getAll()) {
      const key = p.data.translation;
      if (!key) continue;
      const lang = p.data.lang;
      byKey[key] = byKey[key] || {};
      if (byKey[key][lang]) throw new Error(`translation "${key}" is used by two ${lang} pages: ${byKey[key][lang]} and ${p.inputPath}`);
      byKey[key][lang] = p.inputPath;
    }
    for (const [key, pages] of Object.entries(byKey)) {
      const missing = LANGS.filter((l) => !pages[l]);
      if (missing.length) throw new Error(`translation "${key}" (${Object.values(pages).join(", ")}) has no ${missing.join("/")} page.`);
    }
    return Object.entries(byKey).map(([key, pages]) => ({ key, ...pages }));
  });

  // --- Collections ---------------------------------------------------------
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/blogg/*.md").sort((a, b) => b.date - a.date)
  );
  eleventyConfig.addCollection("books", (api) =>
    api.getFilteredByGlob("src/bocker/*.md").sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99))
  );

  // --- Filters -------------------------------------------------------------
  const svDate = (date) => longDate(date, "sv");
  eleventyConfig.addFilter("svDate", svDate);
  eleventyConfig.addFilter("longDate", (date, lang) => longDate(date, lang));
  eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));
  eleventyConfig.addFilter("md", (text) => render(text || ""));
  eleventyConfig.addFilter("mdInline", (text) => inline(text || ""));
  eleventyConfig.addFilter("indexOfUrl", (items, url) => items.findIndex((i) => i.url === url));

  // Sections on plain pages: every "## heading" in the text itself (not inside a component) starts a new section with space above it.
  // Pages with "article: true" are one continuous text instead (articles, lists and quotes styled for reading).
  eleventyConfig.addFilter("contentSections", (html, article) => {
    if (article) return `<section class="content-section article-body">\n${html.trim()}\n</section>`;
    // A footnote at the end of the page goes after the last section, not inside it.
    const notes = [];
    html = html.replace(/<p class="footnote">[\s\S]*?<\/p>\s*$/, (m) => { notes.push(m.trim()); return ""; });
    return html.split(/(?=^<h2[ >])/m).filter((s) => s.trim()).map((s) => `<section class="content-section">\n${s.trim()}\n</section>`).concat(notes).join("\n\n");
  });

  // --- Layout blocks -------------------------------------------------------
  // {% section "name" %} ... {% endsection %} – a full-width band. The name decides its look.
  // The columns inside a section get the class names listed here, in order.
  const SECTIONS = {
    credibility: { cls: "credibility" },
    services: { cls: "services", id: "tjanster" },
    about: { cls: "about", id: "om", inner: "about-inner", columns: ["about-text"] },
    books: { cls: "books", id: "bocker" },
    contact: { cls: "contact", id: "kontakt", inner: "contact-inner", columns: ["contact-text", "contact-cta"] },
    media: { cls: "media-section" },
    bio: { cls: "about-bio", inner: "about-bio-inner", columns: ["bio-main"] },
    career: { cls: "timeline-section" },
    cv: { cls: "cv-body", inner: "cv-col" },
  };
  eleventyConfig.addPairedShortcode("section", (content, name, id) => {
    const s = SECTIONS[name];
    if (!s) throw new Error(`Unknown section "${name}". Use one of: ${Object.keys(SECTIONS).join(", ")}`);
    let n = 0;
    const inner = render(content).replace(/<div class="column">/g, () => `<div class="${(s.columns || [])[n++] || "column"}">`);
    const anchor = id || s.id;
    return block(`<section class="${s.cls}"${anchor ? ` id="${anchor}"` : ""}><div class="container${s.inner ? " " + s.inner : ""}">\n${inner}\n</div></section>`);
  });

  // {% column %} ... {% endcolumn %} – one column in a section with columns (about, contact, bio).
  eleventyConfig.addPairedShortcode("column", (content) => block(`<div class="column">\n${render(content)}\n</div>`));

  // {% intro "photo.jpg", "alt text" %} ... {% endintro %} – text beside a portrait photo, at the top of a page.
  // Its paragraphs are shown as lead text, and its buttons in a row.
  eleventyConfig.addPairedShortcode("intro", (content, photo, alt = "") =>
    block(`<section class="about-intro"><div class="container about-intro-inner"><div class="about-intro-text">\n${render(content).replace('<div class="buttons">', '<div class="about-intro-links">').replace(/<p>/g, '<p class="about-lead">')}\n</div>` +
      `<div class="about-intro-photo"><img src="/images/${photo}" alt="${esc(alt)}" class="portrait-photo"></div></div></section>`)
  );

  // {% facts_card %} ### headings and lists {% endfacts_card %} – the fact box beside the text on /om/.
  // A list item that starts with a symbol and a space gets the symbol as an icon. A list of only links is shown as a row.
  eleventyConfig.addPairedShortcode("facts_card", (content) => {
    const html = render(content)
      .replace(/<ul>([\s\S]*?)<\/ul>/g, (m, items) => {
        const onlyLinks = [...items.matchAll(/<li>([\s\S]*?)<\/li>/g)].every((li) => /^<a [^>]*>[^<]*<\/a>$/.test(li[1].trim()));
        const lis = items.replace(/<li>([\s\S]*?)<\/li>/g, (x, c) => {
          if (onlyLinks) return `<li>${c}</li>`;
          const icon = c.match(/^([^\p{L}\p{N}<"“★]+?)\s+([\s\S]*)$/u);
          return icon ? `<li><span class="fact-icon">${icon[1]}</span><span>${icon[2]}</span></li>` : `<li><span>${c}</span></li>`;
        });
        return `<ul class="facts-list${onlyLinks ? " social-facts" : ""}">${lis}</ul>`;
      });
    return block(`<aside class="bio-facts"><div class="facts-card">\n${html}\n</div></aside>`);
  });

  // {% info %} ... {% endinfo %} – a box with a light background.
  eleventyConfig.addPairedShortcode("info", (content) => block(`<div class="info-box">\n${render(content)}\n</div>`));

  // {% copy_text %} text {% endcopy_text %} – a presentation text with a copy button and a link to profile photos.
  eleventyConfig.addPairedShortcode("copy_text", function (content) {
    const site = this.ctx.site, lang = this.ctx.lang;
    return block(`<div class="presentation-text">\n${render(content)}\n` +
      `<button class="copy-btn" onclick="navigator.clipboard.writeText(this.previousElementSibling.textContent.trim())">${esc(t("copy_text", lang))}</button>\n` +
      `<a href="${esc(site.photos)}" target="_blank" class="copy-btn">${esc(t("download_photos", lang))}</a></div>`);
  });

  // {% timeline %} #### year, **title**, text {% endtimeline %} – a vertical timeline.
  eleventyConfig.addPairedShortcode("timeline", (content) => {
    const items = dedent(content).split(/^(?=#### )/m).filter((p) => p.startsWith("#### "));
    return block(`<div class="timeline">` + items.map((p) => {
      const [first, ...rest] = p.split("\n");
      const body = rest.join("\n").trim();
      const t = body.match(/^\*\*(.+?)\*\*\s*\n?([\s\S]*)$/);
      return `<div class="timeline-item"><span class="timeline-year">${esc(first.slice(5).trim())}</span><div class="timeline-content">` +
        (t ? `<strong>${inline(t[1])}</strong>${t[2].trim() ? render(t[2]) : ""}` : render(body)) + `</div></div>`;
    }).join("\n") + `</div>`);
  });

  // --- List blocks written in the page --------------------------------------
  // {% services %} - **Title** text {% endservices %} – service cards.
  eleventyConfig.addPairedShortcode("services", (content) =>
    block(`<div class="services-grid">` + listItems(content).map((i) => {
      const { title, text } = boldAndText(i);
      return `<div class="service-card"><div class="service-icon">◈</div><h3>${title}</h3><p>${inline(text)}</p></div>`;
    }).join("\n") + `</div>`)
  );

  // {% publications %} - [Name](url) – description {% endpublications %} – cards for newsletters and other places I publish.
  // {% publications "articles" %} - [Title](url) – Paper, month year {% endpublications %} – smaller cards for articles,
  // with the paper and date as a label above the title. The whole card is clickable either way.
  eleventyConfig.addPairedShortcode("publications", (content, style) =>
    block(`<div class="services-grid${style === "articles" ? " articles-grid" : ""}">` + listItems(content).map((i) => {
      const { link, desc } = linkAndDesc(i);
      if (style === "articles") return `<div class="service-card publication-card article-card"><p class="card-label">${desc}</p><h3>${link}</h3></div>`;
      return `<div class="service-card publication-card"><div class="service-icon">◈</div><h3>${link}</h3>${desc ? `<p>${desc}</p>` : ""}</div>`;
    }).join("\n") + `</div>`)
  );

  // {% facts %} - **8** böcker om AI {% endfacts %} – big numbers with a short label.
  eleventyConfig.addPairedShortcode("facts", (content) =>
    block(`<div class="about-facts">` + listItems(content).map((i) => {
      const { title, text } = boldAndText(i);
      return `<div class="fact"><span class="fact-number">${title}</span><span class="fact-label">${inline(text)}</span></div>`;
    }).join("\n") + `</div>`)
  );

  // {% press "Medverkat i och anlitad av" %} - names {% endpress %} – the row of names. Items starting with ★ are awards.
  eleventyConfig.addPairedShortcode("press", (content, label) => {
    const items = listItems(content);
    const names = items.filter((i) => !i.startsWith("★")).map((i) => `<span>${inline(i)}</span>`).join("");
    const awards = items.filter((i) => i.startsWith("★")).map((i) => `<span class="award">${inline(i)}</span>`).join("");
    return block(`<p class="cred-label">${esc(label)}</p><div class="cred-items">${names}</div>${awards ? `<div class="cred-awards">${awards}</div>` : ""}`);
  });

  // {% links %} - [Name](url) – description {% endlinks %} – a list of links with descriptions.
  eleventyConfig.addPairedShortcode("links", (content) =>
    block(`<ul class="link-list">` + listItems(content).map((i) => {
      const { link, desc } = linkAndDesc(i);
      return `<li>${link}${desc ? `<span class="link-desc">${desc}</span>` : ""}</li>`;
    }).join("\n") + `</ul>`)
  );

  // {% podcasts %} - [Name](url) – description {% endpodcasts %} – a list of podcasts.
  eleventyConfig.addPairedShortcode("podcasts", (content) =>
    block(`<ul class="podcast-list">` + listItems(content).map((i) => {
      const { link, desc } = linkAndDesc(i);
      return `<li><strong>${link}</strong>${desc ? `<span>${desc}</span>` : ""}</li>`;
    }).join("\n") + `</ul>`)
  );

  // {% tools %} - [name](url) – description, or - **Title** text {% endtools %} – a grid of small cards.
  eleventyConfig.addPairedShortcode("tools", (content) =>
    block(`<div class="tool-grid">` + listItems(content).map((i) => {
      if (i.startsWith("**")) {
        const { title, text } = boldAndText(i);
        return `<div class="tool-card"><p class="tool-title">${title}</p><p>${inline(text)}</p></div>`;
      }
      const { link, desc } = linkAndDesc(i);
      return `<div class="tool-card">${link}${desc ? `<p>${desc}</p>` : ""}</div>`;
    }).join("\n") + `</div>`)
  );

  // {% buttons %} - [Text](link) {% endbuttons %} – a row of buttons. The first is filled, the rest are outlined.
  // Add "large" for one big button, or "secondary" to outline them all.
  eleventyConfig.addPairedShortcode("buttons", (content, style = "") =>
    block(`<div class="buttons">` + listItems(content).map((i, n) => {
      const m = i.match(/^\[(.+?)\]\((.+?)\)$/);
      if (!m) throw new Error(`A button must be a single link, like "- [Text](link)". Got: ${i}`);
      const cls = style === "secondary" || (n > 0 && style !== "large") ? "btn-secondary" : style === "large" ? "btn-primary btn-large" : "btn-primary";
      const target = /^https?:/.test(m[2]) ? ` target="_blank"` : "";
      return `<a href="${esc(m[2])}" class="${cls}"${target}>${inline(m[1])}</a>`;
    }).join("\n") + `</div>`)
  );

  // {% sub "text" %} – a short line under a heading.
  // {% footnote "text" %} – a small note under a line, at the end of a page.
  eleventyConfig.addShortcode("footnote", (text) => block(`<p class="footnote">${inline(text)}</p>`));
  // {% cv_note "text" %} – a small note in italics under a line, as at the end of each language on /cv/.
  eleventyConfig.addShortcode("cv_note", (text) => block(`<p class="cv-references">${inline(text)}</p>`));
  // {% cv_language "In English", "english" %} – a divider and a small label where the CV switches language.
  eleventyConfig.addShortcode("cv_language", (text, id) => block(`<hr class="cv-divider">\n<span class="cv-lang-label" id="${esc(id)}">${esc(text)}</span>`));
  // {% label "text" %} – a small label above a button.
  // {% sub "text", "intro" %} – the same, but for a smaller heading inside a page (as on /lanktips/).
  eleventyConfig.addShortcode("sub", (text, kind) => block(`<p class="${kind === "intro" ? "section-intro" : "section-sub"}">${inline(text)}</p>`));
  eleventyConfig.addShortcode("label", (text) => block(`<p class="cta-label">${inline(text)}</p>`));
  // {% eyebrow "Johan Falk · Falk AI" %} – a small line in capitals above a page's main heading.
  eleventyConfig.addShortcode("eyebrow", (text) => block(`<p class="hero-label">${inline(text)}</p>`));

  // --- List blocks filled from other files ---------------------------------
  // {% contact_details %} – email, phone and social links, from src/_data/site.yaml.
  // {% contact_details "en" %} shows the international phone number and only the links marked "en: true".
  // On English pages the English variant is chosen automatically.
  eleventyConfig.addShortcode("contact_details", function (lang = this.ctx.lang) {
    const s = this.ctx.site;
    const social = lang === "en" ? s.social.filter((l) => l.en) : s.social;
    return block(`<ul class="contact-list"><li><a href="mailto:${s.email}">${s.email}</a></li><li><a href="tel:${s.phone_link}">${lang === "en" ? s.phone_intl : s.phone}</a></li></ul>` +
      `<div class="social-links">` + social.map((l) => `<a href="${esc(l.link)}" target="_blank">${esc(l.text)}</a>`).join("\n") + `</div>`);
  });

  // {% testimonials %} – the testimonials marked "featured" as cards, the rest in a fold-out box below.
  // From src/_data/testimonials.yaml.
  eleventyConfig.addShortcode("testimonials", function () {
    const all = this.ctx.testimonials || [];
    const card = (t) => `<blockquote class="testimonial"><p>"${inline(t.quote)}"</p><footer><strong>${esc(t.name)}</strong>, ${inline(t.role)}</footer></blockquote>`;
    const featured = all.filter((t) => t.featured), rest = all.filter((t) => !t.featured);
    return block(`<div class="testimonials-list">${featured.map(card).join("\n")}</div>` +
      (rest.length ? `<details class="media-archive testimonials-more"><summary>${esc(t("show_more_testimonials", this.ctx.lang))} (${rest.length})</summary><div class="testimonials-list">${rest.map(card).join("\n")}</div></details>` : ""));
  });

  // {% books %} – covers of all books, linking to the books page; {% books "full" %} – every book with its text.
  // {% books "full", "A note" %} adds a short note in small type after the last book.
  // From src/bocker/, one file per book. On English pages each book's "english" fields are used
  // (title, meta, text, and "en" on each link), and books without them are left out.
  eleventyConfig.addShortcode("books", function (full, note) {
    const lang = this.ctx.lang, en = lang === "en";
    const books = (this.ctx.collections.books || []).filter((b) => !en || b.data.english);
    const page = en ? "/en/books/" : "/bocker/";
    // The book in the page's language: title, the original title (on English pages), meta, description and links.
    const v = (b) => {
      const d = b.data, e = d.english || {};
      if (!en) return { title: d.title, full: d.full_title || d.title, meta: d.meta, body: render(b.rawInput), quote: d.quote, links: d.links || [] };
      return { title: e.title, full: e.full_title || e.title, original: d.full_title || d.title, meta: e.meta || d.meta, body: render(e.text || ""), quote: e.quote,
        links: (d.links || []).filter((l) => l.en).map((l) => ({ text: l.en, link: l.link })) };
    };
    if (full !== "full") {
      return block(`<div class="books-grid">` + books.map((b) => {
        const x = v(b);
        return `<div class="book-card"><a href="${page}#${b.page.fileSlug}"><img class="book-cover" src="/images/${b.data.cover}" alt="${esc(t("cover", lang))}: ${esc(x.title)}"></a><h4>${esc(x.title)}</h4><p>${esc(b.data.publisher)}</p></div>`;
      }).join("\n") + `</div>`);
    }
    return block(`<div class="books-list">` + books.map((b) => {
      const x = v(b);
      const links = x.links.map((l, n) => `<a href="${esc(l.link)}" target="_blank" class="${n ? "btn-secondary" : "btn-primary"}">${esc(l.text)}</a>`).join("\n");
      return `<div class="book-entry" id="${b.page.fileSlug}"><img src="/images/${b.data.cover}" alt="${esc(t("cover", lang))}: ${esc(x.full)}"><div class="book-entry-text">` +
        `<h2>${esc(x.full)}</h2>${x.original ? `<p class="book-original-title">${esc(x.original)}</p>` : ""}<p class="book-meta">${inline(x.meta)}</p>${x.body}` +
        (x.quote ? `<blockquote class="book-quote">"${inline(x.quote)}"</blockquote>` : "") +
        (links ? `<div class="book-links">${links}</div>` : "") + `</div></div>`;
    }).join('\n<hr class="book-divider">\n') + (note ? `\n<hr class="book-divider">\n<p class="books-note">${inline(note)}</p>` : "") + `</div>`);
  });

  // {% media "featured" %} – the featured clips with pictures; {% media "archive" %} – everything, by year;
  // {% media "english" %} – the clips for /en/. From src/_data/media.yaml.
  eleventyConfig.addShortcode("media", function (part) {
    const data = this.ctx.media;
    if (part === "featured" || part === "english") {
      const items = data[part];
      return block(`<div class="media-list top-picks">` + items.map((t) => {
        const thumb = t.image
          ? `<div class="media-thumb media-thumb--video"><img src="${t.image.startsWith("http") ? t.image : "/images/" + t.image}" alt="${esc(t.title)}" loading="lazy">${t.play === false ? "" : `<span class="play-badge">▶</span>`}</div>`
          : `<div class="media-thumb media-thumb--${t.thumb || "debatt"}" aria-hidden="true"><span>${esc(t.source)}</span></div>`;
        return `<a class="media-item media-item--rich" href="${esc(t.link)}" target="_blank">${thumb}<div class="media-body"><div class="media-meta"><span class="media-type">${esc(t.type)}</span>${t.date ? `<span class="media-date">${esc(t.date)}</span>` : ""}</div><h3>${esc(t.title)}</h3><p>${inline(t.text)}</p></div></a>`;
      }).join("\n") + `</div>`);
    }
    const years = data.archive;
    const first = years[years.length - 1].year, last = years[0].year;
    return block(`<details class="media-archive"><summary>${esc(t("show_all", this.ctx.lang))} (${first}–${last})</summary>` + years.map((y) =>
      `<div class="archive-year"><h3>${y.year}</h3><ul>` + y.items.map((i) =>
        `<li><span class="media-type-small">${esc(i.type)}</span> ${esc(i.date)} – ${i.link ? `<a href="${esc(i.link)}" target="_blank">${inline(i.title)}</a>` : inline(i.title)}${i.note ? ` ${inline(i.note)}` : ""}</li>`
      ).join("\n") + `</ul></div>`
    ).join("\n") + `</details>`);
  });

  // {% posts %} – all blog posts, newest first, from src/blogg/.
  eleventyConfig.addShortcode("posts", function () {
    const posts = this.ctx.collections.posts || [];
    return block(`<ul class="link-list">` + posts.map((p) =>
      `<li><span class="media-date">${svDate(p.date)}</span> &ndash; <a href="${p.url}">${esc(p.data.title)}</a></li>`
    ).join("\n") + `</ul>`);
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}

// Removes the common indentation, so that content inside a component reads as Markdown, not code.
function dedent(text = "") {
  const lines = String(text).replace(/^\n+/, "").split("\n");
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(min)).join("\n");
}
