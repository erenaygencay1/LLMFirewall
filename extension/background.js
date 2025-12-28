// LLM Guard - Background Script (Local Version)
// Fully operates within the browser. No external backend required.

import { DEFAULT_RULES } from './config/default_rules.js';

const ALARM_CLEAR_LOGS = "clear_old_logs";

// --- 1. Initialization ---

chrome.runtime.onInstalled.addListener(async () => {
  console.log('LLM Guard: Extension installed (Local Mode).');
  
  // Initialize Rules if not exists
  const storage = await chrome.storage.local.get(["rules", "auditLogs"]);
  
  if (!storage.rules) {
    console.log("LLM Guard: Initializing default rules...");
    await chrome.storage.local.set({ rules: DEFAULT_RULES });

    // Set default disabled rules (rules that are NOT in the auto-enable list)
    // We want enabled: credit_card, email_address, phone_tr, phone_intl, aws_key, ip_address
    const enabledIds = ["credit_card", "email_address", "phone_tr", "phone_intl", "aws_key", "ip_address"];
    
    // Calculate which rules should be disabled by default
    const allRuleIds = DEFAULT_RULES.map(r => r.id);
    const disabledIds = allRuleIds.filter(id => !enabledIds.includes(id));
    
    await chrome.storage.local.set({ disabledRules: disabledIds });
  }

  if (!storage.auditLogs) {
    await chrome.storage.local.set({ auditLogs: [] });
  }

  // Setup alarm to clear old logs (e.g., older than 7 days) every 24 hours
  chrome.alarms.create(ALARM_CLEAR_LOGS, { periodInMinutes: 1440 });
});

// --- 2. Message Handling ---

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'LOG_EVENT') {
    handleLogEvent(message.payload);
  } else if (message.type === 'RESET_RULES') {
    console.log('LLM Guard: Resetting rules to default...');
    chrome.storage.local.set({ rules: DEFAULT_RULES }).then(() => {
        broadcastConfigChange();
    });
  } else if (message.type === 'RULES_CONFIG_CHANGED') {
    broadcastConfigChange();
  }
});

// --- 3. Helper Functions ---

async function handleLogEvent(payload) {
    try {
        const storage = await chrome.storage.local.get("auditLogs");
        const logs = storage.auditLogs || [];
        
        // Add timestamp if not present
        if (!payload.timestamp) {
            payload.timestamp = new Date().toISOString();
        }

        // Add new log to the beginning
        logs.unshift(payload);

        // Keep only last 1000 logs to save space
        if (logs.length > 1000) {
            logs.length = 1000; 
        }

        await chrome.storage.local.set({ auditLogs: logs });
        console.log("LLM Guard: Event logged locally.", payload);

    } catch (error) {
        console.error("LLM Guard: Failed to save log locally", error);
    }
}

function broadcastConfigChange() {
    console.log('LLM Guard: Broadcasting config change...');
    chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
            if (tab.id) {
                chrome.tabs.sendMessage(tab.id, { type: 'RELOAD_RULES_LOCAL' }).catch(() => {
                    // Ignore errors for inactive tabs
                });
            }
        });
    });
}

// --- 4. Maintenance ---

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_CLEAR_LOGS) {
        // Optional: Implement log cleanup logic here
        console.log("LLM Guard: Maintenance alarm triggered.");
    }
});
