export class TransactionModule {
    constructor(app) {
        this.app = app;
    }

    setupEventListeners() {
        const transactionForm = document.getElementById('transaction-form');
        if (transactionForm) {
            transactionForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitTransaction();
            });
        }

        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => {
                this.filterTransactions();
            });
        }

        const accountFilter = document.getElementById('account-filter');
        if (accountFilter) {
            accountFilter.addEventListener('change', () => {
                this.filterTransactions();
            });
        }

        const searchFilter = document.getElementById('search-filter');
        if (searchFilter) {
            searchFilter.addEventListener('input', () => {
                this.filterTransactions();
            });
        }
    }

    loadTransactions() {
        this.displayTransactions();
        this.app.dashboard.populateFormOptions();
    }

    displayTransactions(filteredTransactions = null) {
        const transactionsList = document.getElementById('transactions-list');
        if (!transactionsList) return;

        const transactions = filteredTransactions || this.app.userData.transactions;
        const sortedTransactions = transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        if (sortedTransactions.length === 0) {
            transactionsList.innerHTML = `
                <div class="empty-state">
                    <h3>No transactions found</h3>
                    <p>Try adjusting your filters or add a new transaction</p>
                </div>
            `;
            return;
        }

        transactionsList.innerHTML = sortedTransactions.map(transaction => {
            const accountName = this.app.userData.bankAccounts.find(acc => acc.id === transaction.account)?.name || 'Unknown Account';
            return `
                <div class="transaction-item" data-id="${transaction.id}">
                    <div class="transaction-info">
                        <h4>${transaction.description}</h4>
                        <p>${transaction.category} • ${accountName} • ${this.app.utils.formatDate(transaction.date)}</p>
                    </div>
                    <div class="transaction-amount ${transaction.type}">
                        ${transaction.amount > 0 ? '+' : ''}${this.app.utils.formatCurrency(Math.abs(transaction.amount))}
                    </div>
                    <div class="transaction-actions">
                        <button class="action-btn-sm edit" onclick="app.transactions.editTransaction('${transaction.id}')">Edit</button>
                        <button class="action-btn-sm delete" onclick="app.transactions.deleteTransaction('${transaction.id}')">Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    filterTransactions() {
        const categoryFilter = document.getElementById('category-filter')?.value;
        const accountFilter = document.getElementById('account-filter')?.value;
        const searchFilter = document.getElementById('search-filter')?.value.toLowerCase();

        let filteredTransactions = this.app.userData.transactions;

        if (categoryFilter) {
            filteredTransactions = filteredTransactions.filter(t => t.category === categoryFilter);
        }

        if (accountFilter) {
            filteredTransactions = filteredTransactions.filter(t => t.account === accountFilter);
        }

        if (searchFilter) {
            filteredTransactions = filteredTransactions.filter(t =>
                t.description.toLowerCase().includes(searchFilter) ||
                t.category.toLowerCase().includes(searchFilter)
            );
        }

        this.displayTransactions(filteredTransactions);
    }

    submitTransaction() {
        const formData = {
            type: document.getElementById('transaction-type').value,
            description: document.getElementById('transaction-description').value,
            amount: parseFloat(document.getElementById('transaction-amount').value),
            category: document.getElementById('transaction-category').value,
            account: document.getElementById('transaction-account').value,
            date: document.getElementById('transaction-date').value
        };

        if (!formData.type || !formData.description || !formData.amount || !formData.category || !formData.account || !formData.date) {
            alert('Please fill in all fields');
            return;
        }

        const amount = formData.type === 'expense' ? -Math.abs(formData.amount) : Math.abs(formData.amount);

        if (this.app.editingItem) {
            const transaction = this.app.userData.transactions.find(t => t.id === this.app.editingItem);
            if (transaction) {
                const oldAmount = transaction.amount;
                this.updateAccountBalance(transaction.account, -oldAmount);
                
                transaction.type = formData.type;
                transaction.description = formData.description;
                transaction.amount = amount;
                transaction.category = formData.category;
                transaction.account = formData.account;
                transaction.date = formData.date;
                
                this.updateAccountBalance(formData.account, amount);
            }
            this.app.editingItem = null;
        } else {
            const newTransaction = {
                id: this.app.utils.generateId('txn'),
                ...formData,
                amount: amount
            };
            this.app.userData.transactions.push(newTransaction);
            this.updateAccountBalance(formData.account, amount);
        }

        this.displayTransactions();
        this.app.dashboard.calculateAndDisplayMetrics();
        this.app.dashboard.loadRecentTransactions();

        this.app.modals.hideModal('transaction-modal');
        document.getElementById('transaction-form').reset();
    }

    updateAccountBalance(accountId, amount) {
        const account = this.app.userData.bankAccounts.find(acc => acc.id === accountId);
        if (account) {
            account.balance += amount;
        }
    }

    editTransaction(id) {
        const transaction = this.app.userData.transactions.find(t => t.id === id);
        if (!transaction) return;

        this.app.editingItem = id;

        document.getElementById('transaction-type').value = transaction.type;
        document.getElementById('transaction-description').value = transaction.description;
        document.getElementById('transaction-amount').value = Math.abs(transaction.amount);
        document.getElementById('transaction-category').value = transaction.category;
        document.getElementById('transaction-account').value = transaction.account;
        document.getElementById('transaction-date').value = transaction.date;

        document.getElementById('transaction-modal-title').textContent = 'Edit Transaction';
        this.app.modals.showModal('transaction-modal');
    }

    deleteTransaction(id) {
        this.app.modals.showConfirmModal(
            'Are you sure you want to delete this transaction?',
            () => {
                const transactionIndex = this.app.userData.transactions.findIndex(t => t.id === id);
                if (transactionIndex !== -1) {
                    const transaction = this.app.userData.transactions[transactionIndex];
                    this.updateAccountBalance(transaction.account, -transaction.amount);
                    this.app.userData.transactions.splice(transactionIndex, 1);
                    this.displayTransactions();
                    this.app.dashboard.calculateAndDisplayMetrics();
                    this.app.dashboard.loadRecentTransactions();
                }
            }
        );
    }
}
