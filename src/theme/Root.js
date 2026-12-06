import React, { useEffect } from 'react';
import { useLocation } from '@docusaurus/router';

export default function Root({ children }) {
  const location = useLocation();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({
        path: location.pathname + location.search,
      });
    }
  }, [location.pathname, location.search]);

  return <>{children}</>;
}
