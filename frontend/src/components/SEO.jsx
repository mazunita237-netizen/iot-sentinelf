import { useEffect } from 'react';

const SEO = ({ title, description, keywords }) => {
  useEffect(() => {
    // 1. Update Document Title
    const baseTitle = 'IoT-Sentinel | SCADA IoT Dashboard';
    document.title = title ? `${title} | IoT-Sentinel` : baseTitle;

    // Helper function to update or create a meta tag
    const updateMetaTag = (name, content, isProperty = false) => {
      if (!content) return;
      const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        if (isProperty) {
          element.setAttribute('property', name);
        } else {
          element.setAttribute('name', name);
        }
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // 2. Update Standard Meta Tags
    updateMetaTag('description', description || 'Secure, real-time industrial IoT monitoring and SCADA control panel for grid power transformer arrays.');
    if (keywords) {
      updateMetaTag('keywords', keywords);
    } else {
      updateMetaTag('keywords', 'SCADA, IoT-Sentinel, industrial monitoring, transformer telemetry, grid resilience, predictive maintenance, HiveMQ');
    }

    // 3. Update OpenGraph (OG) Meta Tags for Social Previews
    updateMetaTag('og:title', title ? `${title} | IoT-Sentinel` : baseTitle, true);
    updateMetaTag('og:description', description || 'Real-time grid health telemetry, anomaly logging, and AI predictive maintenance diagnostics.', true);
    updateMetaTag('og:type', 'website', true);
    updateMetaTag('og:image', '/og-image.png', true);

    // 4. Update Twitter Card Tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', title ? `${title} | IoT-Sentinel` : baseTitle);
    updateMetaTag('twitter:description', description || 'Real-time grid health telemetry, anomaly logging, and AI predictive maintenance diagnostics.');

  }, [title, description, keywords]);

  return null;
};

export default SEO;
