// Task Analyzer - Frontend JavaScript
const app = {
    tasks: [],
    currentDate: new Date().toISOString().split('T')[0],
    
    init() {
        this.loadData();
        this.setupEventListeners();
        this.updateCurrentDate();
        this.render();
    },

    setupEventListeners() {
        document.getElementById('addTaskBtn').addEventListener('click', () => this.addTask());
        document.getElementById('taskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        document.getElementById('resetBtn').addEventListener('click', () => this.resetData());
    },

    loadData() {
        const saved = localStorage.getItem('task_analyzer_data');
        if (saved) {
            this.tasks = JSON.parse(saved);
        }
    },

    saveData() {
        localStorage.setItem('task_analyzer_data', JSON.stringify(this.tasks));
    },

    updateCurrentDate() {
        const today = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const dateStr = today.toLocaleDateString('en-US', options);
        document.getElementById('todayDate').textContent = `Today: ${dateStr}`;
    },

    addTask() {
        const input = document.getElementById('taskInput');
        const emoji = document.getElementById('taskEmoji');
        const taskName = input.value.trim();

        if (!taskName) {
            alert('Please enter a task name');
            return;
        }

        const task = {
            id: Date.now(),
            name: taskName,
            emoji: emoji.value,
            date: this.currentDate,
            completed: false,
            completedTime: null
        };

        this.tasks.push(task);
        this.saveData();
        this.render();

        input.value = '';
        emoji.value = '⭐';
        input.focus();
    },

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.completedTime = task.completed ? new Date().toLocaleTimeString() : null;
            this.saveData();
            this.render();
        }
    },

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveData();
        this.render();
    },

    render() {
        this.renderTodaysTasks();
        this.renderTodaysProgress();
        this.renderWeeklyAnalysis();
    },

    renderTodaysTasks() {
        const tasksList = document.getElementById('tasksList');
        const todaysTasks = this.tasks.filter(t => t.date === this.currentDate);

        tasksList.innerHTML = '';

        if (todaysTasks.length === 0) {
            tasksList.innerHTML = '<p class="empty-message">No tasks for today. Add one to get started! ✨</p>';
        } else {
            todaysTasks.forEach(task => {
                const item = document.createElement('div');
                item.className = `task-item ${task.completed ? 'completed' : ''}`;

                item.innerHTML = `
                    <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="app.toggleTask(${task.id})">
                        ${task.completed ? '✔' : ''}
                    </div>
                    <span class="task-emoji">${task.emoji}</span>
                    <span class="task-name">${task.name}</span>
                    <button class="task-delete" onclick="app.deleteTask(${task.id})">Delete</button>
                `;

                tasksList.appendChild(item);
            });
        }

        // Update counter
        const completed = todaysTasks.filter(t => t.completed).length;
        document.getElementById('taskCounter').textContent = `${completed}/${todaysTasks.length}`;
    },

    renderTodaysProgress() {
        const todaysTasks = this.tasks.filter(t => t.date === this.currentDate);

        if (todaysTasks.length === 0) {
            document.getElementById('todayProgress').textContent = '0%';
            document.getElementById('progressFill').style.width = '0%';
        } else {
            const completed = todaysTasks.filter(t => t.completed).length;
            const percentage = Math.round((completed / todaysTasks.length) * 100);
            document.getElementById('todayProgress').textContent = `${percentage}%`;
            document.getElementById('progressFill').style.width = `${percentage}%`;
        }
    },

    renderWeeklyAnalysis() {
        const weekData = this.getWeeklyData();
        
        if (weekData.totalTasks === 0) {
            document.getElementById('trendMessage').textContent = 'Add tasks to see weekly analysis...';
            document.getElementById('weekAvg').textContent = '0%';
            document.getElementById('bestDay').textContent = '—';
            document.getElementById('consistency').textContent = '0/7';
            document.getElementById('chartBars').innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No data yet</p>';
            document.getElementById('insightsList').innerHTML = '';
            return;
        }

        const trend = this.analyzeTrend(weekData);
        
        // Update trend
        document.getElementById('trendIcon').textContent = trend.emoji;
        document.getElementById('trendMessage').textContent = trend.message;

        // Update stats
        document.getElementById('weekAvg').textContent = `${weekData.avgPercentage}%`;
        document.getElementById('bestDay').textContent = weekData.bestDay;
        document.getElementById('consistency').textContent = `${weekData.consistentDays}/7`;

        // Render chart bars
        this.renderChartBars(weekData.dailyPercentages);

        // Render insights
        this.renderInsights(weekData, trend);

        // Show alert
        const alertBox = document.getElementById('analysisAlert');
        alertBox.className = `alert-box ${trend.type}`;
        alertBox.textContent = trend.alert;
    },

    getWeeklyData() {
        const dailyData = {};
        const today = new Date(this.currentDate);

        // Get last 7 days
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            const dayTasks = this.tasks.filter(t => t.date === dateStr);
            const completed = dayTasks.filter(t => t.completed).length;
            const total = dayTasks.length;
            const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

            dailyData[dateStr] = {
                date: dateStr,
                dayName: this.getDayName(date),
                percentage: percentage,
                completed: completed,
                total: total
            };
        }

        // Calculate statistics
        const percentages = Object.values(dailyData).map(d => d.percentage);
        const avgPercentage = Math.round(percentages.reduce((a, b) => a + b, 0) / 7);
        const bestDataPoint = Object.values(dailyData).reduce((best, d) => d.percentage > best.percentage ? d : best);
        const consistentDays = percentages.filter(p => p >= 50).length;

        return {
            dailyData: dailyData,
            dailyPercentages: percentages,
            avgPercentage: avgPercentage,
            bestDay: bestDataPoint.dayName,
            consistentDays: consistentDays,
            totalTasks: this.tasks.length,
            totalCompleted: this.tasks.filter(t => t.completed).length
        };
    },

    getDayName(date) {
        const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return names[date.getDay()];
    },

    analyzeTrend(weekData) {
        const percentages = weekData.dailyPercentages;
        const earlyWeek = (percentages[0] + percentages[1] + percentages[2]) / 3;
        const lateWeek = (percentages[4] + percentages[5] + percentages[6]) / 3;

        let trend = {
            emoji: '→',
            type: 'stable',
            message: 'You maintained steady progress this week. Consistency is the key to lasting change! 🔑',
            alert: '✨ Great! You stayed consistent throughout the week.'
        };

        if (lateWeek > earlyWeek + 10) {
            trend = {
                emoji: '📈',
                type: 'improving',
                message: `You're on an upward streak! Your consistency improved from ${Math.round(earlyWeek)}% to ${Math.round(lateWeek)}%. Keep the momentum going! 🌱`,
                alert: '✨ Great! You improved your consistency this week - keep it up!'
            };
        } else if (lateWeek < earlyWeek - 10) {
            trend = {
                emoji: '📉',
                type: 'declining',
                message: `Your pace slowed this week from ${Math.round(earlyWeek)}% to ${Math.round(lateWeek)}%. That's okay! Every setback is a setup for a comeback. 💜`,
                alert: '📢 Your consistency dipped this week. Remember, awareness is the first step to improvement!'
            };
        }

        return trend;
    },

    renderChartBars(percentages) {
        const container = document.getElementById('chartBars');
        container.innerHTML = '';

        const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

        percentages.forEach((percentage, index) => {
            const bar = document.createElement('div');
            bar.className = `chart-bar ${percentage < 40 ? 'low' : percentage < 70 ? 'medium' : 'high'}`;
            bar.style.height = `${Math.max(20, percentage * 1.2)}px`;
            bar.title = `${dayLabels[index]}: ${percentage}%`;

            const label = document.createElement('div');
            label.className = 'chart-bar-label';
            label.textContent = dayLabels[index];
            bar.appendChild(label);

            container.appendChild(bar);
        });
    },

    renderInsights(weekData, trend) {
        const container = document.getElementById('insightsList');
        container.innerHTML = '';

        const insights = [];

        // Trend insights
        if (trend.type === 'improving') {
            insights.push('🌱 Your daily habits are becoming stronger! Growth shows dedication.');
            insights.push(`📈 Progress trend: Improved from early week to late week!`);
        } else if (trend.type === 'declining') {
            insights.push('💜 Small steps forward still matter. Every day is a fresh start.');
            insights.push('🔄 Try recreating your best day\'s routine this coming week.');
        } else {
            insights.push('🎯 Consistency beats intensity every time!');
            insights.push('🚀 Consider adding one more challenge next week to level up.');
        }

        // Average performance
        if (weekData.avgPercentage >= 80) {
            insights.push('⭐ Outstanding! You\'re in excellence territory.');
        } else if (weekData.avgPercentage >= 60) {
            insights.push('✨ Solid progress! You\'re building great habits.');
        } else if (weekData.avgPercentage >= 40) {
            insights.push('🌱 You\'re learning and growing. Keep showing up!');
        } else {
            insights.push('💪 Every journey starts somewhere. Start small, stay consistent.');
        }

        // Best day insight
        insights.push(`🏆 Your best day was ${weekData.bestDay} - what made it special?`);

        // Consistency insight
        if (weekData.consistentDays >= 6) {
            insights.push('🔥 Amazing consistency! You\'re crushing your goals!');
        } else if (weekData.consistentDays >= 4) {
            insights.push('💪 Good consistency! Keep up the momentum!');
        } else if (weekData.consistentDays >= 2) {
            insights.push('🌱 Building consistency one day at a time!');
        }

        insights.forEach(insight => {
            const item = document.createElement('div');
            item.className = 'insight-item';
            item.textContent = insight;
            container.appendChild(item);
        });
    },

    resetData() {
        if (confirm('🚨 Are you sure? This will delete ALL your task data permanently.')) {
            this.tasks = [];
            this.saveData();
            this.render();
            alert('✓ All data has been cleared. Start fresh! 🌱');
        }
    }
};

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
