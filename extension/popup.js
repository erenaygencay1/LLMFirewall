document.addEventListener('DOMContentLoaded', async () => {
    const totalCountEl = document.getElementById('total-count');
    const todayCountEl = document.getElementById('today-count');
    const statusBadge = document.getElementById('status-badge');
    const statusText = document.getElementById('status-text');
    const dashboardBtn = document.getElementById('open-dashboard');

    // Dashboard Button Handler
    dashboardBtn.addEventListener('click', () => {
        chrome.tabs.create({ url: 'dashboard.html' });
    });

    async function fetchStats() {
        try {
            const storage = await chrome.storage.local.get(["auditLogs"]);
            const logs = storage.auditLogs || [];

            // Calculate Stats
            const today = new Date().toDateString();
            const todayCount = logs.filter(log => new Date(log.timestamp).toDateString() === today).length;

            // Update UI
            totalCountEl.innerText = logs.length;
            todayCountEl.innerText = todayCount;
            
            // Ensure status is active
            statusBadge.classList.remove('offline');
            statusText.innerText = "Active";

        } catch (error) {
            console.error('Failed to fetch stats:', error);
            statusBadge.classList.add('offline');
            statusText.innerText = "Error";
            totalCountEl.innerText = "-";
            todayCountEl.innerText = "-";
        }
    }

    fetchStats();
});
