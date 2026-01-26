document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('settingsForm');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const togglePasswordBtn = document.getElementById('togglePassword');
  const messageDiv = document.getElementById('message');

  // Load saved credentials
  chrome.storage.local.get(['username', 'password'], (result) => {
    if (result.username) {
      usernameInput.value = result.username;
    }
    if (result.password) {
      passwordInput.value = result.password;
    }
  });

  // Toggle password visibility
  togglePasswordBtn.addEventListener('click', () => {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    togglePasswordBtn.textContent = type === 'password' ? '👁️' : '🙈';
  });

  // Show message function
  function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    // Hide message after 3 seconds
    setTimeout(() => {
      messageDiv.style.display = 'none';
      messageDiv.className = 'message';
    }, 3000);
  }

  // Handle form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    
    if (!username || !password) {
      showMessage('لطفا نام کاربری و رمز عبور را وارد کنید', 'error');
      return;
    }
    
    // Save credentials to chrome storage
    chrome.storage.local.set({
      username: username,
      password: password
    }, () => {
      if (chrome.runtime.lastError) {
        showMessage('خطا در ذخیره اطلاعات: ' + chrome.runtime.lastError.message, 'error');
      } else {
        showMessage('✅ تنظیمات با موفقیت ذخیره شد!', 'success');
      }
    });
  });
});

