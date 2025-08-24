export class DashboardModule {
    constructor(app) {
        this.app = app;
    }

    loadDashboard() {
        if (!this.app.userData) return;
        this.calculateAndDisplayMetrics();
        this.loadRecentTransactions();
        this.populateFormOptions();
    }

    calculateAndDisplayMetrics() {
        const { bankAccounts, investments, liabilities, monthlyData } = this.app.userData;

        const totalBankBalance = bankAccounts.reduce((sum, acc) => sum + acc.balance, 0);
        const totalInvestments = this.calculateTotalInvestments(investments);
        const totalAssets = totalBankBalance + totalInvestments;
        const totalLiabilities = liabilities.reduce((sum, liability) => sum + liability.amount, 0);
        const netWorth = totalAssets - totalLiabilities;

        const netWorthElement = document.getElementById('net-worth-value');
        const totalAssetsElement = document.getElementById('total-assets');
        const totalLiabilitiesElement = document.getElementById('total-liabilities');

        if (netWorthElement) netWorthElement.textContent = this.app.utils.formatCurrency(netWorth);
        if (totalAssetsElement) totalAssetsElement.textContent = this.app.utils.formatCurrency(totalAssets);
        if (totalLiabilitiesElement) totalLiabilitiesElement.textContent = this.app.utils.formatCurrency(totalLiabilities);

        const currentMonth = monthlyData[monthlyData.length - 1];
        const previousMonth = monthlyData[monthlyData.length - 2];
        if (currentMonth && previousMonth) {
            const change = currentMonth.netWorth - previousMonth.netWorth;
            const changeElement = document.getElementById('net-worth-change');
            if (changeElement) {
                changeElement.textContent = `${change > 0 ? '+' : ''}${this.app.utils.formatCurrency(change)}`;
                changeElement.className = `metric-change ${change > 0 ? 'positive' : 'negative'}`;
            }
        }
    }

    calculateTotalInvestments(investments) {
        let total = 0;
        total += investments.stocks.reduce((sum, stock) => sum + stock.totalValue, 0);
        total += investments.gold.reduce((sum, gold) => sum + gold.totalValue, 0);
        total += investments.silver.reduce((sum, silver) => sum + silver.totalValue, 0);
        total += investments.mutualFunds.reduce((sum, mf) => sum + mf.totalValue, 0);
        return total;
    }

    loadRecentTransactions() {
        const transactionsList = document.getElementById('recent-transactions-list');
        if (!transactionsList) return;

        const recentTransactions = this.app.userData.transactions
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);

        if (recentTransactions.length === 0) {
            transactionsList.innerHTML = `
                <div class="empty-state">
                    <h3>No transactions yet</h3>
                    <p>Add your first transaction to get started</p>
                </div>
            `;
            return;
        }

        transactionsList.innerHTML = recentTransactions.map(transaction => {
            const accountName = this.app.userData.bankAccounts.find(acc => acc.id === transaction.account)?.name || 'Unknown Account';
            return `
                <div class="transaction-item">
                    <div class="transaction-info">
                        <h4>${transaction.description}</h4>
                        <p>${transaction.category} • ${accountName} • ${this.app.utils.formatDate(transaction.date)}</p>
                    </div>
                    <div class="transaction-amount ${transaction.type}">
                        ${transaction.amount > 0 ? '+' : ''}${this.app.utils.formatCurrency(Math.abs(transaction.amount))}
                    </div>
                </div>
            `;
        }).join('');
    }

    populateFormOptions() {
        const categorySelects = document.querySelectorAll('#transaction-category, #category-filter');
        categorySelects.forEach(select => {
            if (select) {
                const currentValue = select.value;
                select.innerHTML = '<option value="">Select Category</option>' +
                    this.app.userData.categories.map(cat =>
                        `<option value="${cat.name}"${currentValue === cat.name ? ' selected' : ''}>${cat.icon} ${cat.name}</option>`
                    ).join('');
            }
        });

        const accountSelects = document.querySelectorAll('#transaction-account, #account-filter');
        accountSelects.forEach(select => {
            if (select) {
                const currentValue = select.value;
                select.innerHTML = '<option value="">Select Account</option>' +
                    this.app.userData.bankAccounts.map(account =>
                        `<option value="${account.id}"${currentValue === account.id ? ' selected' : ''}>${account.name}</option>`
                    ).join('');
            }
        });
    }

    calculateAndDisplayMetrics() {
        const { bankAccounts, investments, liabilities, monthlyData } = this.app.userData;

        const totalBankBalance = bankAccounts.reduce((sum, acc) => sum + acc.balance, 0);
        const totalInvestments = this.calculateTotalInvestments(investments);
        const totalAssets = totalBankBalance + totalInvestments;
        
        // Consider only open liabilities in total liabilities
        const totalLiabilities = liabilities
            .filter(l => l.status === 'open')
            .reduce((sum, liability) => sum + liability.amount, 0);
        
        const netWorth = totalAssets - totalLiabilities;

        const netWorthElement = document.getElementById('net-worth-value');
        const totalAssetsElement = document.getElementById('total-assets');
        const totalLiabilitiesElement = document.getElementById('total-liabilities');

        if (netWorthElement) netWorthElement.textContent = this.app.utils.formatCurrency(netWorth);
        if (totalAssetsElement) totalAssetsElement.textContent = this.app.utils.formatCurrency(totalAssets);
        if (totalLiabilitiesElement) totalLiabilitiesElement.textContent = this.app.utils.formatCurrency(totalLiabilities);
    }
}
