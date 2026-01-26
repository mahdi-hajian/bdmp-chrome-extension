const LOGIN_URL = 'https://analytics.abriment.com/star/bdmp/production/account/login';
const APP_URL = 'https://analytics.abriment.com/star/bdmp/production/bdmp/explore';

// Listen for web request responses to detect 401 errors
chrome.webRequest.onHeadersReceived.addListener(
  async (details) => {
    // Check if response status is 401 (Unauthorized)
    if (details.statusCode === 401) {
      const url = new URL(details.url);
      
      // Only handle requests to the analytics domain
      if (url.hostname === 'analytics.abriment.com') {
        // Don't redirect if we're already on the login page
        if (!url.pathname.includes('/account/login')) {
          // Get the current tab
          try {
            const tabs = await chrome.tabs.query({ url: details.url });
            if (tabs.length > 0) {
              const currentTab = tabs[0];
              
              // Redirect to login page
              chrome.tabs.update(currentTab.id, {
                url: LOGIN_URL
              });
            } else {
              // Try to get active tab as fallback
              const activeTabs = await chrome.tabs.query({ active: true, currentWindow: true });
              if (activeTabs.length > 0 && activeTabs[0].url && activeTabs[0].url.includes('analytics.abriment.com')) {
                chrome.tabs.update(activeTabs[0].id, {
                  url: LOGIN_URL
                });
              }
            }
          } catch (error) {
            console.error('Error redirecting to login:', error);
          }
        }
      }
    }
  },
  {
    urls: ['https://analytics.abriment.com/*']
  },
  ['responseHeaders']
);

// Listen for navigation to login page to trigger auto-login
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    const url = new URL(tab.url);
    if (url.pathname.includes('/account/login')) {
      // Inject content script to auto-fill and submit login form
      chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: ['content.js']
      }).catch(err => {
        console.log('Script injection error:', err);
      });
    }
  }
});

// Show welcome message on first install
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Open options page on first install
    chrome.runtime.openOptionsPage();
  }
});

