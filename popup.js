const APP_URL = 'https://analytics.abriment.com/star/bdmp/production/bdmp/explore';

document.addEventListener('DOMContentLoaded', async () => {
  const statusDiv = document.getElementById('status');
  const credentialsStatusDiv = document.getElementById('credentialsStatus');
  const openAppButton = document.getElementById('openApp');
  const openSettingsButton = document.getElementById('openSettings');

  // Check credentials status
  chrome.storage.local.get(['username', 'password'], (result) => {
    if (result.username && result.password) {
      credentialsStatusDiv.textContent = `✓ اطلاعات ذخیره شده: ${result.username}`;
      credentialsStatusDiv.className = 'credentials-status has-credentials';
    } else {
      credentialsStatusDiv.textContent = '⚠️ لطفا ابتدا تنظیمات را تکمیل کنید';
      credentialsStatusDiv.className = 'credentials-status no-credentials';
    }
  });

  // Check if user is logged in by checking current tabs
  chrome.tabs.query({ url: 'https://analytics.abriment.com/*' }, (tabs) => {
    if (tabs.length > 0) {
      statusDiv.textContent = 'اکستنشن فعال است';
      statusDiv.className = 'status active';
    } else {
      statusDiv.textContent = 'اکستنشن آماده است';
      statusDiv.className = 'status active';
    }
  });

  // Open app button
  openAppButton.addEventListener('click', () => {
    chrome.tabs.create({ url: APP_URL });
    window.close();
  });

  // Open settings button
  openSettingsButton.addEventListener('click', () => {
    // Directly open options page in a new tab
    const optionsUrl = chrome.runtime.getURL('options.html');
    chrome.tabs.create({ url: optionsUrl });
    window.close();
  });
});

