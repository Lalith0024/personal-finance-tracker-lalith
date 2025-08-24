export class AuthModule {
    constructor(app) {
        this.app = app;
    }

    setupEventListeners() {
        document.querySelectorAll('.key-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const key = e.target.getAttribute('data-key');
                if (key) {
                    this.addPinDigit(key);
                }
            });
        });

        const resetBtn = document.getElementById('reset-pin');
        const deleteBtn = document.getElementById('delete-key');
        if (resetBtn) {
            resetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.resetPin();
            });
        }
        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.deletePinDigit();
            });
        }

        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.logout();
            });
        }
    }

    addPinDigit(digit) {
        if (this.app.currentPin.length < 4) {
            this.app.currentPin += digit;
            this.updatePinDisplay();
            if (this.app.currentPin.length === 4) {
                setTimeout(() => {
                    this.validatePin();
                }, 200);
            }
        }
    }

    deletePinDigit() {
        if (this.app.currentPin.length > 0) {
            this.app.currentPin = this.app.currentPin.slice(0, -1);
            this.updatePinDisplay();
        }
    }

    resetPin() {
        this.app.currentPin = '';
        this.updatePinDisplay();
    }

    updatePinDisplay() {
        for (let i = 1; i <= 4; i++) {
            const dot = document.getElementById(`dot${i}`);
            if (dot) {
                if (i <= this.app.currentPin.length) {
                    dot.classList.add('filled');
                } else {
                    dot.classList.remove('filled');
                }
            }
        }
    }

    validatePin() {
        if (this.app.currentPin.length !== 4) return;
        if (this.app.currentPin === this.app.userData.user.pin) {
            this.app.isAuthenticated = true;
            this.showMainApp();
            this.startSession();
        } else {
            this.showPinError();
            setTimeout(() => {
                this.resetPin();
            }, 500);
        }
    }

    showPinError() {
        const authContainer = document.querySelector('.auth-container');
        if (authContainer) {
            authContainer.classList.add('shake');
            setTimeout(() => {
                authContainer.classList.remove('shake');
            }, 500);
        }
    }

    showAuthScreen() {
        const authScreen = document.getElementById('auth-screen');
        const mainApp = document.getElementById('main-app');
        if (authScreen) authScreen.classList.remove('hidden');
        if (mainApp) mainApp.classList.add('hidden');
        this.resetPin();
        this.app.isAuthenticated = false;
    }

    showMainApp() {
        const authScreen = document.getElementById('auth-screen');
        const mainApp = document.getElementById('main-app');
        if (authScreen) authScreen.classList.add('hidden');
        if (mainApp) mainApp.classList.remove('hidden');
        this.app.navigation.showSection('dashboard');
        this.updateLastLogin();
    }

    startSession() {
        this.resetSessionTimeout();
        document.addEventListener('click', () => this.resetSessionTimeout());
        document.addEventListener('keypress', () => this.resetSessionTimeout());
    }

    resetSessionTimeout() {
        if (this.app.sessionTimeout) {
            clearTimeout(this.app.sessionTimeout);
        }
        this.app.sessionTimeout = setTimeout(() => {
            this.logout();
        }, 30 * 60 * 1000);
    }

    logout() {
        this.app.isAuthenticated = false;
        this.app.currentPin = '';
        this.app.currentSection = 'dashboard';
        if (this.app.sessionTimeout) {
            clearTimeout(this.app.sessionTimeout);
        }
        this.showAuthScreen();
    }

    updateLastLogin() {
        const lastLoginElement = document.getElementById('last-login-time');
        if (lastLoginElement) {
            const now = new Date();
            lastLoginElement.textContent = now.toLocaleString();
        }
    }
}
