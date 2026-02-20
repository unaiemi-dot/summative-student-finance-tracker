class FinanceTracker {
    constructor() {
        this.transactions = this.loadData();
        this.monthlyBudget = 500;
        this.currentPage = 'dashboard'; // Track current page

        this.setupEventListeners();
        this.render();
        this.setTodayDate();
        this.showPage('about');
         this.updateFormSubmission(); 
    }

  
    setupEventListeners() {
    

        // Real-time search with regex
        document.getElementById('search').addEventListener('input', (e) => {
            this.searchTransactions(e.target.value);
        });

        // Input validation
        document.getElementById('description').addEventListener('blur', (e) => {
            this.validateDescription(e.target.value);
        });

        document.getElementById('amount').addEventListener('blur', (e) => {
            this.validateAmount(e.target.value);
        });

        // Navigation clicks
        document.querySelectorAll('nav a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('href').substring(1);
                this.showPage(page);
            });
        });
    }

 showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('section').forEach(section => {
        section.classList.remove('active');
    });

    // Show the selected page
    const targetPage = document.getElementById(pageName);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    // Update current page
    this.currentPage = pageName;

    // Update active nav link
    document.querySelectorAll('nav a').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`nav a[href="#${pageName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }

    // Refresh page-specific content
    this.refreshPageContent(pageName);
}




    // Advanced Regex Validation
    validateDescription(desc) {
        const errorEl = document.getElementById('desc-error');
        
        // No leading/trailing spaces
        if (/^\s|\s$/.test(desc)) {
            errorEl.textContent = "Remove spaces from start/end";
            errorEl.style.display = 'block';
            return false;
        }
        
        // Detect duplicate words (advanced regex)
        if (/\b(\w+)\s+\1\b/i.test(desc)) {
            errorEl.textContent = "Duplicate words detected";
            errorEl.style.display = 'block';
            return false;
        }
        
        errorEl.style.display = 'none';
        return true;
    }

    validateAmount(amount) {
        const errorEl = document.getElementById('amount-error');
        
        // Currency format: positive, up to 2 decimal places
        if (!/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(amount)) {
            errorEl.textContent = "Enter valid amount (e.g., 12.50)";
            errorEl.style.display = 'block';
            return false;
        }
        
        errorEl.style.display = 'none';
        return true;
    }


startEdit(id) {
    console.log('Starting edit for transaction:');
    
    const transaction = this.transactions.find(t => t.id == id);
    if (!transaction) {
        console.error('Transaction not found:', id);
        return;
    }
    
    // Populate the form with transaction data
    document.getElementById('description').value = transaction.description;
    document.getElementById('amount').value = transaction.amount;
    document.getElementById('category').value = transaction.category;
    document.getElementById('date').value = transaction.date;
    
    // Store the transaction ID - DO NOT REMOVE THE TRANSACTION!
    document.getElementById('transaction-form').setAttribute('data-editing-id', transaction.id);
    
    // Update UI for editing mode
    const heading = document.querySelector('#add h2');
    const submitButton = document.querySelector('#add button[type="submit"]');
    
    heading.textContent = 'Edit Transaction';
    submitButton.textContent = 'Update Transaction';
    submitButton.style.background = 'var(--success)';
    
    // Navigate to Add section
    this.showPage('add');
    this.showFeedback('Editing transaction. Make your changes and click "Update Transaction".', 'info');
    
    console.log('Edit mode started for transaction:', transaction);
}

updateTransaction() {
    const form = document.getElementById('transaction-form');
    const transactionId = form.getAttribute('data-editing-id');
    
    console.log('Updating transaction:', transactionId);
    
    const desc = document.getElementById('description').value.trim();
    const amount = document.getElementById('amount').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;

    // Validate fields
    if (!this.validateAllFields(desc, amount, category, date)) {
        this.showFeedback('Please fix validation errors', 'error');
        return;
    }

    // Find the transaction index
    const transactionIndex = this.transactions.findIndex(t => t.id == transactionId);
    console.log('Found transaction at index:', transactionIndex);
    
    if (transactionIndex === -1) {
        console.error('Transaction not found for update:', transactionId);
        this.showFeedback('Transaction not found', 'error');
        this.resetForm();
        return;
    }

    // Update the existing transaction (don't create a new one!)
    this.transactions[transactionIndex] = {
        ...this.transactions[transactionIndex], // Keep existing properties
        description: desc,
        amount: parseFloat(amount),
        category: category,
        date: date,
        updatedAt: new Date().toISOString()
    };

    console.log('Transaction updated:', this.transactions[transactionIndex]);
    
    this.saveData();
    this.resetForm();
    this.showFeedback('Transaction updated successfully!', 'success');
    
    // Navigate back to transactions
    setTimeout(() => {
        this.showPage('transactions');
    }, 1500);
}

// Make sure you have this resetForm method:
resetForm() {
    const form = document.getElementById('transaction-form');
    const heading = document.querySelector('#add h2');
    const submitButton = document.querySelector('#add button[type="submit"]');
    
    // Clear form
    form.reset();
    form.removeAttribute('data-editing-id');
    
    // Reset UI to add mode
    heading.textContent = 'Add New Transaction';
    submitButton.textContent = 'Add Transaction';
    submitButton.style.background = 'var(--primary)';
    
    // Set today's date
    this.setTodayDate();
    
    // Clear errors
    this.clearAllErrors();
}
// Update the form submission to handle both add and edit
updateFormSubmission() {
    const form = document.getElementById('transaction-form');
    const originalSubmit = form.onsubmit;
    
    form.onsubmit = (e) => {
        e.preventDefault();
        
        const isEditing = form.hasAttribute('data-editing-id');
        if (isEditing) {
            this.updateTransaction();
        } else {
            this.addTransaction();
        }
    };
}



// Clear all error messages
clearAllErrors() {
    const errorElements = document.querySelectorAll('.error');
    errorElements.forEach(el => {
        el.style.display = 'none';
        el.textContent = '';
    });
}

// Update the addTransaction method to use the reset
addTransaction() {
    const desc = document.getElementById('description').value.trim();
    const amount = document.getElementById('amount').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;

    if (!this.validateAllFields(desc, amount, category, date)) {
        this.showFeedback('Please fix validation errors', 'error');
        return;
    }

    const now = new Date().toISOString();
    const transaction = {
        id: `rec_${Date.now()}`,
        description: desc,
        amount: parseFloat(amount),
        category: category,
        date: date,
        createdAt: now,
        updatedAt: now
    };

    this.transactions.unshift(transaction);
    this.saveData();
    this.resetForm(); // Use reset instead of manual clear
    this.showFeedback('Transaction added successfully!', 'success');
    
    setTimeout(() => {
        this.showPage('transactions');
    }, 1500);
}

// Update the refreshPageContent method to reset form when navigating to Add section
refreshPageContent(pageName) {
    switch(pageName) {
        case 'dashboard':
            this.updateDashboard();
            this.generateBudgetTips();
            break;
        case 'transactions':
            this.renderTransactions(this.transactions);
            break;
        case 'add':
            // Only reset if we're not currently editing
            if (!document.getElementById('transaction-form').hasAttribute('data-editing-id')) {
                this.resetForm();
            }
            break;
        case 'settings':
            document.getElementById('monthly-budget').value = this.monthlyBudget;
            break;
    }
}

    deleteTransaction(id) {
        if (confirm('Delete this transaction?')) {
            this.transactions = this.transactions.filter(t => t.id !== id);
            this.saveData();
            this.renderTransactions(this.transactions);
            this.showFeedback('Transaction deleted', 'success');
        }
    }

    

    // Smart Regex Search
    searchTransactions(query) {
        let filtered = this.transactions;
        
        if (query.trim()) {
            try {
                // Check if query looks like a regex pattern
                if (query.startsWith('/') && query.endsWith('/')) {
                    const pattern = query.slice(1, -1);
                    const regex = new RegExp(pattern, 'i');
                    filtered = this.transactions.filter(t => 
                        regex.test(t.description) || regex.test(t.category)
                    );
                } else {
                    // Simple text search
                    filtered = this.transactions.filter(t => 
                        t.description.toLowerCase().includes(query.toLowerCase()) ||
                        t.category.toLowerCase().includes(query.toLowerCase())
                    );
                }
            } catch (e) {
                // If regex is invalid, fall back to simple search
                filtered = this.transactions.filter(t => 
                    t.description.toLowerCase().includes(query.toLowerCase())
                );
            }
        }
        
        this.renderTransactions(filtered);
    }

    // Intelligent Budget Assistant
    generateBudgetTips() {
        const tipsEl = document.getElementById('budget-tips');
        if (this.transactions.length === 0) {
            tipsEl.innerHTML = '<p>Add your first transaction to get personalized tips!</p>';
            return;
        }

        const monthlySpent = this.getMonthlySpending();
        const remaining = this.monthlyBudget - monthlySpent;
        const dailyBudget = remaining / new Date().getDate();

        let tips = [];
        
        if (monthlySpent > this.monthlyBudget) {
            tips.push(' You\'ve exceeded your monthly budget!');
            tips.push('Consider cutting back on dining out this week.');
        } else if (monthlySpent > this.monthlyBudget * 0.8) {
            tips.push(' Close to budget limit - be careful with spending');
            tips.push(` You can spend $${dailyBudget.toFixed(2)} per day to stay on track`);
        } else {
            tips.push(' Great job staying within budget!');
            tips.push(` You have $${remaining.toFixed(2)} remaining this month`);
        }

        // Analyze spending patterns
        const foodSpent = this.transactions
            .filter(t => t.category === 'Food')
            .reduce((sum, t) => sum + t.amount, 0);

        if (foodSpent > this.monthlyBudget * 0.3) {
            tips.push('High food spending - consider meal prepping');
        }

        tipsEl.innerHTML = tips.map(tip => `<p>${tip}</p>`).join('');
    }

    getMonthlySpending() {
        const currentMonth = new Date().getMonth();
        return this.transactions
            .filter(t => new Date(t.date).getMonth() === currentMonth)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    render() {
        // Only render if we're on the transactions page
        if (this.currentPage === 'transactions') {
            this.renderTransactions(this.transactions);
        }
        
        // Always update dashboard data
        this.updateDashboard();
        this.generateBudgetTips();
    }
renderTransactions(transactions) {
    const container = document.getElementById('transactions-list');
    
    if (transactions.length === 0) {
        container.innerHTML = '<p class="empty-state">No transactions found</p>';
        return;
    }

    container.innerHTML = transactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="transaction-desc">${transaction.description}</div>
                <div class="transaction-meta">
                    ${transaction.category} • ${new Date(transaction.date).toLocaleDateString()}
                </div>
            </div>
            <div class="transaction-amount">$${transaction.amount.toFixed(2)}</div>
            <div class="transaction-actions">
                <button class="edit-btn" onclick="tracker.startEdit('${transaction.id}')">Edit</button>
                <button class="delete-btn" onclick="tracker.deleteTransaction('${transaction.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}
validateAllFields(desc, amount, category, date) {
    let isValid = true;
    
    // Rule 1: Description - no leading/trailing spaces
    if (!/^\S(?:.*\S)?$/.test(desc)) {
        this.showFieldError('description', 'No leading or trailing spaces allowed');
        isValid = false;
    }
    
    // Rule 2: Amount - proper currency format
    if (!/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(amount)) {
        this.showFieldError('amount', 'Must be positive number with up to 2 decimal places');
        isValid = false;
    }
    
    // Rule 3: Date - YYYY-MM-DD format
    if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date)) {
        this.showFieldError('date', 'Must be valid date in YYYY-MM-DD format');
        isValid = false;
    }
    
    // Rule 4: Category - letters, spaces, hyphens
    if (!/^[A-Za-z]+(?:[ -][A-Za-z]+)*$/.test(category)) {
        this.showFieldError('category', 'Only letters, spaces and hyphens allowed');
        isValid = false;
    }
    
    // Advanced Rule: Duplicate words in description
    if (/\b(\w+)\s+\1\b/i.test(desc)) {
        this.showFieldError('description', 'Duplicate words detected');
        isValid = false;
    }
    
    return isValid;
}

showFieldError(field, message) {
    const errorEl = document.getElementById(`${field}-error`);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
    }
}

    updateDashboard() {
        const total = this.transactions.reduce((sum, t) => sum + t.amount, 0);
        const monthly = this.getMonthlySpending();
        
        // Find top category
        const categories = {};
        this.transactions.forEach(t => {
            categories[t.category] = (categories[t.category] || 0) + t.amount;
        });
        const topCategory = Object.keys(categories).reduce((a, b) => 
            categories[a] > categories[b] ? a : b, 'None'
        );

        document.getElementById('total-balance').textContent = `$${total.toFixed(2)}`;
        document.getElementById('monthly-spent').textContent = `$${monthly.toFixed(2)}`;
        document.getElementById('top-category').textContent = topCategory;
    }

    showFeedback(message, type) {
        const feedback = document.getElementById('form-feedback');
        feedback.textContent = message;
        feedback.className = type === 'success' ? 'success' : 'error-message';
        feedback.style.display = 'block';
        
        setTimeout(() => {
            feedback.style.display = 'none';
        }, 3000);
    }

    setTodayDate() {
        document.getElementById('date').value = new Date().toISOString().split('T')[0];
    }

    // Data persistence
    saveData() {
        localStorage.setItem('financeData', JSON.stringify(this.transactions));
    }

    loadData() {
        const data = localStorage.getItem('financeData');
        return data ? JSON.parse(data) : [];
    }

    exportData() {
        const dataStr = JSON.stringify(this.transactions, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'student-finance-data.json';
        a.click();
        URL.revokeObjectURL(url);
        this.showFeedback('Data exported successfully!', 'success');
    }

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    this.transactions = data;
                    this.saveData();
                    this.render();
                    this.showFeedback('Data imported successfully!', 'success');
                } catch (err) {
                    this.showFeedback('Invalid file format', 'error');
                }
            };
            reader.readAsText(file);
        };
        input.click();
    }



}

// Global functions for buttons
function updateBudget() {
    const budget = document.getElementById('monthly-budget').value;
    if (budget) {
        tracker.monthlyBudget = parseFloat(budget);
        tracker.generateBudgetTips();
        tracker.showFeedback('Budget updated!', 'success');
    }
}

function exportData() {
    tracker.exportData();
}

function importData() {
    tracker.importData();
}

// Initialize app
const tracker = new FinanceTracker();