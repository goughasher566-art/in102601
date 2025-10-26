/*
 * Link Configuration Manager
 * Manages external redirect links
 * Google Analytics conversion tracking support
 */

// ============================================
// Configuration for Redirect Links
// ============================================
const CONFIG_REDIRECT = {
  primaryLink: 'https://sdun.io/Uqn4HJ',
  fallbackLink: 'https://sdun.io/Uqn4HJ',
  
  // Google Ads conversion settings
  adsConfig: {
    conversionIdentifier: 'AW-XXXXXXXXXX',
    labelForConversion: 'xxxxxxxxxxxxxxxx',
    valueAmount: 1.00,
    currency: 'USD'
  },
  
  // Page specific settings
  pageSettings: {
    't1': {
      elementSelectors: ['#modal-cta', '#floating-btn'],
      trackingEvent: 'stock_analysis_click',
      eventValue: 1
    },
    't2': {
      elementSelectors: ['a.fullscreen-img'],
      trackingEvent: 'learning_material_click',
      eventValue: 1
    }
  }
};

// ============================================
// Google Ads Conversion Tracking
// ============================================
function sendConversionEvent(evtName, val = 1, curr = 'USD') {
  try {
    const adsSetup = CONFIG_REDIRECT.adsConfig;
    
    // Method 1: gtag (recommended)
    if (typeof gtag !== 'undefined') {
      gtag('event', 'conversion', {
        'send_to': `${adsSetup.conversionIdentifier}/${adsSetup.labelForConversion}`,
        'value': adsSetup.valueAmount,
        'currency': adsSetup.currency,
        'transaction_id': Date.now().toString()
      });
      
      console.log(`✅ Conversion sent via gtag: ${adsSetup.conversionIdentifier}/${adsSetup.labelForConversion}, Value: ${adsSetup.valueAmount} ${adsSetup.currency}`);
    }
    
    // Method 2: Dynamic script loading
    else {
      const scriptTag = document.createElement('script');
      scriptTag.src = `https://www.googletagmanager.com/gtag/js?id=${adsSetup.conversionIdentifier}`;
      scriptTag.async = true;
      document.head.appendChild(scriptTag);
      
      scriptTag.onload = function() {
        if (typeof gtag !== 'undefined') {
          gtag('event', 'conversion', {
            'send_to': `${adsSetup.conversionIdentifier}/${adsSetup.labelForConversion}`,
            'value': adsSetup.valueAmount,
            'currency': adsSetup.currency,
            'transaction_id': Date.now().toString()
          });
          
          console.log(`✅ Conversion sent via dynamic load: ${adsSetup.conversionIdentifier}/${adsSetup.labelForConversion}`);
        }
      };
    }
    
    // Method 3: Pixel tracking (fallback)
    setTimeout(() => {
      if (typeof gtag === 'undefined') {
        const pixelImg = document.createElement('img');
        pixelImg.height = 1;
        pixelImg.width = 1;
        pixelImg.style.display = 'none';
        pixelImg.src = `https://www.googleadservices.com/pagead/conversion/${adsSetup.conversionIdentifier}/?label=${adsSetup.labelForConversion}&guid=ON&script=0&value=${adsSetup.valueAmount}`;
        document.body.appendChild(pixelImg);
        
        console.log(`✅ Pixel tracking sent: ${adsSetup.conversionIdentifier}/${adsSetup.labelForConversion}`);
      }
    }, 500);
    
  } catch (err) {
    console.error('❌ Conversion tracking error:', err);
  }
}

// ============================================
// Redirect Handler
// ============================================
function performRedirect(evtName, pageId = 'default') {
  try {
    const pageCfg = CONFIG_REDIRECT.pageSettings[pageId] || CONFIG_REDIRECT.pageSettings['t1'];
    
    sendConversionEvent(evtName || pageCfg.trackingEvent, pageCfg.eventValue);
    
    setTimeout(() => {
      try {
        window.location.href = CONFIG_REDIRECT.primaryLink;
        console.log(`🚀 Redirecting to: ${CONFIG_REDIRECT.primaryLink}`);
      } catch (err) {
        console.warn('⚠️ Primary link failed, trying fallback');
        window.location.href = CONFIG_REDIRECT.fallbackLink;
      }
    }, 100);
    
  } catch (err) {
    console.error('❌ Redirect failed:', err);
    window.location.href = CONFIG_REDIRECT.primaryLink;
  }
}

// ============================================
// Initialize Page Handlers
// ============================================
function setupPageHandlers() {
  const urlPath = window.location.pathname;
  const pageId = urlPath.includes('t2') ? 't2' : 't1';
  const pageCfg = CONFIG_REDIRECT.pageSettings[pageId];
  
  console.log(`🎯 Setting up handlers - Page: ${pageId}`);
  
  pageCfg.elementSelectors.forEach(sel => {
    const elems = document.querySelectorAll(sel);
    elems.forEach(elem => {
      if (elem) {
        elem.addEventListener('click', function(evt) {
          evt.preventDefault();
          console.log(`🖱️ Click detected: ${sel}`);
          performRedirect(pageCfg.trackingEvent, pageId);
        });
        console.log(`✅ Handler bound: ${sel}`);
      } else {
        console.warn(`⚠️ Element not found: ${sel}`);
      }
    });
  });
}

// ============================================
// Page Load Initialization
// ============================================
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupPageHandlers);
} else {
  setupPageHandlers();
}

// ============================================
// Export for External Use
// ============================================
window.CONFIG_REDIRECT = CONFIG_REDIRECT;
window.performRedirect = performRedirect;
window.sendConversionEvent = sendConversionEvent;

// ============================================
// Usage Info
// ============================================
console.log(`
🎯 Conversion Tracking System Loaded

📝 Instructions:
1. Update CONFIG_REDIRECT.primaryLink to change redirect
2. System auto-sends Google Ads conversion events
3. Supports t1 and t2 page configurations

🔧 Current Settings:
- Primary Link: ${CONFIG_REDIRECT.primaryLink}
- Page Type: ${window.location.pathname.includes('t2') ? 't2' : 't1'}
- Event: ${CONFIG_REDIRECT.pageSettings[window.location.pathname.includes('t2') ? 't2' : 't1'].trackingEvent}
- Conversion ID: ${CONFIG_REDIRECT.adsConfig.conversionIdentifier}
- Label: ${CONFIG_REDIRECT.adsConfig.labelForConversion}

⚠️ Remember to set your real Google Ads conversion ID and label!
`);

