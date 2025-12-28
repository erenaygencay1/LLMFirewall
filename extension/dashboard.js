// LLM Guard - Dashboard Script (Local Version)

// DOM Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabLogs = document.getElementById('tab-logs');
const tabRules = document.getElementById('tab-rules');

const addRuleBtn = document.getElementById('add-rule-btn');
const resetBtn = document.getElementById('reset-defaults-btn');
const clearLogsBtn = document.getElementById('clear-logs-btn');

// --- Init ---
document.addEventListener('DOMContentLoaded', async () => {
    loadDashboard();
});

// --- Tabs Logic ---
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // UI Toggle
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const tab = btn.dataset.tab;
        if (tab === 'logs') {
            tabLogs.classList.remove('hidden');
            tabRules.classList.add('hidden');
            fetchLogs(); // Refresh logs
        } else {
            tabLogs.classList.add('hidden');
            tabRules.classList.remove('hidden');
            fetchRules(); // Refresh rules
        }
    });
});

async function loadDashboard() {
    fetchStats();
    fetchLogs();
    fetchRules();
}

// --- Stats ---
async function fetchStats() {
    const storage = await chrome.storage.local.get(["auditLogs", "rules", "disabledRules"]);
    const logs = storage.auditLogs || [];
    const rules = storage.rules || [];
    const disabledRules = storage.disabledRules || [];

    // Calculate Today's Count
    const today = new Date().toDateString();
    const todayCount = logs.filter(log => new Date(log.timestamp).toDateString() === today).length;

    document.getElementById('today-count').innerText = todayCount;
    document.getElementById('total-count').innerText = logs.length;
    document.getElementById('active-rules').innerText = rules.length - disabledRules.length;
}

// --- Logs ---
async function fetchLogs() {
    const tbody = document.getElementById('logs-body');
    const storage = await chrome.storage.local.get(["auditLogs", "rules"]);
    const logs = storage.auditLogs || [];
    const rules = storage.rules || [];

    tbody.innerHTML = '';

    if (logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:20px;">No events found.</td></tr>';
        return;
    }

    // Show latest 50 logs
    logs.slice(0, 50).forEach(log => {
        const row = document.createElement('tr');
        const dateStr = new Date(log.timestamp).toLocaleString();
        
        // Find rule name
        const ruleObj = rules.find(r => r.id === log.rule_id);
        const ruleName = ruleObj ? ruleObj.name : (log.rule_id || 'Unknown Rule');

        row.innerHTML = `
            <td>${dateStr}</td>
            <td><span class="tag">${ruleName}</span></td>
            <td>${log.action || 'MASKED'}</td>
            <td class="url-cell" title="${log.url}">${log.url}</td>
        `;
        tbody.appendChild(row);
    });
}

clearLogsBtn.addEventListener('click', async () => {
    if(confirm("Clear all logs?")) {
        await chrome.storage.local.set({ auditLogs: [] });
        fetchLogs();
        fetchStats();
    }
});


// --- Rules Management ---

async function fetchRules() {
    const rulesContainer = document.getElementById('rules-container');
    rulesContainer.innerHTML = '';

    const storage = await chrome.storage.local.get(["rules", "disabledRules"]);
    
    const rules = storage.rules || [];
    const disabledRules = storage.disabledRules || [];

    // Separate Rules
    const customRules = rules.filter(r => r.is_custom);
    const defaultRules = rules.filter(r => !r.is_custom);

    // Group Default Rules by Category
    const groupedDefaults = defaultRules.reduce((acc, rule) => {
        const category = rule.category || 'Other';
        if (!acc[category]) acc[category] = [];
        acc[category].push(rule);
        return acc;
    }, {});

    // --- 1. Custom Rules Section ---
    if (customRules.length > 0) {
        const customSection = createAccordionSection("Custom Rules", customRules, disabledRules, true, true);
        rulesContainer.appendChild(customSection);
    }

    // --- 2. Default Rules Sections (Categorized) ---
    Object.keys(groupedDefaults).sort().forEach(category => {
        const section = createAccordionSection(category, groupedDefaults[category], disabledRules, false, false);
        rulesContainer.appendChild(section);
    });

    if (rules.length === 0) {
        rulesContainer.innerHTML = '<div style="text-align:center; color:#666; padding:20px;">No rules found.</div>';
    }
}

function createAccordionSection(title, rules, disabledRules, allowDelete, isOpenDefault) {
    const wrapper = document.createElement('div');

    // Accordion Header
    const headerBtn = document.createElement('button');
    headerBtn.className = `accordion-header ${isOpenDefault ? 'active' : ''}`;
    headerBtn.innerHTML = `
        <span>${title} <span style="color:#888; font-size:12px; margin-left:10px;">(${rules.length})</span></span>
        <span class="accordion-icon">▼</span>
    `;

    // Accordion Content
    const contentDiv = document.createElement('div');
    contentDiv.className = `accordion-content ${isOpenDefault ? 'open' : ''}`;

    // Toggle Logic
    headerBtn.addEventListener('click', () => {
        headerBtn.classList.toggle('active');
        contentDiv.classList.toggle('open');
        
    });

    const tableContainer = document.createElement('div');
    tableContainer.style.padding = "0";

    const table = document.createElement('table');
    table.style.margin = "0"; // Remove default margins
    table.innerHTML = `
        <thead>
            <tr>
                <th style="padding-left:20px;">Name</th>
                <th>Description</th>
                <th>Pattern</th>
                <th>Replacement</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
        </thead>
    `;

    const tbody = document.createElement('tbody');
    
    rules.forEach(rule => {
        const row = document.createElement('tr');
        
        // Name
        const nameCell = document.createElement('td');
        nameCell.style.paddingLeft = "20px";
        nameCell.textContent = rule.name;
        row.appendChild(nameCell);

        // Description
        const descCell = document.createElement('td');
        descCell.style.color = '#aaa';
        descCell.style.fontSize = '13px';
        descCell.textContent = rule.description || '-';
        row.appendChild(descCell);

        // Pattern
        const patternCell = document.createElement('td');
        patternCell.style.fontFamily = 'monospace';
        patternCell.style.color = '#888';
        patternCell.textContent = rule.pattern;
        row.appendChild(patternCell);

        // Replacement
        const replacementCell = document.createElement('td');
        replacementCell.textContent = rule.replacement || '****';
        row.appendChild(replacementCell);

        // Status (Toggle)
        const statusCell = document.createElement('td');
        const label = document.createElement('label');
        label.className = 'switch';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = !disabledRules.includes(rule.id);
        checkbox.addEventListener('change', (e) => toggleRule(rule.id, e.target.checked));

        const slider = document.createElement('span');
        slider.className = 'slider';
        
        label.appendChild(checkbox);
        label.appendChild(slider);
        statusCell.appendChild(label);
        row.appendChild(statusCell);

        // Actions
        const actionCell = document.createElement('td');
        actionCell.style.textAlign = 'center';
        
        if (allowDelete) {
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '&times;';
            deleteBtn.title = "Delete Rule";
            deleteBtn.onclick = () => deleteRule(rule.id);
            actionCell.appendChild(deleteBtn);
        } else {
             const lockIcon = document.createElement('span');
             lockIcon.innerHTML = '&#128274;'; 
             lockIcon.title = "Default Rule";
             lockIcon.style.opacity = "0.3";
             lockIcon.style.cursor = "default";
             actionCell.appendChild(lockIcon);
        }
        
        row.appendChild(actionCell);
        tbody.appendChild(row);
    });

    table.appendChild(tbody);
    tableContainer.appendChild(table);
    contentDiv.appendChild(tableContainer);

    wrapper.appendChild(headerBtn);
    wrapper.appendChild(contentDiv);

    return wrapper;
}

// --- Form Tabs Logic ---
const formTabBtns = document.querySelectorAll('.form-tab-btn');
const simpleRuleForm = document.getElementById('simple-rule-form');
const advancedRuleForm = document.getElementById('advanced-rule-form');
const addSimpleRuleBtn = document.getElementById('add-simple-rule-btn');

formTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        formTabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const formType = btn.dataset.form;
        if (formType === 'simple') {
            simpleRuleForm.classList.remove('hidden');
            advancedRuleForm.classList.add('hidden');
        } else {
            simpleRuleForm.classList.add('hidden');
            advancedRuleForm.classList.remove('hidden');
        }
    });
});

// Add Simple Rule
addSimpleRuleBtn.addEventListener('click', async () => {
    const name = document.getElementById('simple-rule-name').value;
    const keyword = document.getElementById('simple-rule-keyword').value;
    const replacement = document.getElementById('simple-rule-replacement').value;
    
    // Options
    const matchType = document.querySelector('input[name="match-type"]:checked').value;
    const isCaseSensitive = document.getElementById('simple-case-sensitive').checked;

    if (!name || !keyword) {
        alert("Name and Keyword are required");
        return;
    }

    // Generate Regex
    let pattern = "";
    // Escape special regex characters
    const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    if (matchType === 'exact') {
        pattern = `\\b${escapedKeyword}\\b`;
    } else {
        pattern = escapedKeyword;
    }


    try {
        const storage = await chrome.storage.local.get("rules");
        const rules = storage.rules || [];

        const newRule = {
            id: 'custom_' + Date.now(),
            name,
            description: `Simple rule for "${keyword}" (${matchType})`,
            pattern: pattern,
            replacement: replacement || '****',
            is_custom: true,
            is_case_sensitive: isCaseSensitive
        };

        rules.push(newRule);
        await chrome.storage.local.set({ rules });

        // Clear inputs
        document.getElementById('simple-rule-name').value = '';
        document.getElementById('simple-rule-keyword').value = '';
        document.getElementById('simple-rule-replacement').value = '';

        fetchRules();
        fetchStats();
        chrome.runtime.sendMessage({ type: "RULES_CONFIG_CHANGED" });

    } catch (err) {
        console.error("Add simple rule error", err);
    }
});


async function deleteRule(ruleId) {
    if (!confirm("Are you sure you want to delete this rule?")) return;
    
    try {
        const storage = await chrome.storage.local.get(["rules", "disabledRules"]);
        let rules = storage.rules || [];
        let disabledRules = storage.disabledRules || [];

        rules = rules.filter(r => r.id !== ruleId);
        disabledRules = disabledRules.filter(id => id !== ruleId); // Cleanup disabled list

        await chrome.storage.local.set({ rules, disabledRules });
        
        fetchRules();
        fetchStats();
        chrome.runtime.sendMessage({ type: "RULES_CONFIG_CHANGED" });

    } catch (err) {
        console.error("Delete rule error", err);
    }
}

async function toggleRule(ruleId, isEnabled) {
    try {
        const storage = await chrome.storage.local.get("disabledRules");
        let disabledRules = storage.disabledRules || [];
        
        if (isEnabled) {
            disabledRules = disabledRules.filter(id => id !== ruleId);
        } else {
            if (!disabledRules.includes(ruleId)) {
                disabledRules.push(ruleId);
            }
        }
        
        await chrome.storage.local.set({ disabledRules });
        fetchStats(); // Update stats
        chrome.runtime.sendMessage({ type: "RULES_CONFIG_CHANGED" });

    } catch (err) {
        console.error("Failed to toggle rule:", err);
    }
}

// Reset Defaults
resetBtn.addEventListener('click', async () => {
    if(confirm("This will reset all rules to default and remove custom rules. Continue?")) {
        chrome.runtime.sendMessage({ type: "RESET_RULES" });
        setTimeout(() => {
            fetchRules();
            fetchStats();
            alert("Rules reset to default.");
        }, 500);
    }
});
