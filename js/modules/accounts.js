export class AccountModule {
    constructor(app) {
        this.app = app;
    }

    setupEventListeners() {
        const accountForm = document.getElementById('account-form');
        if (accountForm) {
            accountForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitAccount();
            });
        }
    }

    loadAccounts() {
        this.displayAccounts();
    }

    displayAccounts() {
        const accountsGrid = document.getElementById('accounts-grid');
        if (!accountsGrid) return;

        const accounts = this.app.userData.bankAccounts;

        if (accounts.length === 0) {
            accountsGrid.innerHTML = `
                <div class="empty-state">
                    <h3>Add your first bank account</h3>
                </div>
            `;
            return;
        }

        accountsGrid.innerHTML = accounts.map(account => `
            <div class="card account-card" data-id="${account.id}">
                <div class="card__body">
                    <div class="account-actions">
                        <button class="action-btn-sm edit" onclick="app.accounts.editAccount('${account.id}')">Edit</button>
                        <button class="action-btn-sm delete" onclick="app.accounts.deleteAccount('${account.id}')">Delete</button>
                    </div>
                    
                    <div class="account-info">
                        <h3>${account.name}</h3>
                        <p>${account.type} Account • ${account.maskedNumber}</p>
                    </div>
                    
                    <div class="account-balance">
                        ${this.app.utils.formatCurrency(account.balance)}
                    </div>
                    
                    <div class="account-details">
                        <p><strong>Branch:</strong> ${account.branch}</p>
                        <p><strong>IFSC:</strong> ${account.ifsc}</p>
                    </div>
                </div>
            </div>
        `).join('');
    }

    submitAccount() {
        const formData = {
            name: document.getElementById('account-name').value,
            accountNumber: document.getElementById('account-number').value,
            type: document.getElementById('account-type-select').value,
            balance: parseFloat(document.getElementById('account-balance').value),
            branch: document.getElementById('account-branch').value,
            ifsc: document.getElementById('account-ifsc').value
        };

        if (!formData.name || !formData.accountNumber || !formData.type ||
            isNaN(formData.balance) || !formData.branch || !formData.ifsc) {
            alert('Please fill in all fields');
            return;
        }

        const maskedNumber = '****' + formData.accountNumber.slice(-4);

        if (this.app.editingItem) {
            const account = this.app.userData.bankAccounts.find(acc => acc.id === this.app.editingItem);
            if (account) {
                account.name = formData.name;
                account.accountNumber = formData.accountNumber;
                account.maskedNumber = maskedNumber;
                account.type = formData.type;
                account.balance = formData.balance;
                account.branch = formData.branch;
                account.ifsc = formData.ifsc;
            }
            this.app.editingItem = null;
        } else {
            const newAccount = {
                id: this.app.utils.generateId('acc'),
                ...formData,
                maskedNumber
            };
            this.app.userData.bankAccounts.push(newAccount);
        }

        this.displayAccounts();
        this.app.dashboard.calculateAndDisplayMetrics();
        this.app.dashboard.populateFormOptions();

        this.app.modals.hideModal('account-modal');
        document.getElementById('account-form').reset();
    }

    editAccount(id) {
        const account = this.app.userData.bankAccounts.find(acc => acc.id === id);
        if (!account) return;

        this.app.editingItem = id;

        document.getElementById('account-name').value = account.name;
        document.getElementById('account-number').value = account.accountNumber;
        document.getElementById('account-type-select').value = account.type;
        document.getElementById('account-balance').value = account.balance;
        document.getElementById('account-branch').value = account.branch;
        document.getElementById('account-ifsc').value = account.ifsc;

        document.getElementById('account-modal-title').textContent = 'Edit Account';

        this.app.modals.showModal('account-modal');
    }

    deleteAccount(id) {
        const hasTransactions = this.app.userData.transactions.some(txn => txn.account === id);

        if (hasTransactions) {
            alert('Cannot delete account with existing transactions. Please delete transactions first.');
            return;
        }

        this.app.modals.showConfirmModal(
            'Are you sure you want to delete this account?',
            () => {
                const accountIndex = this.app.userData.bankAccounts.findIndex(acc => acc.id === id);
                if (accountIndex !== -1) {
                    this.app.userData.bankAccounts.splice(accountIndex, 1);
                    this.displayAccounts();
                    this.app.dashboard.calculateAndDisplayMetrics();
                    this.app.dashboard.populateFormOptions();
                }
            }
        );
    }
}
