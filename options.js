document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('settingsForm');
  const generalSettingsForm = document.getElementById('generalSettingsForm');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const warehouseIdInput = document.getElementById('warehouseId');
  const togglePasswordBtn = document.getElementById('togglePassword');
  const messageDiv = document.getElementById('message');
  const usersContainer = document.getElementById('usersContainer');
  const editingUserIdInput = document.getElementById('editingUserId');
  const formTitle = document.getElementById('formTitle');
  const submitBtn = document.getElementById('submitBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const setAsDefaultCheckbox = document.getElementById('setAsDefault');

  // Load general settings
  chrome.storage.local.get(['warehouseId'], (result) => {
    if (result.warehouseId) {
      warehouseIdInput.value = result.warehouseId;
    } else {
      // Default value
      warehouseIdInput.value = '32';
    }
  });

  // Handle general settings form submission
  generalSettingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const warehouseId = warehouseIdInput.value.trim();
    
    if (!warehouseId || !/^\d+$/.test(warehouseId)) {
      showMessage('لطفا یک عدد معتبر برای Warehouse ID وارد کنید', 'error');
      return;
    }
    
    chrome.storage.local.set({ warehouseId: warehouseId }, () => {
      if (chrome.runtime.lastError) {
        showMessage('خطا در ذخیره تنظیمات: ' + chrome.runtime.lastError.message, 'error');
      } else {
        showMessage('✅ تنظیمات عمومی با موفقیت ذخیره شد!', 'success');
      }
    });
  });

  // Load and display users
  function loadUsers() {
    chrome.storage.local.get(['users', 'defaultUserId'], (result) => {
      const users = result.users || [];
      const defaultUserId = result.defaultUserId;
      
      if (users.length === 0) {
        usersContainer.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">هیچ کاربری ذخیره نشده است</p>';
        return;
      }
      
      usersContainer.innerHTML = users.map(user => {
        const isDefault = user.id === defaultUserId;
        return `
          <div class="user-item ${isDefault ? 'default' : ''}" data-user-id="${user.id}">
            <div class="user-info">
              <div class="user-name">
                ${user.username}
                ${isDefault ? '<span class="default-badge">پیش‌فرض</span>' : ''}
              </div>
            </div>
            <div class="user-actions">
              <button class="btn-edit" data-action="edit" data-user-id="${user.id}">✏️ ویرایش</button>
              ${!isDefault ? `<button class="btn-secondary" data-action="set-default" data-user-id="${user.id}">⭐ پیش‌فرض</button>` : ''}
              <button class="btn-danger" data-action="delete" data-user-id="${user.id}">🗑️ حذف</button>
            </div>
          </div>
        `;
      }).join('');
    });
  }

  // Edit user
  function editUser(userId) {
    chrome.storage.local.get(['users'], (result) => {
      const users = result.users || [];
      const user = users.find(u => u.id === userId);
      
      if (user) {
        editingUserIdInput.value = userId;
        usernameInput.value = user.username;
        passwordInput.value = user.password;
        setAsDefaultCheckbox.checked = false;
        formTitle.textContent = '✏️ ویرایش کاربر';
        submitBtn.textContent = '💾 ذخیره تغییرات';
        cancelBtn.classList.remove('hidden');
        
        // Scroll to form
        document.getElementById('addUserSection').scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // Set default user
  function setDefaultUser(userId) {
    chrome.storage.local.set({ defaultUserId: userId }, () => {
      if (chrome.runtime.lastError) {
        showMessage('خطا در تنظیم کاربر پیش‌فرض', 'error');
      } else {
        showMessage('✅ کاربر پیش‌فرض با موفقیت تغییر کرد', 'success');
        loadUsers();
      }
    });
  }

  // Delete user
  function deleteUser(userId) {
    if (!confirm('آیا از حذف این کاربر اطمینان دارید؟')) {
      return;
    }
    
    chrome.storage.local.get(['users', 'defaultUserId'], (result) => {
      const users = result.users || [];
      const defaultUserId = result.defaultUserId;
      
      // Remove user
      const updatedUsers = users.filter(u => u.id !== userId);
      
      // If deleted user was default, set first user as default or clear default
      let newDefaultUserId = defaultUserId;
      if (defaultUserId === userId) {
        newDefaultUserId = updatedUsers.length > 0 ? updatedUsers[0].id : null;
      }
      
      chrome.storage.local.set({
        users: updatedUsers,
        defaultUserId: newDefaultUserId
      }, () => {
        if (chrome.runtime.lastError) {
          showMessage('خطا در حذف کاربر', 'error');
        } else {
          showMessage('✅ کاربر با موفقیت حذف شد', 'success');
          loadUsers();
          
          // Clear form if editing deleted user
          if (editingUserIdInput.value === userId) {
            resetForm();
          }
        }
      });
    });
  }

  // Event delegation for user action buttons (set up before loadUsers)
  usersContainer.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-action]');
    if (!button) return;
    
    const action = button.getAttribute('data-action');
    const userId = button.getAttribute('data-user-id');
    
    if (!userId) return;
    
    switch (action) {
      case 'edit':
        editUser(userId);
        break;
      case 'set-default':
        setDefaultUser(userId);
        break;
      case 'delete':
        deleteUser(userId);
        break;
    }
  });

  // Reset form
  function resetForm() {
    editingUserIdInput.value = '';
    usernameInput.value = '';
    passwordInput.value = '';
    setAsDefaultCheckbox.checked = false;
    formTitle.textContent = '➕ افزودن کاربر جدید';
    submitBtn.textContent = '💾 ذخیره کاربر';
    cancelBtn.classList.add('hidden');
  }

  // Cancel button
  cancelBtn.addEventListener('click', () => {
    resetForm();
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
    const editingUserId = editingUserIdInput.value;
    const setAsDefault = setAsDefaultCheckbox.checked;
    
    if (!username || !password) {
      showMessage('لطفا نام کاربری و رمز عبور را وارد کنید', 'error');
      return;
    }
    
    chrome.storage.local.get(['users', 'defaultUserId'], (result) => {
      let users = result.users || [];
      let defaultUserId = result.defaultUserId;
      
      if (editingUserId) {
        // Edit existing user
        const userIndex = users.findIndex(u => u.id === editingUserId);
        if (userIndex !== -1) {
          users[userIndex].username = username;
          users[userIndex].password = password;
        }
      } else {
        // Add new user
        const newUser = {
          id: Date.now().toString(),
          username: username,
          password: password
        };
        users.push(newUser);
        
        // If no default user exists or setAsDefault is checked, set as default
        if (!defaultUserId || setAsDefault) {
          defaultUserId = newUser.id;
        }
      }
      
      // If setAsDefault is checked, update default user
      if (setAsDefault) {
        defaultUserId = editingUserId || users[users.length - 1].id;
      }
      
      chrome.storage.local.set({
        users: users,
        defaultUserId: defaultUserId
      }, () => {
        if (chrome.runtime.lastError) {
          showMessage('خطا در ذخیره اطلاعات: ' + chrome.runtime.lastError.message, 'error');
        } else {
          showMessage(editingUserId ? '✅ کاربر با موفقیت ویرایش شد!' : '✅ کاربر جدید با موفقیت اضافه شد!', 'success');
          loadUsers();
          resetForm();
        }
      });
    });
  });

  // Initial load
  loadUsers();
});
