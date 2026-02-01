// Build APP URL with warehouseId from storage
function getAppUrl(callback) {
  chrome.storage.local.get(['warehouseId'], (result) => {
    const warehouseId = result.warehouseId || '32';
    const encodedWarehouseId = encodeURIComponent(`[${warehouseId}]`);
    const url = `https://analytics.abriment.com/star/bdmp/production/bdmp/explore?embedded=true&drive=true&warehouseid=${encodedWarehouseId}`;
    callback(url);
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const statusDiv = document.getElementById('status');
  const credentialsStatusDiv = document.getElementById('credentialsStatus');
  const openAppButton = document.getElementById('openApp');
  const openSettingsButton = document.getElementById('openSettings');
  const userSwitcher = document.getElementById('userSwitcher');
  const userSelect = document.getElementById('userSelect');

  // Load users and populate switcher
  function loadUsers() {
    chrome.storage.local.get(['users', 'defaultUserId'], (result) => {
      const users = result.users || [];
      const defaultUserId = result.defaultUserId;
      
      if (users.length === 0) {
        credentialsStatusDiv.textContent = '⚠️ لطفا ابتدا تنظیمات را تکمیل کنید';
        credentialsStatusDiv.className = 'credentials-status no-credentials';
        userSwitcher.style.display = 'none';
        return;
      }
      
      // Show user switcher
      userSwitcher.style.display = 'block';
      
      // Populate select
      userSelect.innerHTML = users.map(user => {
        const isDefault = user.id === defaultUserId;
        return `<option value="${user.id}" ${isDefault ? 'selected' : ''}>${user.username}${isDefault ? ' (پیش‌فرض)' : ''}</option>`;
      }).join('');
      
      // Show default user status
      const defaultUser = users.find(u => u.id === defaultUserId);
      if (defaultUser) {
        credentialsStatusDiv.textContent = `✓ کاربر پیش‌فرض: ${defaultUser.username}`;
        credentialsStatusDiv.className = 'credentials-status has-credentials';
      } else {
        credentialsStatusDiv.textContent = '⚠️ لطفا یک کاربر پیش‌فرض انتخاب کنید';
        credentialsStatusDiv.className = 'credentials-status no-credentials';
      }
    });
  }

  // Handle user switch
  userSelect.addEventListener('change', (e) => {
    const selectedUserId = e.target.value;
    if (selectedUserId) {
      chrome.storage.local.set({ defaultUserId: selectedUserId }, () => {
        if (chrome.runtime.lastError) {
          console.error('Error setting default user:', chrome.runtime.lastError);
        } else {
          loadUsers(); // Reload to update UI
        }
      });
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
    getAppUrl((url) => {
      chrome.tabs.create({ url: url });
      window.close();
    });
  });

  // Open settings button
  openSettingsButton.addEventListener('click', () => {
    // Directly open options page in a new tab
    const optionsUrl = chrome.runtime.getURL('options.html');
    chrome.tabs.create({ url: optionsUrl });
    window.close();
  });

  // Initial load
  loadUsers();
});

