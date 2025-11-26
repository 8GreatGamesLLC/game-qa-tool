/**
 * Game QA Tool - Main JavaScript
 * Provides interactive functionality for bug reporting, test case management,
 * and QA workflow automation.
 */

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

/**
 * Valid severity and status values for CSS class sanitization
 */
const VALID_SEVERITIES = ['critical', 'high', 'medium', 'low'];
const VALID_STATUSES = ['open', 'in-progress', 'resolved', 'closed', 'passed', 'failed', 'pending'];

/**
 * Main application state
 */
const AppState = {
    bugs: [],
    testCases: [],
    nextBugId: 1,
    nextTestId: 1,
    filters: {
        severity: 'all',
        status: 'all',
        search: ''
    }
};

/**
 * Sanitize a value for use in CSS class names
 */
function sanitizeForClass(value, validValues) {
    if (!value || typeof value !== 'string') return '';
    const sanitized = value.toLowerCase().trim();
    return validValues.includes(sanitized) ? sanitized : '';
}

/**
 * Initialize the application
 */
function initializeApp() {
    loadFromStorage();
    setupNavigation();
    setupBugReportForm();
    setupTestCaseForm();
    setupContactForm();
    setupFAQ();
    setupEventDelegation();
    renderBugList();
    renderTestCases();
    updateDashboard();
    setupFilters();
    setupDataManagementButtons();
    
    // Add sample data if empty
    if (AppState.bugs.length === 0 && AppState.testCases.length === 0) {
        addSampleData();
    }
}

/**
 * Setup event delegation for dynamic elements
 */
function setupEventDelegation() {
    // Bug list container event delegation
    const bugsContainer = document.getElementById('bugs-container');
    if (bugsContainer) {
        bugsContainer.addEventListener('click', function(e) {
            const button = e.target.closest('button');
            if (!button) return;
            
            const bugItem = button.closest('.bug-item');
            if (!bugItem) return;
            
            const bugId = parseInt(bugItem.dataset.id, 10);
            if (isNaN(bugId)) return;
            
            const action = button.dataset.action;
            switch (action) {
                case 'view':
                    viewBugDetails(bugId);
                    break;
                case 'update':
                    updateBugStatus(bugId);
                    break;
                case 'delete':
                    deleteBug(bugId);
                    break;
            }
        });
    }
    
    // Test cases container event delegation
    const testCasesContainer = document.getElementById('test-cases-container');
    if (testCasesContainer) {
        testCasesContainer.addEventListener('click', function(e) {
            const button = e.target.closest('button');
            if (!button) return;
            
            const testItem = button.closest('.test-case-item');
            if (!testItem) return;
            
            const testId = parseInt(testItem.dataset.id, 10);
            if (isNaN(testId)) return;
            
            const action = button.dataset.action;
            switch (action) {
                case 'pass':
                    runTestCase(testId, 'passed');
                    break;
                case 'fail':
                    runTestCase(testId, 'failed');
                    break;
                case 'delete':
                    deleteTestCase(testId);
                    break;
            }
        });
    }
}

/**
 * Setup data management buttons
 */
function setupDataManagementButtons() {
    const exportBugsBtn = document.getElementById('export-bugs-btn');
    const exportBugsBtn2 = document.getElementById('export-bugs-btn-2');
    const exportTestsBtn = document.getElementById('export-tests-btn');
    const exportTestsBtn2 = document.getElementById('export-tests-btn-2');
    const clearDataBtn = document.getElementById('clear-data-btn');
    
    if (exportBugsBtn) exportBugsBtn.addEventListener('click', exportBugs);
    if (exportBugsBtn2) exportBugsBtn2.addEventListener('click', exportBugs);
    if (exportTestsBtn) exportTestsBtn.addEventListener('click', exportTestCases);
    if (exportTestsBtn2) exportTestsBtn2.addEventListener('click', exportTestCases);
    if (clearDataBtn) clearDataBtn.addEventListener('click', clearAllData);
}

/**
 * Setup smooth navigation scrolling
 */
function setupNavigation() {
    document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

/**
 * Setup the bug report form
 */
function setupBugReportForm() {
    const form = document.getElementById('bug-form');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(form);
        const bug = {
            id: AppState.nextBugId++,
            title: formData.get('bug-title'),
            description: formData.get('bug-description'),
            severity: formData.get('bug-severity'),
            category: formData.get('bug-category'),
            steps: formData.get('bug-steps'),
            expected: formData.get('bug-expected'),
            actual: formData.get('bug-actual'),
            status: 'open',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        AppState.bugs.unshift(bug);
        saveToStorage();
        renderBugList();
        updateDashboard();
        form.reset();
        showToast('Bug report submitted successfully!', 'success');
    });
}

/**
 * Setup the test case form
 */
function setupTestCaseForm() {
    const form = document.getElementById('test-case-form');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(form);
        const testCase = {
            id: AppState.nextTestId++,
            title: formData.get('test-title'),
            description: formData.get('test-description'),
            preconditions: formData.get('test-preconditions'),
            steps: formData.get('test-steps').split('\n').filter(step => step.trim()),
            expectedResult: formData.get('test-expected'),
            status: 'pending',
            priority: formData.get('test-priority'),
            createdAt: new Date().toISOString()
        };

        AppState.testCases.unshift(testCase);
        saveToStorage();
        renderTestCases();
        updateDashboard();
        form.reset();
        showToast('Test case created successfully!', 'success');
    });
}

/**
 * Setup contact form
 */
function setupContactForm() {
    const form = document.querySelector('#contact form');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Simulate form submission
        const name = document.getElementById('name').value;
        showToast(`Thank you ${name}! Your message has been sent.`, 'success');
        form.reset();
    });
}

/**
 * Setup FAQ accordion
 */
function setupFAQ() {
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', function() {
            const faqItem = this.parentElement;
            faqItem.classList.toggle('active');
        });
    });
}

/**
 * Setup filters for bug list
 */
function setupFilters() {
    const severityFilter = document.getElementById('filter-severity');
    const statusFilter = document.getElementById('filter-status');
    const searchFilter = document.getElementById('filter-search');

    if (severityFilter) {
        severityFilter.addEventListener('change', function() {
            AppState.filters.severity = this.value;
            renderBugList();
        });
    }

    if (statusFilter) {
        statusFilter.addEventListener('change', function() {
            AppState.filters.status = this.value;
            renderBugList();
        });
    }

    if (searchFilter) {
        searchFilter.addEventListener('input', function() {
            AppState.filters.search = this.value.toLowerCase();
            renderBugList();
        });
    }
}

/**
 * Render the bug list
 */
function renderBugList() {
    const container = document.getElementById('bugs-container');
    if (!container) return;

    const filteredBugs = filterBugs();

    if (filteredBugs.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🐛</div>
                <p>No bugs found. Great job, or submit one above!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredBugs.map(bug => {
        const severityClass = sanitizeForClass(bug.severity, VALID_SEVERITIES);
        const statusClass = sanitizeForClass(bug.status, VALID_STATUSES);
        return `
        <div class="bug-item severity-${severityClass}" data-id="${bug.id}">
            <div class="bug-header">
                <span class="bug-title">#${bug.id}: ${escapeHtml(bug.title)}</span>
                <div class="bug-meta">
                    <span class="badge badge-${severityClass}">${escapeHtml(bug.severity)}</span>
                    <span class="badge badge-${statusClass}">${escapeHtml(bug.status.replace('-', ' '))}</span>
                </div>
            </div>
            <p class="bug-description">${escapeHtml(bug.description)}</p>
            <div class="bug-details">
                <span>📁 ${escapeHtml(bug.category)}</span>
                <span>📅 ${formatDate(bug.createdAt)}</span>
            </div>
            <div class="bug-actions">
                <button class="btn btn-primary" data-action="view">View Details</button>
                <button class="btn btn-secondary" data-action="update">Update Status</button>
                <button class="btn btn-danger" data-action="delete">Delete</button>
            </div>
        </div>
    `}).join('');
}

/**
 * Filter bugs based on current filters
 */
function filterBugs() {
    return AppState.bugs.filter(bug => {
        if (AppState.filters.severity !== 'all' && bug.severity !== AppState.filters.severity) {
            return false;
        }
        if (AppState.filters.status !== 'all' && bug.status !== AppState.filters.status) {
            return false;
        }
        if (AppState.filters.search) {
            const searchStr = AppState.filters.search;
            return bug.title.toLowerCase().includes(searchStr) ||
                   bug.description.toLowerCase().includes(searchStr);
        }
        return true;
    });
}

/**
 * View bug details in a modal
 */
function viewBugDetails(id) {
    const bug = AppState.bugs.find(b => b.id === id);
    if (!bug) return;

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <button class="modal-close" onclick="closeModal(this)">&times;</button>
            <h2>Bug #${bug.id}: ${escapeHtml(bug.title)}</h2>
            <div class="bug-meta" style="margin: 1rem 0;">
                <span class="badge badge-${bug.severity}">${bug.severity}</span>
                <span class="badge badge-${bug.status}">${bug.status.replace('-', ' ')}</span>
            </div>
            <h3>Description</h3>
            <p>${escapeHtml(bug.description)}</p>
            <h3 style="margin-top: 1rem;">Steps to Reproduce</h3>
            <p>${escapeHtml(bug.steps || 'Not specified')}</p>
            <h3 style="margin-top: 1rem;">Expected Result</h3>
            <p>${escapeHtml(bug.expected || 'Not specified')}</p>
            <h3 style="margin-top: 1rem;">Actual Result</h3>
            <p>${escapeHtml(bug.actual || 'Not specified')}</p>
            <div class="bug-details" style="margin-top: 1rem;">
                <span>📁 Category: ${escapeHtml(bug.category)}</span>
                <span>📅 Created: ${formatDate(bug.createdAt)}</span>
                <span>🔄 Updated: ${formatDate(bug.updatedAt)}</span>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Close on backdrop click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal(modal.querySelector('.modal-close'));
        }
    });
}

/**
 * Update bug status
 */
function updateBugStatus(id) {
    const bug = AppState.bugs.find(b => b.id === id);
    if (!bug) return;

    const statuses = ['open', 'in-progress', 'resolved', 'closed'];
    const currentIndex = statuses.indexOf(bug.status);
    const nextIndex = (currentIndex + 1) % statuses.length;
    
    bug.status = statuses[nextIndex];
    bug.updatedAt = new Date().toISOString();
    
    saveToStorage();
    renderBugList();
    updateDashboard();
    showToast(`Bug #${id} status updated to: ${bug.status}`, 'info');
}

/**
 * Delete a bug
 */
function deleteBug(id) {
    if (!confirm('Are you sure you want to delete this bug report?')) return;
    
    AppState.bugs = AppState.bugs.filter(b => b.id !== id);
    saveToStorage();
    renderBugList();
    updateDashboard();
    showToast('Bug report deleted successfully!', 'warning');
}

/**
 * Render test cases
 */
function renderTestCases() {
    const container = document.getElementById('test-cases-container');
    if (!container) return;

    if (AppState.testCases.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <p>No test cases yet. Create your first test case above!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = AppState.testCases.map(test => {
        const statusClass = sanitizeForClass(test.status, VALID_STATUSES);
        const badgeClass = test.status === 'passed' ? 'low' : test.status === 'failed' ? 'high' : 'medium';
        return `
        <div class="test-case-item status-${statusClass}" data-id="${test.id}">
            <div class="test-header">
                <span class="test-title">#${test.id}: ${escapeHtml(test.title)}</span>
                <span class="badge badge-${badgeClass}">
                    ${escapeHtml(test.status)}
                </span>
            </div>
            <p class="bug-description">${escapeHtml(test.description)}</p>
            <h4 style="margin: 0.5rem 0;">Steps:</h4>
            <ol class="test-steps">
                ${test.steps.map(step => `<li>${escapeHtml(step)}</li>`).join('')}
            </ol>
            <div class="bug-actions">
                <button class="btn btn-success" data-action="pass">✓ Pass</button>
                <button class="btn btn-danger" data-action="fail">✗ Fail</button>
                <button class="btn btn-secondary" data-action="delete">Delete</button>
            </div>
        </div>
    `}).join('');
}

/**
 * Run a test case and update its status
 */
function runTestCase(id, result) {
    const testCase = AppState.testCases.find(t => t.id === id);
    if (!testCase) return;

    testCase.status = result;
    testCase.lastRun = new Date().toISOString();
    
    saveToStorage();
    renderTestCases();
    updateDashboard();
    
    const message = result === 'passed' ? 'Test case passed! 🎉' : 'Test case failed. Bug logged.';
    showToast(message, result === 'passed' ? 'success' : 'error');
}

/**
 * Delete a test case
 */
function deleteTestCase(id) {
    if (!confirm('Are you sure you want to delete this test case?')) return;
    
    AppState.testCases = AppState.testCases.filter(t => t.id !== id);
    saveToStorage();
    renderTestCases();
    updateDashboard();
    showToast('Test case deleted successfully!', 'warning');
}

/**
 * Update dashboard statistics
 */
function updateDashboard() {
    const stats = {
        totalBugs: AppState.bugs.length,
        openBugs: AppState.bugs.filter(b => b.status === 'open').length,
        inProgressBugs: AppState.bugs.filter(b => b.status === 'in-progress').length,
        resolvedBugs: AppState.bugs.filter(b => b.status === 'resolved' || b.status === 'closed').length,
        criticalBugs: AppState.bugs.filter(b => b.severity === 'critical').length,
        totalTests: AppState.testCases.length,
        passedTests: AppState.testCases.filter(t => t.status === 'passed').length,
        failedTests: AppState.testCases.filter(t => t.status === 'failed').length
    };

    // Update stat cards if they exist
    updateStatCard('stat-total-bugs', stats.totalBugs);
    updateStatCard('stat-open-bugs', stats.openBugs);
    updateStatCard('stat-resolved-bugs', stats.resolvedBugs);
    updateStatCard('stat-critical-bugs', stats.criticalBugs);
    updateStatCard('stat-total-tests', stats.totalTests);
    updateStatCard('stat-passed-tests', stats.passedTests);
    updateStatCard('stat-failed-tests', stats.failedTests);
}

/**
 * Update a single stat card
 */
function updateStatCard(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

/**
 * Close modal
 */
function closeModal(button) {
    const modal = button.closest('.modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    // Auto-remove after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Format date for display
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Save state to localStorage
 */
function saveToStorage() {
    try {
        localStorage.setItem('gameQATool', JSON.stringify({
            bugs: AppState.bugs,
            testCases: AppState.testCases,
            nextBugId: AppState.nextBugId,
            nextTestId: AppState.nextTestId
        }));
    } catch (e) {
        console.warn('Failed to save to localStorage:', e);
    }
}

/**
 * Load state from localStorage
 */
function loadFromStorage() {
    try {
        const saved = localStorage.getItem('gameQATool');
        if (saved) {
            const data = JSON.parse(saved);
            AppState.bugs = data.bugs || [];
            AppState.testCases = data.testCases || [];
            AppState.nextBugId = data.nextBugId || 1;
            AppState.nextTestId = data.nextTestId || 1;
        }
    } catch (e) {
        console.warn('Failed to load from localStorage:', e);
    }
}

/**
 * Add sample data for demonstration
 */
function addSampleData() {
    // Sample bugs
    AppState.bugs = [
        {
            id: 1,
            title: 'Character clips through walls in Level 3',
            description: 'When running at full speed towards the eastern wall in the castle level, the character model clips through and falls into the void.',
            severity: 'high',
            category: 'Collision',
            steps: '1. Load Level 3\n2. Navigate to the eastern castle wall\n3. Sprint directly at the wall',
            expected: 'Character should stop at the wall boundary',
            actual: 'Character passes through the wall',
            status: 'open',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            updatedAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
            id: 2,
            title: 'Audio cuts out during boss fight',
            description: 'Background music and sound effects randomly stop playing during the final boss encounter.',
            severity: 'medium',
            category: 'Audio',
            steps: '1. Start the final boss fight\n2. Play for 2-3 minutes',
            expected: 'Audio should continue playing',
            actual: 'Audio stops after random intervals',
            status: 'in-progress',
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            updatedAt: new Date(Date.now() - 43200000).toISOString()
        },
        {
            id: 3,
            title: 'Game crashes when opening inventory with 100+ items',
            description: 'The game crashes to desktop when attempting to open the inventory if the player has collected more than 100 items.',
            severity: 'critical',
            category: 'UI/UX',
            steps: '1. Collect more than 100 items\n2. Press I to open inventory',
            expected: 'Inventory should open and display items',
            actual: 'Game crashes with no error message',
            status: 'open',
            createdAt: new Date(Date.now() - 259200000).toISOString(),
            updatedAt: new Date(Date.now() - 259200000).toISOString()
        }
    ];
    AppState.nextBugId = 4;

    // Sample test cases
    AppState.testCases = [
        {
            id: 1,
            title: 'Player Movement - Basic Controls',
            description: 'Verify that basic player movement works correctly',
            preconditions: 'Game loaded, player in starting area',
            steps: [
                'Press W to move forward',
                'Press S to move backward',
                'Press A to move left',
                'Press D to move right',
                'Press Space to jump'
            ],
            expectedResult: 'Player should move in the correct direction for each input',
            status: 'passed',
            priority: 'high',
            createdAt: new Date(Date.now() - 432000000).toISOString()
        },
        {
            id: 2,
            title: 'Save/Load System',
            description: 'Verify that game progress saves and loads correctly',
            preconditions: 'Game in progress with collected items',
            steps: [
                'Note current position and inventory',
                'Open pause menu',
                'Select Save Game',
                'Quit to main menu',
                'Load the saved game'
            ],
            expectedResult: 'Player should return to saved position with correct inventory',
            status: 'pending',
            priority: 'critical',
            createdAt: new Date(Date.now() - 518400000).toISOString()
        },
        {
            id: 3,
            title: 'Enemy AI - Patrol Behavior',
            description: 'Verify enemy patrol routes work as designed',
            preconditions: 'Player hidden, enemy in patrol area',
            steps: [
                'Observe enemy starting patrol',
                'Wait for full patrol cycle',
                'Verify patrol points are hit'
            ],
            expectedResult: 'Enemy should follow designated patrol route',
            status: 'failed',
            priority: 'medium',
            createdAt: new Date(Date.now() - 604800000).toISOString()
        }
    ];
    AppState.nextTestId = 4;

    saveToStorage();
    renderBugList();
    renderTestCases();
    updateDashboard();
}

/**
 * Export bugs to JSON
 */
function exportBugs() {
    const dataStr = JSON.stringify(AppState.bugs, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportName = `bugs_export_${new Date().toISOString().slice(0, 10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportName);
    linkElement.click();
    
    showToast('Bugs exported successfully!', 'success');
}

/**
 * Export test cases to JSON
 */
function exportTestCases() {
    const dataStr = JSON.stringify(AppState.testCases, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportName = `testcases_export_${new Date().toISOString().slice(0, 10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportName);
    linkElement.click();
    
    showToast('Test cases exported successfully!', 'success');
}

/**
 * Clear all data
 */
function clearAllData() {
    if (!confirm('Are you sure you want to clear all data? This cannot be undone.')) return;
    
    AppState.bugs = [];
    AppState.testCases = [];
    AppState.nextBugId = 1;
    AppState.nextTestId = 1;
    
    saveToStorage();
    renderBugList();
    renderTestCases();
    updateDashboard();
    
    showToast('All data cleared successfully!', 'warning');
}
