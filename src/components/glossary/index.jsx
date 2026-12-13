import React, { useState, useMemo, useEffect } from 'react';
import glossaryData from '@site/src/data/glossary_terms.json';
import styles from './glossary.module.css';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function toTermId(term) {
  return `term-${term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}

export default function Glossary() {
  const [query, setQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [highlightedId, setHighlightedId] = useState(null);

  const terms = glossaryData;
  const hasActiveFilters = Boolean(query.trim() || selectedLetter || selectedCategory);

  const resetFilters = () => {
    setQuery('');
    setSelectedLetter(null);
    setSelectedCategory(null);
  };

  // Handle direct deep-link hashes (#term-rag, #term-acl) on load or hashchange
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const focusHashTarget = () => {
      const rawHash = window.location.hash.replace(/^#/, '');
      if (!rawHash) return;

      // Support both #term-rag and legacy #rag links
      const targetId = rawHash.startsWith('term-') ? rawHash : `term-${rawHash}`;
      const match = terms.find((item) => toTermId(item.term) === targetId);
      if (!match) return;

      setQuery('');
      setSelectedLetter(null);
      setSelectedCategory(null);
      setHighlightedId(targetId);

      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });

      window.setTimeout(() => {
        setHighlightedId((prev) => (prev === targetId ? null : prev));
      }, 2200);
    };

    focusHashTarget();
    window.addEventListener('hashchange', focusHashTarget);
    return () => window.removeEventListener('hashchange', focusHashTarget);
  }, [terms]);

  // Dynamically collect all unique categories from the JSON file
  const categories = useMemo(() => {
    return Array.from(
      new Set(terms.map((item) => item.category).filter(Boolean))
    ).sort();
  }, [terms]);

  // Filter and rank terms (exact acronym & title prefix matches appear first)
  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matches = terms.filter((item) => {
      const matchesCategory =
        !selectedCategory || item.category === selectedCategory;

      const matchesLetter =
        !selectedLetter || item.term.toUpperCase().startsWith(selectedLetter);

      const matchesQuery =
        !q ||
        item.term.toLowerCase().includes(q) ||
        (item.acronym && item.acronym.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q)) ||
        item.definition.toLowerCase().includes(q);

      return matchesCategory && matchesLetter && matchesQuery;
    });

    if (!q) {
      return matches.sort((a, b) => a.term.localeCompare(b.term));
    }

    const scoreTerm = (item) => {
      const termLower = item.term.toLowerCase();
      const acronymLower = (item.acronym || '').toLowerCase();
      if (acronymLower === q) return 0;
      if (termLower === q) return 1;
      if (acronymLower.startsWith(q)) return 2;
      if (termLower.startsWith(q)) return 3;
      if (termLower.includes(q)) return 4;
      return 5;
    };

    return matches.sort((a, b) => {
      const diff = scoreTerm(a) - scoreTerm(b);
      return diff !== 0 ? diff : a.term.localeCompare(b.term);
    });
  }, [terms, query, selectedLetter, selectedCategory]);

  // Track which letters have terms within the active category
  const availableLetters = useMemo(() => {
    const scopedTerms = selectedCategory
      ? terms.filter((item) => item.category === selectedCategory)
      : terms;
    return new Set(scopedTerms.map((item) => item.term.charAt(0).toUpperCase()));
  }, [terms, selectedCategory]);

  const handleCopyLink = async (termId) => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}${window.location.pathname}#${termId}`;
    window.history.replaceState(null, '', `#${termId}`);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(termId);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === termId ? null : prev));
      }, 1800);
    } catch {
      // Fallback if clipboard permissions are blocked
    }
  };

  return (
    <div className={styles.glossaryContainer} id="technical-glossary">
      <header className={styles.glossaryPageHero}>
        <p>
          Find terms, acronyms, and definitions. Search by keyword, category, or
          browse alphabetically.
        </p>
      </header>

      <div className={styles.glossaryFilterWrapper} role="search">
        <label htmlFor="glossary-filter">Filter glossary terms</label>
        <input
          id="glossary-filter"
          className={styles.glossaryFilterInput}
          type="search"
          placeholder="Search by term, acronym, category, or definition..."
          autoComplete="off"
          aria-controls="glossaryEntries"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value) setSelectedLetter(null);
          }}
        />
        <div className={styles.resultMetaRow}>
          <div
            id="glossaryResultCount"
            className={styles.glossaryResultCount}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            Showing {filteredTerms.length} of {terms.length} terms
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              className={styles.clearFiltersBtn}
              onClick={resetFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Alphabet Filter Bar */}
      <nav
        id="glossaryLetterNav"
        className={styles.glossaryLetterNav}
        aria-label="Glossary alphabet navigation"
      >
        <button
          type="button"
          className={!selectedLetter ? styles.activeLetter : ''}
          onClick={() => setSelectedLetter(null)}
        >
          All
        </button>
        {ALPHABET.map((letter) => {
          const hasTerms = availableLetters.has(letter);
          return (
            <button
              key={letter}
              type="button"
              disabled={!hasTerms}
              className={selectedLetter === letter ? styles.activeLetter : ''}
              onClick={() =>
                setSelectedLetter(selectedLetter === letter ? null : letter)
              }
            >
              {letter}
            </button>
          );
        })}
      </nav>

      {/* Category Filter Pills */}
      {categories.length > 0 && (
        <nav
          className={styles.categoryFilterNav}
          aria-label="Filter glossary by category"
        >
          <button
            type="button"
            className={`${styles.categoryFilterBtn} ${
              !selectedCategory ? styles.activeCategory : ''
            }`}
            onClick={() => {
              setSelectedCategory(null);
              setSelectedLetter(null);
            }}
          >
            All Categories
          </button>
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                className={`${styles.categoryFilterBtn} ${
                  isActive ? styles.activeCategory : ''
                }`}
                onClick={() => {
                  setSelectedCategory(isActive ? null : category);
                  setSelectedLetter(null);
                }}
              >
                {category}
              </button>
            );
          })}
        </nav>
      )}

      <div id="glossaryEntries" className={styles.glossaryEntries}>
        {filteredTerms.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No glossary terms match your active filters.</p>
            <button
              type="button"
              className={styles.clearFiltersBtn}
              onClick={resetFilters}
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <dl className={styles.termList}>
            {filteredTerms.map((item) => {
              const termId = toTermId(item.term);
              const isCopied = copiedId === termId;
              const isHighlighted = highlightedId === termId;

              return (
                <div
                  key={item.term}
                  id={termId}
                  className={`${styles.termCard} ${
                    isHighlighted ? styles.termCardHighlighted : ''
                  }`}
                >
                  <dt className={styles.termTitle}>
                    <span className={styles.termHeadingGroup}>
                      <span>
                        {item.term}
                        {item.acronym && (
                          <span className={styles.termAcronym}>
                            {' '}
                            ({item.acronym})
                          </span>
                        )}
                      </span>
                                            <button
                        type="button"
                        className={styles.copyLinkBtn}
                        onClick={() => handleCopyLink(termId)}
                        aria-label={`Copy direct link to ${item.term}`}
                        title={`Copy link to ${item.term}`}
                      >
                        {isCopied ? 'Copied!' : '#'}
                      </button>
                    </span>

                    {item.category && (
                      <span className={styles.categoryPill}>{item.category}</span>
                    )}
                  </dt>
                  <dd className={styles.termDefinition}>{item.definition}</dd>
                </div>
              );
            })}
          </dl>
        )}
      </div>

      <noscript>
        <p>Enable JavaScript to search and browse glossary terms.</p>
      </noscript>
    </div>
  );
}
