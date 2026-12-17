/**
 * DocCards.js
 * Renders a responsive grid of category/guide navigation cards with inline SVG icons,
 * domain tags, and estimated reading times pulled from @site/src/data/readTimes.json.
 */
import React from 'react';
import Link from '@docusaurus/Link';
import styles from './DocCards.module.css';
import readTimes from '@site/src/data/readTimes.json';

const ICONS = {
  api: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  ),
  security: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  workflow: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <path d="M10 6.5h4M17.5 10v4" />
    </svg>
  ),
  guide: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  ai: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <line x1="9" y1="1" x2="9" y2="4" />
      <line x1="15" y1="1" x2="15" y2="4" />
      <line x1="9" y1="20" x2="9" y2="23" />
      <line x1="15" y1="20" x2="15" y2="23" />
      <line x1="20" y1="9" x2="23" y2="9" />
      <line x1="20" y1="14" x2="23" y2="14" />
      <line x1="1" y1="9" x2="4" y2="9" />
      <line x1="1" y1="14" x2="4" y2="14" />
    </svg>
  ),
  terminal: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  ),
};

export default function DocCards({ items = [] }) {
  return (
    <div className={styles.grid}>
      {items.map((item) => {
        const badgeText = readTimes[item.to] || item.meta;

        return (
          <Link key={item.to} to={item.to} className={styles.card}>
            <div className={styles.header}>
              <span className={styles.iconBox}>
                {ICONS[item.icon] || ICONS.guide}
              </span>
              <div className={styles.badges}>
                {item.tag && <span className={styles.tag}>{item.tag}</span>}
                {badgeText && <span className={styles.meta}>{badgeText}</span>}
              </div>
            </div>

            <h3 className={styles.title}>
              {item.title}
              <span className={styles.arrow} aria-hidden="true">→</span>
            </h3>

            <p className={styles.description}>{item.description}</p>
          </Link>
        );
      })}
    </div>
  );
}
