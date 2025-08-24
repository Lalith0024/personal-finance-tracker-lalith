export class InvestmentModule {
    constructor(app) {
        this.app = app;
    }

    setupEventListeners() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const tab = e.target.getAttribute('data-tab');
                if (tab) {
                    this.showInvestmentTab(tab);
                }
            });
        });

        const investmentForm = document.getElementById('investment-form');
        if (investmentForm) {
            investmentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitInvestment();
            });
        }
    }

    loadInvestments() {
        this.displayInvestmentTab(this.app.currentInvestmentTab || 'stocks');
    }

    showInvestmentTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const activeTab = document.querySelector(`[data-tab="${tab}"]`);
        if (activeTab) activeTab.classList.add('active');

        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        const activePanel = document.getElementById(`${tab}-panel`);
        if (activePanel) activePanel.classList.add('active');

        this.app.currentInvestmentTab = tab;
        this.displayInvestmentTab(tab);
    }

    displayInvestmentTab(tab) {
        const investments = this.app.userData.investments[tab] || [];
        const listContainer = document.getElementById(`${tab === 'mutualFunds' ? 'mutual-funds' : tab}-list`);

        if (!listContainer) return;

        if (investments.length === 0) {
            listContainer.innerHTML = `
                <div class="empty-state">
                    <h3>Add your first ${tab === 'mutualFunds' ? 'mutual fund' : tab.slice(0, -1)} investment</h3>
                </div>
            `;
            return;
        }

        listContainer.innerHTML = investments.map(item => {
            const gainLoss = item.totalValue - (item.avgPrice || item.nav || 0) * (item.shares || item.units || item.quantity);
            const gainLossPercent = ((gainLoss / ((item.avgPrice || item.nav || 0) * (item.shares || item.units || item.quantity))) * 100).toFixed(2);

            return this.renderInvestmentItem(item, tab, gainLoss, gainLossPercent);
        }).join('');
    }

    renderInvestmentItem(item, tab, gainLoss, gainLossPercent) {
        switch (tab) {
            case 'stocks':
                return `
                    <div class="investment-item" data-id="${item.id}">
                        <div class="investment-info">
                            <h4>${item.symbol} - ${item.name}</h4>
                            <p>${item.shares} shares @ ₹${item.currentPrice}</p>
                        </div>
                        <div class="investment-value">
                            <div class="current-value">${this.app.utils.formatCurrency(item.totalValue)}</div>
                            <div class="gain-loss ${gainLoss >= 0 ? 'positive' : 'negative'}">
                                ${gainLoss >= 0 ? '+' : ''}${this.app.utils.formatCurrency(gainLoss)} (${gainLossPercent}%)
                            </div>
                        </div>
                        <div class="investment-actions">
                            <button class="action-btn-sm edit" onclick="app.investments.editInvestment('${item.id}', '${tab}')">Edit</button>
                            <button class="action-btn-sm delete" onclick="app.investments.deleteInvestment('${item.id}', '${tab}')">Delete</button>
                        </div>
                    </div>
                `;
            case 'gold':
            case 'silver':
                return `
                    <div class="investment-item" data-id="${item.id}">
                        <div class="investment-info">
                            <h4>${item.type}</h4>
                            <p>${item.quantity} ${item.units} @ ₹${item.currentPrice}/${item.units.slice(0, -1)}</p>
                        </div>
                        <div class="investment-value">
                            <div class="current-value">${this.app.utils.formatCurrency(item.totalValue)}</div>
                            <div class="gain-loss ${gainLoss >= 0 ? 'positive' : 'negative'}">
                                ${gainLoss >= 0 ? '+' : ''}${this.app.utils.formatCurrency(gainLoss)} (${gainLossPercent}%)
                            </div>
                        </div>
                        <div class="investment-actions">
                            <button class="action-btn-sm edit" onclick="app.investments.editInvestment('${item.id}', '${tab}')">Edit</button>
                            <button class="action-btn-sm delete" onclick="app.investments.deleteInvestment('${item.id}', '${tab}')">Delete</button>
                        </div>
                    </div>
                `;
            case 'mutualFunds':
                return `
                    <div class="investment-item" data-id="${item.id}">
                        <div class="investment-info">
                            <h4>${item.name}</h4>
                            <p>${item.units} units @ ₹${item.nav} NAV • ${item.category}</p>
                        </div>
                        <div class="investment-value">
                            <div class="current-value">${this.app.utils.formatCurrency(item.totalValue)}</div>
                            <div class="gain-loss ${gainLoss >= 0 ? 'positive' : 'negative'}">
                                ${gainLoss >= 0 ? '+' : ''}${this.app.utils.formatCurrency(gainLoss)} (${gainLossPercent}%)
                            </div>
                        </div>
                        <div class="investment-actions">
                            <button class="action-btn-sm edit" onclick="app.investments.editInvestment('${item.id}', '${tab}')">Edit</button>
                            <button class="action-btn-sm delete" onclick="app.investments.deleteInvestment('${item.id}', '${tab}')">Delete</button>
                        </div>
                    </div>
                `;
            default:
                return '';
        }
    }

    submitInvestment() {
        const investmentType = document.getElementById('investment-type').value;
        if (!investmentType) {
            alert('Please select an investment type');
            return;
        }

        const investmentData = this.collectInvestmentData(investmentType);
        if (!investmentData) return;

        if (this.app.editingItem) {
            this.updateInvestment(investmentData, investmentType);
        } else {
            this.addInvestment(investmentData, investmentType);
        }

        this.displayInvestmentTab(investmentType);
        this.app.dashboard.calculateAndDisplayMetrics();

        this.app.modals.hideModal('investment-modal');
        document.getElementById('investment-form').reset();
        this.app.modals.showInvestmentFields('');
        this.app.editingItem = null;
    }

    collectInvestmentData(type) {
        let data = { id: this.app.editingItem || this.app.utils.generateId('inv') };

        switch (type) {
            case 'stocks':
                const symbol = document.getElementById('stock-symbol').value;
                const name = document.getElementById('stock-name').value;
                const shares = parseFloat(document.getElementById('stock-shares').value);
                const price = parseFloat(document.getElementById('stock-price').value);
                if (!symbol || !name || !shares || !price) {
                    alert('Please fill in all stock fields');
                    return null;
                }
                data = {
                    ...data,
                    symbol,
                    name,
                    shares,
                    avgPrice: price,
                    currentPrice: price * (1 + (Math.random() - 0.5) * 0.1),
                    totalValue: shares * price * (1 + (Math.random() - 0.5) * 0.1),
                    sector: 'General',
                    exchange: 'NSE'
                };
                break;
            case 'gold':
            case 'silver':
                const metalType = document.getElementById(`${type}-type`).value;
                const quantity = parseFloat(document.getElementById(`${type}-quantity`).value);
                const metalPrice = parseFloat(document.getElementById(`${type}-price`).value);
                if (!metalType || !quantity || !metalPrice) {
                    alert(`Please fill in all ${type} fields`);
                    return null;
                }
                data = {
                    ...data,
                    type: metalType,
                    quantity,
                    units: metalType.includes('ETF') ? 'units' : 'grams',
                    avgPrice: metalPrice,
                    currentPrice: metalPrice * (1 + (Math.random() - 0.5) * 0.05),
                    totalValue: quantity * metalPrice * (1 + (Math.random() - 0.5) * 0.05),
                    purity: type === 'gold' ? '24K' : '999'
                };
                break;
            case 'mutualFunds':
                const fundName = document.getElementById('mf-name').value;
                const units = parseFloat(document.getElementById('mf-units').value);
                const nav = parseFloat(document.getElementById('mf-nav').value);
                if (!fundName || !units || !nav) {
                    alert('Please fill in all mutual fund fields');
                    return null;
                }
                data = {
                    ...data,
                    name: fundName,
                    units,
                    nav,
                    totalValue: units * nav,
                    category: 'Equity',
                    aum: '1000 Cr'
                };
                break;
            default:
                return null;
        }

        return data;
    }

    addInvestment(data, type) {
        if (!this.app.userData.investments[type]) {
            this.app.userData.investments[type] = [];
        }
        this.app.userData.investments[type].push(data);
    }

    updateInvestment(data, type) {
        const investments = this.app.userData.investments[type];
        const index = investments.findIndex(inv => inv.id === this.app.editingItem);
        if (index !== -1) {
            investments[index] = { ...investments[index], ...data };
        }
    }

    editInvestment(id, type) {
        const investment = this.app.userData.investments[type].find(inv => inv.id === id);
        if (!investment) return;

        this.app.editingItem = id;
        document.getElementById('investment-type').value = type;
        this.app.modals.showInvestmentFields(type);
        this.populateInvestmentForm(investment, type);
        document.getElementById('investment-modal-title').textContent = 'Edit Investment';
        this.app.modals.showModal('investment-modal');
    }

    populateInvestmentForm(investment, type) {
        switch (type) {
            case 'stocks':
                document.getElementById('stock-symbol').value = investment.symbol || '';
                document.getElementById('stock-name').value = investment.name || '';
                document.getElementById('stock-shares').value = investment.shares || '';
                document.getElementById('stock-price').value = investment.avgPrice || '';
                break;
            case 'gold':
            case 'silver':
                document.getElementById(`${type}-type`).value = investment.type || '';
                document.getElementById(`${type}-quantity`).value = investment.quantity || '';
                document.getElementById(`${type}-price`).value = investment.avgPrice || '';
                break;
            case 'mutualFunds':
                document.getElementById('mf-name').value = investment.name || '';
                document.getElementById('mf-units').value = investment.units || '';
                document.getElementById('mf-nav').value = investment.nav || '';
                break;
        }
    }

    deleteInvestment(id, type) {
        this.app.modals.showConfirmModal(
            'Are you sure you want to delete this investment?',
            () => {
                const investments = this.app.userData.investments[type];
                const index = investments.findIndex(inv => inv.id === id);
                if (index !== -1) {
                    investments.splice(index, 1);
                    this.displayInvestmentTab(type);
                    this.app.dashboard.calculateAndDisplayMetrics();
                }
            }
        );
    }
}
