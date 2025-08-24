export class NavigationModule {
    constructor(app) {
        this.app = app;
    }

    setupEventListeners() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const section = e.currentTarget.getAttribute('data-section');
                if (section) {
                    this.showSection(section);
                }
            });
        });

        const sidebarToggle = document.getElementById('sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleSidebar();
            });
        }

        const mobileMenuBtn = document.getElementById('mobile-menu-btn');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleMobileSidebar();
            });
        }
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.classList.toggle('collapsed');
        }
    }

    toggleMobileSidebar() {
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.classList.toggle('mobile-open');
        }
    }

    showSection(section) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        const activeLink = document.querySelector(`[data-section="${section}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        document.querySelectorAll('.content-section').forEach(sec => {
            sec.classList.remove('active');
        });
        const activeSection = document.getElementById(`${section}-section`);
        if (activeSection) {
            activeSection.classList.add('active');
        }

        const titles = {
            dashboard: 'Dashboard',
            transactions: 'Transactions',
            investments: 'Investments',
            accounts: 'Bank Accounts',
            liabilities: 'Liabilities',
            analytics: 'Analytics',
            profile: 'Profile & Settings'
        };
        const pageTitle = document.getElementById('page-title');
        if (pageTitle) {
            pageTitle.textContent = titles[section] || 'Dashboard';
        }
        
        this.app.currentSection = section;

        switch (section) {
            case 'dashboard':
                this.app.dashboard.loadDashboard();
                break;
            case 'transactions':
                this.app.transactions.loadTransactions();
                break;
            case 'investments':
                this.app.investments.loadInvestments();
                break;
            case 'accounts':
                this.app.accounts.loadAccounts();
                break;
            case 'analytics':
                this.app.analytics.loadAnalytics();
                break;
            case 'liabilities':
                this.app.liabilities.loadLiabilities();
                break;
            case 'profile':
                this.app.profile.loadProfile();
                break;
        }

        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.classList.remove('mobile-open');
        }
    }
}
