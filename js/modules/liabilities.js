export class LiabilitiesModule {
    constructor(app) {
        this.app = app;
        this.editingId = null;
        this._searchTimeout = null;
    }

    setupEventListeners() {
        // Form submission
        const form = document.getElementById("liabilities-form");
        if (form) {
            form.addEventListener("submit", (e) => {
                e.preventDefault();
                this.submitLiability();
            });
        }

        // Add new liability button
        const addBtn = document.getElementById("add-liability-btn");
        if (addBtn) {
            addBtn.addEventListener("click", () => this.showAddForm());
        }

        // Modal close buttons
        const closeBtn = document.getElementById("close-liabilities-modal");
        const cancelBtn = document.getElementById("cancel-liability");
        if (closeBtn) closeBtn.addEventListener("click", () => this.app.modals.hideModal("liabilities-modal"));
        if (cancelBtn) cancelBtn.addEventListener("click", () => this.app.modals.hideModal("liabilities-modal"));

        // Filters: status and search
        const statusFilter = document.getElementById("status-filter");
        const searchInput = document.getElementById("search-liability");
        if (statusFilter) {
            statusFilter.addEventListener("change", () => this.loadLiabilities());
        }
        if (searchInput) {
            searchInput.addEventListener("input", () => {
                clearTimeout(this._searchTimeout);
                this._searchTimeout = setTimeout(() => this.loadLiabilities(), 300);
            });
        }
    }

    showAddForm() {
        this.editingId = null;
        const form = document.getElementById("liabilities-form");
        if (!form) return;
        form.reset();
        form.querySelector("#liability-status").value = "open";
        document.getElementById("liability-modal-title").textContent = "Add Liability";
        this.app.modals.showModal("liabilities-modal");
    }

    loadLiabilities() {
        const statusVal = (document.getElementById("status-filter")?.value || "").toLowerCase().trim();
        const searchVal = (document.getElementById("search-liability")?.value || "").toLowerCase().trim();

        let filtered = this.app.userData.liabilities || [];

        if (statusVal) {
            filtered = filtered.filter(l => ((l.status || "").toLowerCase().trim() === statusVal));
        }

        if (searchVal) {
            filtered = filtered.filter(l =>
                (l.type || "").toLowerCase().includes(searchVal) ||
                (l.lender || "").toLowerCase().includes(searchVal)
            );
        }

        this.renderList(filtered);
    }

    renderList(liabilities) {
        const container = document.getElementById("liabilities-list");
        if (!container) return;

        if (!liabilities.length) {
            container.innerHTML = `<p class="empty-state">No liabilities found.</p>`;
            return;
        }

        container.innerHTML = liabilities
            .map(liab => {
                const status = (liab.status || "open").toLowerCase().trim();
                const statusLabel = status.charAt(0).toUpperCase() + status.slice(1);
                const takenDate = liab.takenDate ? new Date(liab.takenDate) : null;
                const takenDateStr = takenDate && !isNaN(takenDate) ? takenDate.toLocaleDateString("en-IN") : "N/A";

                return `
                    <div class="liability-item" data-id="${liab.id}">
                        <div>
                            <div class="liability-main">
                                <span>${liab.type || "N/A"}</span>
                                <span class="liability-status-badge ${status}">${statusLabel}</span>
                            </div>
                            <div class="liability-details">
                                Taken on: ${takenDateStr} | To: ${liab.lender || "N/A"}
                            </div>
                        </div>
                        <div class="liability-actions">
                            <div class="transaction-amount" style="color: #ecb2b2ff;">
                                ₹${Number(liab.amount || 0).toLocaleString("en-IN")}
                            </div>
                            <button class="edit">Edit</button>
                            <button class="delete">Delete</button>
                            <button class="status-toggle">Change Status</button>
                        </div>
                    </div>
                `;
            })
            .join("");

        this.attachHandlers();
    }

    attachHandlers() {
        const container = document.getElementById("liabilities-list");
        if (!container) return;

        container.querySelectorAll("button.edit").forEach(btn => {
            btn.onclick = e => {
                const id = e.target.closest(".liability-item")?.dataset.id;
                if (id) this.editLiability(id);
            };
        });

        container.querySelectorAll("button.delete").forEach(btn => {
            btn.onclick = e => {
                const id = e.target.closest(".liability-item")?.dataset.id;
                if (id) this.deleteLiability(id);
            };
        });

        container.querySelectorAll("button.status-toggle").forEach(btn => {
            btn.onclick = e => {
                const id = e.target.closest(".liability-item")?.dataset.id;
                if (id) this.toggleStatus(id);
            };
        });
    }

    submitLiability() {
        try {
            const type = (document.getElementById("liability-type")?.value || "").trim();
            const amount = parseFloat(document.getElementById("liability-amount")?.value);
            const takenDate = document.getElementById("liability-taken-date")?.value;
            const lender = (document.getElementById("liability-lender")?.value || "").trim();
            let status = (document.getElementById("liability-status")?.value || "open").toLowerCase().trim();

            if (!type || isNaN(amount) || amount <= 0 || !takenDate || !lender || !status) {
                alert("Please fill all fields properly.");
                return;
            }

            if (!Array.isArray(this.app.userData.liabilities)) {
                this.app.userData.liabilities = [];
            }

            status = status.trim().toLowerCase();

            if (this.editingId) {
                const liab = this.app.userData.liabilities.find(l => l.id === this.editingId);
                if (liab) {
                    liab.type = type;
                    liab.amount = amount;
                    liab.takenDate = takenDate;
                    liab.lender = lender;
                    liab.status = status;
                }
            } else {
                this.app.userData.liabilities.push({
                    id: this.app.utils.generateId("liab"),
                    type,
                    amount,
                    takenDate,
                    lender,
                    status,
                });
            }

            this.editingId = null;
            this.app.modals.hideModal("liabilities-modal");
            this.loadLiabilities();
            this.app.dashboard.calculateAndDisplayMetrics();
        } catch (e) {
            console.error(e);
            alert("An unexpected error occurred.");
        }
    }

    editLiability(id) {
        const liab = this.app.userData.liabilities.find(l => l.id === id);
        if (!liab) return;

        this.editingId = id;

        document.getElementById("liability-type").value = liab.type || "";
        document.getElementById("liability-amount").value = liab.amount || "";
        document.getElementById("liability-taken-date").value = liab.takenDate || "";
        document.getElementById("liability-lender").value = liab.lender || "";
        document.getElementById("liability-status").value = liab.status || "open";

        document.getElementById("liability-modal-title").textContent = "Edit Liability";
        this.app.modals.showModal("liabilities-modal");
    }

    deleteLiability(id) {
        this.app.modals.showConfirmModal(
            "Are you sure you want to delete this liability?",
            () => {
                const idx = this.app.userData.liabilities.findIndex(l => l.id === id);
                if (idx !== -1) {
                    this.app.userData.liabilities.splice(idx, 1);
                    this.loadLiabilities();
                    this.app.dashboard.calculateAndDisplayMetrics();
                }
            }
        );
    }

    toggleStatus(id) {
        const liab = this.app.userData.liabilities.find(l => l.id === id);
        if (!liab) return;

        liab.status = liab.status === "open" ? "closed" : "open";

        this.loadLiabilities();
        this.app.dashboard.calculateAndDisplayMetrics();
    }
}
