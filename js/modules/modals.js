export class ModalModule {
    constructor(app) {
        this.app = app;
    }

    setupEventListeners() {
        const addTransactionBtn = document.getElementById('add-transaction-btn');
        if (addTransactionBtn) {
            addTransactionBtn.addEventListener('click', () => {
                this.showTransactionModal();
            });
        }

        const quickAddBtn = document.getElementById('quick-add-btn');
        if (quickAddBtn) {
            quickAddBtn.addEventListener('click', () => {
                this.showTransactionModal();
            });
        }

        const addLiabilityBtn = document.getElementById('add-liability-btn');
        if (addLiabilityBtn) {
            addLiabilityBtn.addEventListener('click', () => {
                this.showLiabilityModal();
            });
        }

        const addInvestmentBtn = document.getElementById('add-investment-btn');
        if (addInvestmentBtn) {
            addInvestmentBtn.addEventListener('click', () => {
                this.showInvestmentModal();
            });
        }

        const addAccountBtn = document.getElementById('add-account-btn');
        if (addAccountBtn) {
            addAccountBtn.addEventListener('click', () => {
                this.showAccountModal();
            });
        }

        const changePinBtn = document.getElementById('change-pin-btn');
        if (changePinBtn) {
            changePinBtn.addEventListener('click', () => {
                this.showChangePinModal();
            });
        }

        const exportDataBtn = document.getElementById('export-data-btn');
        if (exportDataBtn) {
            exportDataBtn.addEventListener('click', () => {
                this.exportData();
            });
        }

        this.setupModalCloseListeners();

        const investmentType = document.getElementById('investment-type');
        if (investmentType) {
            investmentType.addEventListener('change', (e) => {
                this.showInvestmentFields(e.target.value);
            });
        }
    }

    setupModalCloseListeners() {
        // Transaction modal
        const closeTransactionModal = document.getElementById('close-transaction-modal');
        const cancelTransaction = document.getElementById('cancel-transaction');
        if (closeTransactionModal) closeTransactionModal.addEventListener('click', () => this.hideModal('transaction-modal'));
        if (cancelTransaction) cancelTransaction.addEventListener('click', () => this.hideModal('transaction-modal'));

        // Investment modal
        const closeInvestmentModal = document.getElementById('close-investment-modal');
        const cancelInvestment = document.getElementById('cancel-investment');
        if (closeInvestmentModal) closeInvestmentModal.addEventListener('click', () => this.hideModal('investment-modal'));
        if (cancelInvestment) cancelInvestment.addEventListener('click', () => this.hideModal('investment-modal'));

        // Account modal
        const closeAccountModal = document.getElementById('close-account-modal');
        const cancelAccount = document.getElementById('cancel-account');
        if (closeAccountModal) closeAccountModal.addEventListener('click', () => this.hideModal('account-modal'));
        if (cancelAccount) cancelAccount.addEventListener('click', () => this.hideModal('account-modal'));

        // Liabilities modal
        const closeLiabilitiesModal = document.getElementById('close-liabilities-modal');
        const cancelLiabilityBtn = document.getElementById('cancel-liability');
        if (closeLiabilitiesModal) {
            closeLiabilitiesModal.addEventListener('click', () => {
                this.app.modals.hideModal('liabilities-modal');
            });
        }
        if (cancelLiabilityBtn) {
            cancelLiabilityBtn.addEventListener('click', () => {
                this.app.modals.hideModal('liabilities-modal');
            });
        }

        // PIN modal
        const closePinModal = document.getElementById('close-pin-modal');
        const cancelPinChange = document.getElementById('cancel-pin-change');
        if (closePinModal) closePinModal.addEventListener('click', () => this.hideModal('change-pin-modal'));
        if (cancelPinChange) cancelPinChange.addEventListener('click', () => this.hideModal('change-pin-modal'));

        // Confirm modal
        const closeConfirmModal = document.getElementById('close-confirm-modal');
        const cancelConfirm = document.getElementById('cancel-confirm');
        const confirmAction = document.getElementById('confirm-action');
        if (closeConfirmModal) closeConfirmModal.addEventListener('click', () => this.hideModal('confirm-modal'));
        if (cancelConfirm) cancelConfirm.addEventListener('click', () => this.hideModal('confirm-modal'));
        if (confirmAction) {
            confirmAction.addEventListener('click', () => {
                if (this.app.confirmCallback) {
                    this.app.confirmCallback();
                    this.app.confirmCallback = null;
                }
                this.hideModal('confirm-modal');
            });
        }
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('fade-in');
            const firstInput = modal.querySelector('input, select, textarea');
            if (firstInput) setTimeout(() => firstInput.focus(), 100);
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('fade-in');
            const form = modal.querySelector('form');
            if (form) form.reset();
        }
    }

    showTransactionModal() {
        this.app.editingItem = null;
        document.getElementById('transaction-modal-title').textContent = 'Add Transaction';
        document.getElementById('transaction-date').value = new Date().toISOString().split('T')[0];
        this.app.dashboard.populateFormOptions();
        this.showModal('transaction-modal');
    }

    showLiabilitiesModal() {
        this.app.editingItem = null;
        document.getElementById('liabilities-modal-title').textContent = 'Add Liability';
        document.getElementById('liability-date').value = new Date().toISOString().split('T')[0];
        this.app.dashboard.populateFormOptions();
        this.showModal('liabilities-modal');
    }

    showInvestmentModal() {
        this.app.editingItem = null;
        document.getElementById('investment-modal-title').textContent = 'Add Investment';
        this.showModal('investment-modal');
    }

    showAccountModal() {
        this.app.editingItem = null;
        document.getElementById('account-modal-title').textContent = 'Add Account';
        this.showModal('account-modal');
    }

    showChangePinModal() {
        this.showModal('change-pin-modal');
    }

    showConfirmModal(message, callback) {
        document.getElementById('confirm-message').textContent = message;
        this.app.confirmCallback = callback;
        this.showModal('confirm-modal');
    }

    showInvestmentFields(type) {
        document.querySelectorAll('.investment-fields').forEach(field => {
            field.classList.add('hidden');
        });
        if (type) {
            const fieldGroup = document.getElementById(`${type === 'mutualFunds' ? 'mf' : type}-fields`);
            if (fieldGroup) {
                fieldGroup.classList.remove('hidden');
            }
        }
    }

    exportData() {
        const exportData = {
            transactions: this.app.userData.transactions,
            investments: this.app.userData.investments,
            accounts: this.app.userData.bankAccounts,
            liabilities: this.app.userData.liabilities
        };

        if (exportData.transactions.length > 0) {
            this.app.utils.exportToCSV(exportData.transactions, 'transactions.csv');
        }

        const jsonData = JSON.stringify(exportData, null, 2);
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'finance-data.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}
