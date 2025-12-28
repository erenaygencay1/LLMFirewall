// LLM Guard - Content Script
// Monitors user input and masks sensitive data.

(async function() {
  console.log("LLM Guard: Content Script Starting...");

  // 1. Load Rules
  let rules = [];
  let disabledRules = [];
  
  async function loadRules() {
    try {
        if (!chrome.runtime?.id) {
             return;
        }
        const storageData = await chrome.storage.local.get(["rules", "disabledRules"]); // Load both
        rules = storageData.rules || [];
        disabledRules = storageData.disabledRules || [];
        console.log("LLM Guard: Rules loaded:", rules.length);
        console.log("LLM Guard: Disabled rules:", disabledRules);
    } catch (e) {
        if (e.message && e.message.includes("Extension context invalidated")) {
             console.warn("LLM Guard: Context invalidated during rule load.");
        } else {
             console.error("LLM Guard: Could not read rules", e);
        }
    }
  }

  // Initial load
  await loadRules();

  // Listen for rule updates (Dynamic Refresh)
  try {
      chrome.storage.onChanged.addListener((changes, namespace) => {
        if (!chrome.runtime?.id) return;
        if (namespace === 'local') {
            if (changes.rules) {
                console.log('LLM Guard: Rules updated dynamically.');
                rules = changes.rules.newValue || [];
            }
            if (changes.disabledRules) {
                console.log('LLM Guard: Disabled rules updated.');
                disabledRules = changes.disabledRules.newValue || [];
            }
        }
      });
      
      // Listen for manual reload messages from background script
      chrome.runtime.onMessage.addListener((message) => {
         if (message.type === 'RELOAD_RULES_LOCAL') {
             console.log('LLM Guard: Received reload command. Refreshing rules...');
             loadRules();
         }
      });
      
  } catch (e) {
      console.warn("LLM Guard: Failed to attach storage listener", e);
  }

  // 2. Determine Site and Find Input Selector
  const hostname = window.location.hostname;
  let currentSiteConfig = null;

  if (hostname.includes('chatgpt.com')) {
    currentSiteConfig = SITE_CONFIG.chatgpt;
  } else if (hostname.includes('gemini.google.com')) {
    currentSiteConfig = SITE_CONFIG.gemini;
  } else if (hostname.includes('claude.ai')) {
    currentSiteConfig = SITE_CONFIG.claude;
  }

  if (!currentSiteConfig) {
    console.log("LLM Guard: Unsupported site or missing configuration.");
    return;
  }

  console.log(`LLM Guard: Configuration active for ${hostname}.`);

  // --- Helper Functions for Polymorphism ---

  function getValue(element) {
      if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
          return element.value;
      } else if (element.isContentEditable) {
          return element.innerText;
      }
      return '';
  }

  function setValue(element, newValue) {
      if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
          element.value = newValue;
      } else if (element.isContentEditable) {
          element.innerText = newValue;
      }
      element.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // --- Cursor Management Helpers ---

  function getCursorPosition(element) {
      if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
          return element.selectionStart;
      } else if (element.isContentEditable) {
          const selection = window.getSelection();
          if (selection.rangeCount === 0) return 0;
          const range = selection.getRangeAt(0);
          const preCaretRange = range.cloneRange();
          preCaretRange.selectNodeContents(element);
          preCaretRange.setEnd(range.endContainer, range.endOffset);
          return preCaretRange.toString().length;
      }
      return 0;
  }

  function setCursorPosition(element, position) {
      if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
          element.setSelectionRange(position, position);
      } else if (element.isContentEditable) {
          // Focus element first
          element.focus();
          
          const selection = window.getSelection();
          const range = document.createRange();
          
          // Traverse text nodes to find the correct position
          // This is a simplified traversal for basic contenteditable divs
          let charCount = 0;
          let nodeStack = [element];
          let node;
          let found = false;

          while (!found && (node = nodeStack.pop())) {
              if (node.nodeType === 3) { // Text node
                  const nextCharCount = charCount + node.length;
                  if (position <= nextCharCount) {
                      range.setStart(node, position - charCount);
                      range.setEnd(node, position - charCount);
                      found = true;
                  }
                  charCount = nextCharCount;
              } else {
                  let i = node.childNodes.length;
                  while (i--) {
                      nodeStack.push(node.childNodes[i]);
                  }
              }
          }
          
          if (found) {
            selection.removeAllRanges();
            selection.addRange(range);
          } else {
             
             selection.selectAllChildren(element);
             selection.collapseToEnd();
          }
      }
  }
  
  document.addEventListener('input', (event) => {
      const target = event.target;
      
      
      if (!target.matches(currentSiteConfig.inputSelector) && !target.closest(currentSiteConfig.inputSelector)) {
          return;
      }

      // Use helper to get text
      const originalText = getValue(target);
      if (!originalText) return;

      let maskedText = originalText;
      let matched = false;
      let matchedRule = null;

      // 4. Detection Logic
      rules.forEach(rule => {
          // SKIP if rule is disabled
          if (disabledRules.includes(rule.id)) return;

          try {
              // Determine flags: if rule explicitly requires case sensitivity, use 'g', else default to 'gi'
              const flags = rule.is_case_sensitive ? 'g' : 'gi';
              const regex = new RegExp(rule.pattern, flags); 
              
              if (regex.test(maskedText)) {
                  // Use the replacement value specified in the rule, otherwise default to '****'
                  const replacement = rule.replacement || '****';
                  maskedText = maskedText.replace(regex, replacement);
                  matched = true;
                  matchedRule = rule;
              }
          } catch (err) {
              console.warn(`LLM Guard: Invalid Regex Rule - ${rule.name}`, err);
          }
      });

      // 5. Masking and Notification
      if (matched) {
          // Save cursor position
          const cursorPosition = getCursorPosition(target);
          
          // Use helper to set text
          setValue(target, maskedText);

          // Restore cursor position
          // Force a slight delay to ensure DOM update is processed
          setTimeout(() => {
              setCursorPosition(target, cursorPosition);
          }, 0);

          console.log(`LLM Guard: Sensitive data masked! (${matchedRule.name})`);
          
          // Toast Notification
          showToast(`Sensitive Data Masked: ${matchedRule.name}`);

          // Send Log to Background
          try {
              if (chrome.runtime?.id) {
                  chrome.runtime.sendMessage({
                      type: 'LOG_EVENT',
                      payload: {
                          rule_id: matchedRule.id,
                          url: window.location.href,
                          action: 'MASKED'
                      }
                  });
              }
          } catch (error) {
             console.warn("LLM Guard: Extension context invalidated (likely updated/reloaded). Please refresh the page.", error);
          }
      }
  }, true); // Listen in capture phase

  // Simple Toast Notification Function
  function showToast(message) {
      const toastId = 'llm-guard-toast';
      let toast = document.getElementById(toastId);
      
      if (!toast) {
          toast = document.createElement('div');
          toast.id = toastId;
          toast.style.position = 'fixed';
          toast.style.bottom = '20px';
          toast.style.right = '20px';
          toast.style.backgroundColor = '#d32f2f';
          toast.style.color = 'white';
          toast.style.padding = '10px 20px';
          toast.style.borderRadius = '5px';
          toast.style.zIndex = '99999';
          toast.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
          toast.style.fontFamily = 'Arial, sans-serif';
          toast.style.fontSize = '14px';
          toast.style.opacity = '0';
          toast.style.transition = 'opacity 0.3s';
          document.body.appendChild(toast);
      }

      toast.innerText = message;
      toast.style.opacity = '1';

      setTimeout(() => {
          toast.style.opacity = '0';
      }, 3000);
  }

})();
