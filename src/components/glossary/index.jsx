import React, { useState, useMemo } from 'react';
import glossaryData from '@site/src/data/glossary_terms.json';
import styles from './glossary.module.css';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function Glossary() {
  const [query, setQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const terms = glossaryData;

  // Dynamically collect all unique categories from the JSON file
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(terms.map((item) => item.category).filter(Boolean))
    ).sort();
    return unique;
  }, [terms]);

  // Filter terms by search query, active category, and active letter
  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();

    return terms
      .filter((item) => {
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
      })
      .sort((a, b) => a.term.localeCompare(b.term));
  }, [terms, query, selectedLetter, selectedCategory]);

  // Track which letters have terms within the active category
  const availableLetters = useMemo(() => {
    const scopedTerms = selectedCategory
      ? terms.filter((item) => item.category === selectedCategory)
      : terms;
    return new Set(scopedTerms.map((item) => item.term.charAt(0).toUpperCase()));
  }, [terms, selectedCategory]);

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
        <div
          id="glossaryResultCount"
          className={styles.glossaryResultCount}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          Showing {filteredTerms.length} of {terms.length} terms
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
          <p>No glossary terms match your filter.</p>
        ) : (
          <dl className={styles.termList}>
            {filteredTerms.map((item) => {
              const slug = item.term.toLowerCase().replace(/[^a-z0-9]+/g, '-');
              return (
                <div key={item.term} id={slug} className={styles.termCard}>
                  <dt className={styles.termTitle}>
                    <span>
                      {item.term}
                      {item.acronym && (
                        <span className={styles.termAcronym}>
                          {' '}
                          ({item.acronym})
                        </span>
                      )}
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
