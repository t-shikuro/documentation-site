/* Interactive glossary for HTML / Docusaurus sites.
   EDIT glossary_terms.json TO ADD OR CHANGE ENTRIES.
   No changes to this JavaScript are needed when adding glossary terms.
*/
(() => {
  "use strict";

  const scriptUrl = document.currentScript ? document.currentScript.src : window.location.href;
  const dataUrl = new URL("glossary_terms.json", scriptUrl);
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  function sanitizeQuery(value) {
    return String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 150);
  }

  function normalizeQuery(value) {
    return sanitizeQuery(value)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function highlightText(value, query) {
    const fragment = document.createDocumentFragment();
    const text = String(value ?? "");
    const needle = sanitizeQuery(query).trim().toLowerCase();

    if (!needle) {
      fragment.append(document.createTextNode(text));
      return fragment;
    }

    const lowerText = text.toLowerCase();
    let cursor = 0;
    let index = lowerText.indexOf(needle);
    while (index !== -1) {
      fragment.append(document.createTextNode(text.slice(cursor, index)));
      const mark = element("mark", "glossary-highlight", text.slice(index, index + needle.length));
      fragment.append(mark);
      cursor = index + needle.length;
      index = lowerText.indexOf(needle, cursor);
    }
    fragment.append(document.createTextNode(text.slice(cursor)));
    return fragment;
  }

  function letterFor(term) {
    const first = term.trim().charAt(0).toUpperCase();
    return alphabet.includes(first) ? first : "#";
  }

  function renderGlossary(entries, input, count, navigation, results) {
    const query = sanitizeQuery(input.value);
    const needle = normalizeQuery(query);
    const matches = needle
      ? entries.filter(({ term, acronym, category, definition }) =>
          normalizeQuery(`${term} ${acronym} ${category} ${definition}`).includes(needle))
      : entries;

    count.textContent = matches.length === entries.length
      ? `${entries.length} glossary terms`
      : `${matches.length} of ${entries.length} terms`;

    const groups = new Map();
    for (const entry of matches) {
      const letter = letterFor(entry.term);
      if (!groups.has(letter)) groups.set(letter, []);
      groups.get(letter).push(entry);
    }

    const navFragment = document.createDocumentFragment();
    for (const letter of [...alphabet, "#"]) {
      if (letter === "#" && !groups.has("#")) continue;
      if (groups.has(letter)) {
        const anchor = element("a", "glossary-letter-link", letter);
        anchor.href = `#glossary-letter-${letter === "#" ? "other" : letter}`;
        anchor.setAttribute("aria-label", `Jump to ${letter === "#" ? "other terms" : letter}`);
        navFragment.append(anchor);
      } else {
        const disabled = element("span", "glossary-letter-link", letter);
        disabled.setAttribute("aria-disabled", "true");
        navFragment.append(disabled);
      }
    }
    navigation.replaceChildren(navFragment);

    const content = document.createDocumentFragment();
    if (!matches.length) {
      const empty = element("div", "glossary-no-results");
      empty.setAttribute("role", "status");
      empty.append(element("h2", "", "No matching terms found."));
      empty.append(element("p", "", "Try another term, acronym, category, or keyword."));
      content.append(empty);
    } else {
      for (const letter of [...alphabet, "#"]) {
        const items = groups.get(letter);
        if (!items) continue;

        const section = element("section", "glossary-section");
        section.id = `glossary-letter-${letter === "#" ? "other" : letter}`;
        section.setAttribute("aria-labelledby", `glossary-heading-${letter === "#" ? "other" : letter}`);
        const heading = element("h2", "glossary-letter-heading", letter === "#" ? "Other" : letter);
        heading.id = `glossary-heading-${letter === "#" ? "other" : letter}`;
        section.append(heading);

        for (const entry of items) {
          const article = element("article", "glossary-entry");
          const header = element("div", "glossary-entry-header");

          const titleGroup = element("div", "glossary-title-group");
          const term = element("h3", "glossary-term");
          term.append(highlightText(entry.term, query));
          titleGroup.append(term);

          if (entry.acronym) {
            const acronym = element("span", "glossary-acronym");
            acronym.append(highlightText(entry.acronym, query));
            titleGroup.append(acronym);
          }
          header.append(titleGroup);

          if (entry.category) {
            const category = element("span", "glossary-category");
            category.append(highlightText(entry.category, query));
            header.append(category);
          }

          article.append(header);
          const definition = element("p", "glossary-definition");
          definition.append(highlightText(entry.definition, query));
          article.append(definition);
          section.append(article);
        }
        content.append(section);
      }
    }
    results.replaceChildren(content);
  }

  async function initGlossary() {
    const root = document.getElementById("technical-glossary");
    if (!root) return;

    const searchInput = root.querySelector("#glossary-filter");
    const count = root.querySelector("#glossaryResultCount");
    const navigation = root.querySelector("#glossaryLetterNav");
    const results = root.querySelector("#glossaryEntries");

    try {
      const response = await fetch(dataUrl);
      if (!response.ok) throw new Error(`Term data returned HTTP ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Glossary term data must be a JSON array");

      const entries = data
        .filter((item) => item && typeof item.term === "string" &&
          item.term.trim() && typeof item.definition === "string")
        .map(({ term, acronym, category, definition }) => ({
          term: term.trim(),
          acronym: String(acronym ?? "").trim(),
          category: String(category ?? "").trim(),
          definition: definition.trim()
        }))
        .sort((a, b) => a.term.localeCompare(b.term));

      function render() {
        renderGlossary(entries, searchInput, count, navigation, results);
      }
      searchInput.addEventListener("input", render);
      render();
    } catch (error) {
      count.textContent = "Unable to load glossary terms";
      const message = element("p", "glossary-no-results",
        "Could not load glossary_terms.json. Check the JSON file path and syntax.");
      results.replaceChildren(message);
      console.error("Glossary data error:", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGlossary, { once: true });
  } else {
    initGlossary();
  }
})();
