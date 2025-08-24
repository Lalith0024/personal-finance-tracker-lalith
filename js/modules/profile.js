export class ProfileModule {
    constructor(app) {
        this.app = app;
    }

    setupEventListeners() {
        const changePinForm = document.getElementById('change-pin-form');
        if (changePinForm) {
            changePinForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.changePin();
            });
        }
    }

    loadProfile() {
        this.displayUserInfo();
    }

    displayUserInfo() {
        const userInfo = this.app.userData.user;
        const profileInfo = document.querySelector('.profile-info');
        
        if (profileInfo && userInfo) {
            profileInfo.innerHTML = `
                <p><strong>Name:</strong> ${userInfo.name}</p>
                <p><strong>Email:</strong> ${userInfo.email}</p>
                <p><strong>Phone:</strong> ${userInfo.phone}</p>
                <p><strong>Last Login:</strong> <span id="last-login-time">Never</span></p>
            `;
        }
    }

    changePin() {
        const currentPin = document.getElementById('current-pin').value;
        const newPin = document.getElementById('new-pin').value;
        const confirmPin = document.getElementById('confirm-pin').value;

        if (!currentPin || !newPin || !confirmPin) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        if (currentPin !== this.app.userData.user.pin) {
            this.showMessage('Current PIN is incorrect', 'error');
            return;
        }

        if (newPin !== confirmPin) {
            this.showMessage('New PIN and confirmation do not match', 'error');
            return;
        }

        if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
            this.showMessage('PIN must be exactly 4 digits', 'error');
            return;
        }

        if (newPin === currentPin) {
            this.showMessage('New PIN must be different from current PIN', 'error');
            return;
        }

        this.app.userData.user.pin = newPin;

        this.app.modals.hideModal('change-pin-modal');
        document.getElementById('change-pin-form').reset();

        this.showMessage('PIN changed successfully', 'success');
    }

    showMessage(message, type = 'info') {
        const existingMessages = document.querySelectorAll('.profile-message');
        existingMessages.forEach(msg => msg.remove());

        const messageElement = document.createElement('div');
        messageElement.className = `profile-message ${type === 'error' ? 'error-message' : 'success-message'}`;
        messageElement.textContent = message;

        const profileSection = document.getElementById('profile-section');
        if (profileSection) {
            profileSection.insertBefore(messageElement, profileSection.firstChild);

            setTimeout(() => {
                if (messageElement && messageElement.parentNode) {
                    messageElement.remove();
                }
            }, 5000);
        }
    }
}
