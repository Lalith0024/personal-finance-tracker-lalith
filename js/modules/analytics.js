export class AnalyticsModule {
    constructor(app) {
        this.app = app;
        this.charts = {};
    }

    setupEventListeners() {
        // No specific event listeners for analytics module
    }

    loadAnalytics() {
        this.createNetWorthChart();
        this.createExpenseChart();
    }

    createNetWorthChart() {
        const canvas = document.getElementById('net-worth-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const data = this.app.userData.monthlyData;

        this.drawLineChart(ctx, {
            labels: data.map(d => d.month),
            data: data.map(d => d.netWorth),
            title: 'Net Worth Trend',
            color: '#32A0CB'
        });
    }

    createExpenseChart() {
        const canvas = document.getElementById('expense-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const expenseData = this.calculateExpenseByCategory();

        this.drawPieChart(ctx, expenseData);
    }

    calculateExpenseByCategory() {
        const expenses = this.app.userData.transactions
            .filter(txn => txn.type === 'expense')
            .reduce((acc, txn) => {
                const category = txn.category;
                acc[category] = (acc[category] || 0) + Math.abs(txn.amount);
                return acc;
            }, {});

        return Object.entries(expenses).map(([category, amount]) => ({
            category,
            amount,
            percentage: 0
        }));
    }

    drawLineChart(ctx, options) {
        const { labels, data, title, color } = options;
        const canvas = ctx.canvas;
        const padding = 40;
        const chartWidth = canvas.width - padding * 2;
        const chartHeight = canvas.height - padding * 2;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#fffdfdff';
        ctx.lineWidth = 2;
        ctx.fillStyle = '#f4bfbfff';
        ctx.font = '12px Arial';

        const minValue = Math.min(...data);
        const maxValue = Math.max(...data);
        const valueRange = maxValue - minValue;

        // Draw axes
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, canvas.height - padding);
        ctx.lineTo(canvas.width - padding, canvas.height - padding);
        ctx.strokeStyle = '#ddd';
        ctx.stroke();

        // Draw line
        ctx.strokeStyle = color;
        ctx.beginPath();

        data.forEach((value, index) => {
            const x = padding + (index * chartWidth / (data.length - 1));
            const y = canvas.height - padding - ((value - minValue) / valueRange * chartHeight);

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }

            // Draw points
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, 2 * Math.PI);
            ctx.fill();
        });

        ctx.stroke();

        // Draw labels
        ctx.fillStyle = '#666';
        ctx.textAlign = 'center';
        labels.forEach((label, index) => {
            const x = padding + (index * chartWidth / (labels.length - 1));
            const shortLabel = label.substring(0, 3);
            ctx.fillText(shortLabel, x, canvas.height - padding + 15);
        });

        // Draw title
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(title, canvas.width / 2, 20);
    }

    drawPieChart(ctx, data) {
        const canvas = ctx.canvas;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 40;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (data.length === 0) {
            ctx.fillStyle = '#d2d2d2ff';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('No expense data available', centerX, centerY);
            return;
        }

        const total = data.reduce((sum, item) => sum + item.amount, 0);
        const colors = [
            '#3B82F6', '#EF4444', '#10B981', '#F59E0B',
            '#8B5CF6', '#F97316', '#EC4899', '#06B6D4'
        ];

        let currentAngle = -Math.PI / 2;

        data.forEach((item, index) => {
            const sliceAngle = (item.amount / total) * 2 * Math.PI;
            item.percentage = ((item.amount / total) * 100).toFixed(1);

            // Draw slice
            ctx.fillStyle = colors[index % colors.length];
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fill();

            // Draw label
            const labelAngle = currentAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(labelAngle) * (radius + 20);
            const labelY = centerY + Math.sin(labelAngle) * (radius + 20);

            ctx.fillStyle = '#adababff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            const shortCategory = item.category.length > 10 ?
                item.category.substring(0, 10) + '...' :
                item.category;
            ctx.fillText(`${shortCategory}`, labelX, labelY);
            ctx.fillText(`${item.percentage}%`, labelX, labelY + 15);

            currentAngle += sliceAngle;
        });

        // Draw title
        ctx.fillStyle = '#fffafaff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Expense Categories', centerX, 20);
    }
}
