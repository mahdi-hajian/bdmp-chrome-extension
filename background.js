const LOGIN_URL = 'https://analytics.abriment.com/star/bdmp/production/account/login';

// Build APP URL with warehouseId from storage
function getAppUrl(callback) {
  chrome.storage.local.get(['warehouseId'], (result) => {
    const warehouseId = result.warehouseId || '32';
    const encodedWarehouseId = encodeURIComponent(`[${warehouseId}]`);
    const url = `https://analytics.abriment.com/star/bdmp/production/bdmp/explore?embedded=true&drive=true&warehouseid=${encodedWarehouseId}`;
    callback(url);
  });
}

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

// Migration: Convert old username/password to new users structure
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Open options page on first install
    chrome.runtime.openOptionsPage();
  }
  
  // Migrate old data structure to new multi-user structure
  chrome.storage.local.get(['username', 'password', 'users', 'warehouseId'], (result) => {
    // If old structure exists and new structure doesn't, migrate
    if ((result.username || result.password) && !result.users) {
      const users = [];
      
      if (result.username && result.password) {
        users.push({
          id: Date.now().toString(),
          username: result.username,
          password: result.password
        });
        
        chrome.storage.local.set({
          users: users,
          defaultUserId: users[0].id
        }, () => {
          // Remove old structure
          chrome.storage.local.remove(['username', 'password']);
        });
      }
    }
    
    // Set default warehouseId if not exists
    if (!result.warehouseId) {
      chrome.storage.local.set({ warehouseId: '32' });
    }
  });
});

