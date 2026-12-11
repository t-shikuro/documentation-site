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

  return <>{children}</>;
}
