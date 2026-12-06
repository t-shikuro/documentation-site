import React, { useEffect } from 'react';
import { useLocation } from '@docusaurus/router';

export default function Root({ children }) {
  const location = useLocation();

  // Track initial load and client-side Docusaurus route transitions
  useEffect(() => {
    const path = location.pathname + location.search;

    const sendCount = () => {
      if (typeof window !== 'undefined' && window.goatcounter?.count) {
        window.goatcounter.count({ path });
        return true;
      }
      return false;
    };

    if (!sendCount()) {
      const timer = setInterval(() => {
        if (sendCount()) clearInterval(timer);
      }, 200);
      return () => clearInterval(timer);
    }
  }, [location.pathname, location.search]);

  // Track clicks on any PDF link (e.g., Resume -> resume.pdf)
  useEffect(() => {
    const handleDocumentClick = (e) => {
      const anchor = e.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href') || '';
      if (href.toLowerCase().includes('.pdf') && window.goatcounter?.count) {
        window.goatcounter.count({
          path: 'events/resume-pdf-download',
          title: 'Resume PDF Download',
          event: true,
        });
      }
    };

    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, []);

  return <>{children}</>;
}
