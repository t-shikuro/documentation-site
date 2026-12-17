/**
 * Root.js (Global SPA Wrapper)
 * Tracks client-side route transitions, search bar usage, resume PDF downloads,
 * API Playground launches, and outbound link clicks via privacy-first GoatCounter telemetry.
 */
import React, { useEffect } from 'react';
import { useLocation } from '@docusaurus/router';

function isTrackingBlocked() {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return true;
  try {
    if (window.localStorage?.getItem('skipgc') === 't') return true;
  } catch {
    // Ignore storage access errors in strict privacy modes
  }
  return false;
}

export default function Root({ children }) {
  const location = useLocation();

  // Track initial load and client-side Docusaurus route transitions
  useEffect(() => {
    if (isTrackingBlocked()) return;

    const path = location.pathname + location.search;

    const sendCount = () => {
      if (window.goatcounter?.count) {
        window.goatcounter.count({ path });
        return true;
      }
      return false;
    };

    if (!sendCount()) {
      let attempts = 0;
      const timer = setInterval(() => {
        attempts += 1;
        if (sendCount() || attempts >= 15) {
          clearInterval(timer);
        }
      }, 200);
      return () => clearInterval(timer);
    }
  }, [location.pathname, location.search]);

  // Track PDF downloads, OpenAPI spec downloads, API Playground opens, and outbound links
  useEffect(() => {
    if (isTrackingBlocked()) return;

    const handleDocumentClick = (e) => {
      const anchor = e.target.closest('a');
      if (!anchor || !window.goatcounter?.count) return;

      const href = anchor.getAttribute('href') || '';
      const lowerHref = href.toLowerCase();

      // 1. Resume / PDF downloads
      if (lowerHref.includes('.pdf')) {
        window.goatcounter.count({
          path: 'events/resume-pdf-download',
          title: 'Resume PDF Download',
          event: true,
        });
        return;
      }

      // 2. OpenAPI YAML spec downloads
      if (lowerHref.includes('shincore-openapi.yaml')) {
        window.goatcounter.count({
          path: 'events/openapi-spec-download',
          title: 'OpenAPI Spec Download',
          event: true,
        });
        return;
      }

      // 3. Interactive API Playground clicks
      if (lowerHref.includes('/api-explorer')) {
        window.goatcounter.count({
          path: 'events/open-api-playground',
          title: 'Open API Playground',
          event: true,
        });
        return;
      }

      // 4. Outbound external links (GitHub, LinkedIn, Postman, external references)
      if (href.startsWith('http://') || href.startsWith('https://')) {
        try {
          const url = new URL(href);
          if (url.hostname !== window.location.hostname) {
            const cleanPath = url.pathname.replace(/\/$/, '');
            window.goatcounter.count({
              path: `events/outbound/${url.hostname}${cleanPath}`,
              title: `Outbound: ${url.hostname}${cleanPath}`,
              event: true,
            });
          }
        } catch {
          // Ignore malformed URLs
        }
      }
    };

    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, []);

  // Track debounced search bar queries (ignores short/partial keystrokes)
  useEffect(() => {
    if (isTrackingBlocked()) return;

    let debounceTimer;
    let lastLoggedQuery = '';

    const handleSearchInput = (e) => {
      const input = e.target;
      if (
        !(input instanceof HTMLInputElement) ||
        (!input.classList.contains('navbar__search-input') &&
          input.getAttribute('type') !== 'search')
      ) {
        return;
      }

      clearTimeout(debounceTimer);
      const query = input.value.trim().toLowerCase();
      if (query.length < 3 || query === lastLoggedQuery) return;

      debounceTimer = setTimeout(() => {
        if (window.goatcounter?.count) {
          lastLoggedQuery = query;
          window.goatcounter.count({
            path: `events/search/${encodeURIComponent(query)}`,
            title: `Search: ${query}`,
            event: true,
          });
        }
      }, 1000);
    };

    document.addEventListener('input', handleSearchInput, true);
    return () => {
      clearTimeout(debounceTimer);
      document.removeEventListener('input', handleSearchInput, true);
    };
  }, []);

  return <>{children}</>;
}
