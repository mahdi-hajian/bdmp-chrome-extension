// Auto-fill and submit login form
(async function() {
  // Get credentials from storage (using new multi-user structure)
  const result = await chrome.storage.local.get(['users', 'defaultUserId']);
  const users = result.users || [];
  const defaultUserId = result.defaultUserId;
  
  // Find default user or use first user
  let defaultUser = null;
  if (defaultUserId) {
    defaultUser = users.find(u => u.id === defaultUserId);
  }
  if (!defaultUser && users.length > 0) {
    defaultUser = users[0];
  }
  
  if (!defaultUser || !defaultUser.username || !defaultUser.password) {
    console.log('No default user credentials found in storage');
    return;
  }
  
  const username = defaultUser.username;
  const password = defaultUser.password;

  // Wait for the form to be available
  function waitForElement(selector, timeout = 10000) {
    return new Promise((resolve, reject) => {
      const element = document.querySelector(selector);
      if (element) {
        resolve(element);
        return;
      }

      const observer = new MutationObserver((mutations, obs) => {
        const element = document.querySelector(selector);
        if (element) {
          obs.disconnect();
          resolve(element);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      setTimeout(() => {
        observer.disconnect();
        const element = document.querySelector(selector);
        if (element) {
          resolve(element);
        } else {
          reject(new Error(`Element ${selector} not found within ${timeout}ms`));
        }
      }, timeout);
    });
  }

  // Function to set value and trigger Angular change detection
  function setInputValue(input, value) {
    input.value = value;
    
    // Create and dispatch input event
    const inputEvent = new Event('input', { bubbles: true, cancelable: true });
    input.dispatchEvent(inputEvent);
    
    // Create and dispatch change event
    const changeEvent = new Event('change', { bubbles: true, cancelable: true });
    input.dispatchEvent(changeEvent);
    
    // Also try Angular-specific events
    const ngInputEvent = new Event('ngModelChange', { bubbles: true });
    input.dispatchEvent(ngInputEvent);
    
    // Set the value property directly (for Angular two-way binding)
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  try {
    // Wait for username input
    const usernameInput = await waitForElement('#User');
    const passwordInput = await waitForElement('#password-field');
    const loginButton = await waitForElement('#login');

    // Fill in the form with proper Angular event handling
    setInputValue(usernameInput, username);
    await new Promise(resolve => setTimeout(resolve, 300));
    
    setInputValue(passwordInput, password);
    await new Promise(resolve => setTimeout(resolve, 500));

    // Focus on inputs to ensure they're touched
    usernameInput.focus();
    passwordInput.focus();
    
    // Wait for Angular to process the changes
    await new Promise(resolve => setTimeout(resolve, 500));

    // Check if button is enabled and click it
    if (!loginButton.disabled) {
      loginButton.click();
      console.log('Login form submitted automatically');
    } else {
      console.log('Login button is disabled, waiting for form validation...');
      // Wait a bit more and try again
      setTimeout(() => {
        if (!loginButton.disabled) {
          loginButton.click();
          console.log('Login form submitted after waiting');
        } else {
          // Try clicking anyway (sometimes disabled attribute is not accurate)
          loginButton.click();
          console.log('Attempted to click login button even though it appears disabled');
        }
      }, 1500);
    }
  } catch (error) {
    console.error('Error in auto-login:', error);
  }
})();

