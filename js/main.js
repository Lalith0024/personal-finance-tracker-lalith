import { AuthModule } from './modules/auth.js';
import { NavigationModule } from './modules/navigation.js';
import { DashboardModule } from './modules/dashboard.js';
import { TransactionModule } from './modules/transactions.js';
import { InvestmentModule } from './modules/investments.js';
import { AccountModule } from './modules/accounts.js';
import { AnalyticsModule } from './modules/analytics.js';
import { ProfileModule } from './modules/profile.js';
import { ModalModule } from './modules/modals.js';
import { Utils } from './modules/utils.js';
import { LiabilitiesModule } from './modules/liabilities.js';

class FinanceTracker {
    constructor() {
        this.isAuthenticated = false;
        this.currentPin = '';
        this.userData = null;
        this.liabilities = new LiabilitiesModule(this);
        this.currentSection = 'dashboard';
        this.sessionTimeout = null;
        this.editingItem = null;
        this.currentInvestmentTab = 'stocks';
        this.confirmCallback = null;

        // Initialize with application data
        this.userData = {
            user: {
                name: "Aditya J P",
                pin: "1234",
                email: "aditya.jp@example.com",
                phone: "+91 9876543210"
            },
            bankAccounts: [
                {
                    id: "acc1",
                    name: "HDFC Bank - Savings",
                    accountNumber: "50100123456789",
                    maskedNumber: "****1234",
                    balance: 125000,
                    type: "Savings",
                    branch: "Mumbai Main",
                    ifsc: "HDFC0000001"
                },
                {
                    id: "acc2",
                    name: "SBI - Current",
                    accountNumber: "30429876543210",
                    maskedNumber: "****5678",
                    balance: 85000,
                    type: "Current",
                    branch: "Delhi Branch",
                    ifsc: "SBIN0000001"
                },
                {
                    id: "acc3",
                    name: "ICICI Bank - Salary",
                    accountNumber: "60012345678901",
                    maskedNumber: "****8901",
                    balance: 45000,
                    type: "Salary",
                    branch: "Bangalore",
                    ifsc: "ICIC0000001"
                }
            ],
            investments: {
                stocks: [
                    {
                        id: "stock1",
                        symbol: "RELIANCE",
                        name: "Reliance Industries Ltd",
                        shares: 50,
                        avgPrice: 2450,
                        currentPrice: 2520,
                        totalValue: 126000,
                        sector: "Energy",
                        exchange: "NSE"
                    },
                    {
                        id: "stock2",
                        symbol: "TCS",
                        name: "Tata Consultancy Services",
                        shares: 25,
                        avgPrice: 3200,
                        currentPrice: 3350,
                        totalValue: 83750,
                        sector: "IT",
                        exchange: "NSE"
                    },
                    {
                        id: "stock3",
                        symbol: "INFY",
                        name: "Infosys Limited",
                        shares: 30,
                        avgPrice: 1450,
                        currentPrice: 1520,
                        totalValue: 45600,
                        sector: "IT",
                        exchange: "NSE"
                    }
                ],
                gold: [
                    {
                        id: "gold1",
                        type: "Physical Gold",
                        quantity: 15,
                        units: "grams",
                        avgPrice: 5200,
                        currentPrice: 5450,
                        totalValue: 81750,
                        purity: "24K"
                    },
                    {
                        id: "gold2",
                        type: "Gold ETF",
                        quantity: 100,
                        units: "units",
                        avgPrice: 52,
                        currentPrice: 54.5,
                        totalValue: 5450,
                        purity: "24K"
                    }
                ],
                silver: [
                    {
                        id: "silver1",
                        type: "Physical Silver",
                        quantity: 100,
                        units: "grams",
                        avgPrice: 68,
                        currentPrice: 72,
                        totalValue: 7200,
                        purity: "999"
                    },
                    {
                        id: "silver2",
                        type: "Silver ETF",
                        quantity: 50,
                        units: "units",
                        avgPrice: 45,
                        currentPrice: 48,
                        totalValue: 2400,
                        purity: "999"
                    }
                ],
                mutualFunds: [
                    {
                        id: "mf1",
                        name: "SBI Blue Chip Fund",
                        units: 500,
                        nav: 65.45,
                        totalValue: 32725,
                        category: "Large Cap",
                        aum: "15000 Cr"
                    },
                    {
                        id: "mf2",
                        name: "HDFC Top 100 Fund",
                        units: 300,
                        nav: 115.30,
                        totalValue: 34590,
                        category: "Large Cap",
                        aum: "12000 Cr"
                    },
                    {
                        id: "mf3",
                        name: "Axis Small Cap Fund",
                        units: 200,
                        nav: 85.20,
                        totalValue: 17040,
                        category: "Small Cap",
                        aum: "8000 Cr"
                    }
                ]
            },
            liabilities: [
                {
                    id: "loan1",
                    type: "Home Loan",
                    amount: 850000,
                    bank: "HDFC Bank",
                    interestRate: 8.5,
                    tenure: 20,
                    emi: 7200,
                    status: "open"
                },
                {
                    id: "loan2",
                    type: "Credit Card",
                    amount: 25000,
                    bank: "SBI Card",
                    interestRate: 42,
                    minPayment: 1250,
                    status :"closed"
                },
                {
                    id: "loan3",
                    type: "Personal Loan",
                    amount: 150000,
                    bank: "ICICI Bank",
                    interestRate: 12,
                    tenure: 5,
                    emi: 3336,
                    status: "open"
                }
            ],
            transactions: [
                {
                    id: "txn1",
                    date: "2025-08-17",
                    description: "Grocery Shopping - BigBazar",
                    amount: -3500,
                    category: "Food & Dining",
                    account: "acc1",
                    type: "expense"
                },
                {
                    id: "txn2",
                    date: "2025-08-16",
                    description: "Salary Credit",
                    amount: 85000,
                    category: "Income",
                    account: "acc1",
                    type: "income"
                },
                {
                    id: "txn3",
                    date: "2025-08-15",
                    description: "Fuel - Indian Oil",
                    amount: -2000,
                    category: "Transportation",
                    account: "acc1",
                    type: "expense"
                },
                {
                    id: "txn4",
                    date: "2025-08-14",
                    description: "Movie Tickets - PVR",
                    amount: -800,
                    category: "Entertainment",
                    account: "acc2",
                    type: "expense"
                },
                {
                    id: "txn5",
                    date: "2025-08-13",
                    description: "Medical Checkup",
                    amount: -2500,
                    category: "Healthcare",
                    account: "acc1",
                    type: "expense"
                },
                {
                    id: "txn6",
                    date: "2025-08-12",
                    description: "Freelance Payment",
                    amount: 15000,
                    category: "Income",
                    account: "acc3",
                    type: "income"
                },
                {
                    id: "txn7",
                    date: "2025-08-11",
                    description: "Online Shopping - Amazon",
                    amount: -4500,
                    category: "Shopping",
                    account: "acc2",
                    type: "expense"
                },
                {
                    id: "txn8",
                    date: "2025-08-10",
                    description: "Electricity Bill",
                    amount: -1800,
                    category: "Bills & Utilities",
                    account: "acc1",
                    type: "expense"
                }
            ],
            monthlyData: [
                {"month": "Aug 2024", "netWorth": 425000, "assets": 550000, "liabilities": 925000},
                {"month": "Sep 2024", "netWorth": 445000, "assets": 570000, "liabilities": 920000},
                {"month": "Oct 2024", "netWorth": 465000, "assets": 590000, "liabilities": 915000},
                {"month": "Nov 2024", "netWorth": 485000, "assets": 610000, "liabilities": 910000},
                {"month": "Dec 2024", "netWorth": 505000, "assets": 630000, "liabilities": 905000},
                {"month": "Jan 2025", "netWorth": 525000, "assets": 650000, "liabilities": 900000},
                {"month": "Feb 2025", "netWorth": 545000, "assets": 670000, "liabilities": 895000},
                {"month": "Mar 2025", "netWorth": 565000, "assets": 690000, "liabilities": 890000},
                {"month": "Apr 2025", "netWorth": 585000, "assets": 710000, "liabilities": 885000},
                {"month": "May 2025", "netWorth": 605000, "assets": 730000, "liabilities": 880000},
                {"month": "Jun 2025", "netWorth": 625000, "assets": 750000, "liabilities": 875000},
                {"month": "Jul 2025", "netWorth": 645000, "assets": 770000, "liabilities": 870000}
            ],
            categories: [
                {"id": "cat1", "name": "Food & Dining", "type": "expense", "icon": "🍽️"},
                {"id": "cat2", "name": "Transportation", "type": "expense", "icon": "🚗"},
                {"id": "cat3", "name": "Shopping", "type": "expense", "icon": "🛒"},
                {"id": "cat4", "name": "Entertainment", "type": "expense", "icon": "🎬"},
                {"id": "cat5", "name": "Healthcare", "type": "expense", "icon": "⚕️"},
                {"id": "cat6", "name": "Bills & Utilities", "type": "expense", "icon": "💡"},
                {"id": "cat7", "name": "Education", "type": "expense", "icon": "📚"},
                {"id": "cat8", "name": "Travel", "type": "expense", "icon": "✈️"},
                {"id": "cat9", "name": "Personal Care", "type": "expense", "icon": "💄"},
                {"id": "cat10", "name": "Income", "type": "income", "icon": "💰"},
                {"id": "cat11", "name": "Investment", "type": "income", "icon": "📈"},
                {"id": "cat12", "name": "Other", "type": "both", "icon": "📝"}
            ]
        };

        // Initialize modules
        this.utils = new Utils();
        this.auth = new AuthModule(this);
        this.navigation = new NavigationModule(this);
        this.dashboard = new DashboardModule(this);
        this.transactions = new TransactionModule(this);
        this.liabilities = new LiabilitiesModule(this);
        this.investments = new InvestmentModule(this);
        this.accounts = new AccountModule(this);
        this.analytics = new AnalyticsModule(this);
        this.profile = new ProfileModule(this);
        this.modals = new ModalModule(this);

        this.init();
    }

    init() {
        window.app = this; // Global access for onclick handlers
        this.setupEventListeners();
        this.auth.showAuthScreen();
    }

    setupEventListeners() {
        this.auth.setupEventListeners();
        this.navigation.setupEventListeners();
        this.transactions.setupEventListeners();
        this.investments.setupEventListeners();
        this.accounts.setupEventListeners();
        this.analytics.setupEventListeners();
        this.profile.setupEventListeners();
        this.modals.setupEventListeners();
        this.liabilities.setupEventListeners();
    }

    // Delegate methods to appropriate modules
    addPinDigit(digit) { this.auth.addPinDigit(digit); }
    deletePinDigit() { this.auth.deletePinDigit(); }
    resetPin() { this.auth.resetPin(); }
    logout() { this.auth.logout(); }
    showSection(section) { this.navigation.showSection(section); }
    showInvestmentTab(tab) { this.investments.showInvestmentTab(tab); }
}

// Initialize the app
new FinanceTracker();
