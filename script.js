// TRACK_U - Daily Flow Habit Tracker
// LocalStorage management

const app = {
    habits: [],
    dailyData: {},
    dailyTasks: [],
    currentDate: new Date().toISOString().split('T')[0],
    currentMood: null,
    currentTheme: 'dark',
    quotes: [
        "Every show up counts. You're building something great. 🌱",
        "Small consistent steps lead to big changes. 💪",
        "Be consistent, not perfect. Today is a new chance. 🌱",
        "You're stronger than you think. Keep flowing. 🌊",
        "Progress > Perfection. You've got this! 🚀",
        "Each day you show up, you're winning. 🏆",
        "Your habits shape your future. Keep building. 🔨",
        "Consistency is the ultimate achievement. ✨",
        "You're closer to your goals than yesterday. 📈",
        "Rest is part of the process. Be kind to yourself. 💜"
    ],

    init() {
        this.loadData();
        this.setupEventListeners();
        this.setDailyQuote();
        this.renderHome();
        this.loadTheme();
    },

    loadData() {
        const saved = localStorage.getItem('track_u_data');
        if (saved) {
            const data = JSON.parse(saved);
            this.habits = data.habits || [];
            this.dailyData = data.dailyData || {};
            this.dailyTasks = data.dailyTasks || [];
            this.currentTheme = data.theme || 'dark';
        }
    },

    saveData() {
        localStorage.setItem('track_u_data', JSON.stringify({
            habits: this.habits,
            dailyData: this.dailyData,
            dailyTasks: this.dailyTasks,
            theme: this.currentTheme
        }));
    },

    setDailyQuote() {
        const day = new Date().getDate();
        const quoteIndex = day % this.quotes.length;
        document.getElementById('dailyQuote').textContent = this.quotes[quoteIndex];
    },

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchScreen(e.target.closest('button').dataset.screen));
        });

        // Add Habit Button
        document.getElementById('addHabitBtn').addEventListener('click', () => {
            this.openHabitModal();
        });

        // Modal handling
        document.getElementById('habitForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addHabit();
        });

        document.getElementById('modalClose').addEventListener('click', () => {
            this.closeHabitModal();
        });

        document.getElementById('habitModal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('habitModal')) {
                this.closeHabitModal();
            }
        });

        // Task Modal handling
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        document.getElementById('taskModalClose').addEventListener('click', () => {
            this.closeTaskModal();
        });

        document.getElementById('taskModal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('taskModal')) {
                this.closeTaskModal();
            }
        });

        // Add Task Button
        document.getElementById('addTaskBtn').addEventListener('click', () => {
            this.openTaskModal();
        });

        // Save Reflection
        document.getElementById('saveReflectionBtn')?.addEventListener('click', () => {
            this.saveReflection();
        });

        // Mood buttons
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', () => this.setMood(btn.dataset.mood));
        });

        // Theme buttons
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', () => this.setTheme(btn.dataset.theme));
        });

        // Profile name
        document.getElementById('profileName').addEventListener('change', () => {
            this.saveProfileName();
        });

        // Reset button
        document.getElementById('resetBtn').addEventListener('click', () => {
            if (confirm('Are you sure? This will delete all your data.')) {
                localStorage.removeItem('track_u_data');
                location.reload();
            }
        });
    },

    switchScreen(screenName) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        // Show selected screen
        document.getElementById(screenName).classList.add('active');

        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.screen === screenName);
        });

        // Render screen content
        if (screenName === 'home') this.renderHome();
        if (screenName === 'progress') this.renderProgress();
        if (screenName === 'weekly') this.renderWeekly();
        if (screenName === 'profile') this.renderProfile();
    },

    // Habit Management
    addHabit() {
        const input = document.getElementById('habitInput');
        const icon = document.getElementById('habitIcon');
        const name = input.value.trim();

        if (!name) return;

        const habit = {
            id: Date.now(),
            name: name,
            icon: icon.value,
            created: this.currentDate,
            streak: 0
        };

        this.habits.push(habit);
        this.saveData();
        this.closeHabitModal();
        this.renderHome();

        // Reset form
        input.value = '';
        icon.value = '💧';
    },

    deleteHabit(habitId) {
        this.habits = this.habits.filter(h => h.id !== habitId);
        this.saveData();
        this.renderHome();
    },

    toggleHabit(habitId) {
        const today = this.currentDate;
        if (!this.dailyData[today]) {
            this.dailyData[today] = {};
        }

        if (!this.dailyData[today].completed) {
            this.dailyData[today].completed = {};
        }

        this.dailyData[today].completed[habitId] = !this.dailyData[today].completed[habitId];
        this.saveData();
        this.updateStreak();
        this.renderHome();
    },

    isHabitCompleted(habitId) {
        return this.dailyData[this.currentDate]?.completed?.[habitId] || false;
    },

    openHabitModal() {
        document.getElementById('habitModal').classList.add('active');
        document.getElementById('habitInput').focus();
    },

    closeHabitModal() {
        document.getElementById('habitModal').classList.remove('active');
        document.getElementById('habitInput').value = '';
    },

    // Daily Tasks Management
    addTask() {
        const input = document.getElementById('taskInput');
        const icon = document.getElementById('taskIcon');
        const name = input.value.trim();

        if (!name) return;

        const task = {
            id: Date.now(),
            name: name,
            icon: icon.value,
            created: this.currentDate
        };

        this.dailyTasks.push(task);
        this.saveData();
        this.closeTaskModal();
        this.renderHome();

        input.value = '';
        icon.value = '⭐';
    },

    deleteTask(taskId) {
        this.dailyTasks = this.dailyTasks.filter(t => t.id !== taskId);
        this.saveData();
        this.renderHome();
    },

    toggleTask(taskId) {
        const today = this.currentDate;
        if (!this.dailyData[today]) {
            this.dailyData[today] = { completed: {}, tasks: {} };
        }
        if (!this.dailyData[today].tasks) {
            this.dailyData[today].tasks = {};
        }

        this.dailyData[today].tasks[taskId] = !this.dailyData[today].tasks[taskId];
        this.saveData();
        this.renderHome();
    },

    isTaskCompleted(taskId) {
        return this.dailyData[this.currentDate]?.tasks?.[taskId] || false;
    },

    openTaskModal() {
        document.getElementById('taskModal').classList.add('active');
        document.getElementById('taskInput').focus();
    },

    closeTaskModal() {
        document.getElementById('taskModal').classList.remove('active');
        document.getElementById('taskInput').value = '';
    },

    // Mood Management
    setMood(mood) {
        const today = this.currentDate;
        if (!this.dailyData[today]) {
            this.dailyData[today] = {};
        }

        this.dailyData[today].mood = parseInt(mood);
        this.currentMood = parseInt(mood);
        this.saveData();

        // Update button states
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.mood === mood);
        });

        // Update mood icon in dashboard
        const moodIcons = { 1: '😞', 2: '😕', 3: '😐', 4: '🙂', 5: '😄' };
        const moodLabels = { 1: 'Rough', 2: 'Tired', 3: 'Okay', 4: 'Good', 5: 'Excellent' };
        document.getElementById('moodIcon').textContent = moodIcons[mood];
        document.getElementById('moodLabel').textContent = moodLabels[mood];
    },

    // Streak Management
    updateStreak() {
        if (this.habits.length === 0) return;

        let today = new Date(this.currentDate);
        let streak = 0;

        while (true) {
            const dateStr = today.toISOString().split('T')[0];
            const dayData = this.dailyData[dateStr];

            if (!dayData || !dayData.completed) {
                break;
            }

            const completedHabits = Object.values(dayData.completed).filter(v => v).length;
            if (completedHabits === 0) {
                break;
            }

            streak++;
            today.setDate(today.getDate() - 1);
        }

        this.currentStreak = streak;
        return streak;
    },

    getStreak() {
        return this.updateStreak();
    },

    // Render Functions
    renderHome() {
        this.renderDashboard();
        this.renderHabitsList();
        this.renderTasksList();
        this.loadMoodForToday();
    },

    renderDashboard() {
        const streak = this.getStreak();
        const today = this.dailyData[this.currentDate];
        const completed = today?.completed ? Object.values(today.completed).filter(v => v).length : 0;
        const total = this.habits.length;

        // Update streak card
        document.getElementById('dashboardStreak').textContent = streak;

        // Update progress card
        document.getElementById('dashboardCompleted').textContent = completed;
        document.getElementById('dashboardTotal').textContent = total;
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
        document.getElementById('miniProgress').style.width = `${percentage}%`;

        // Update habits badge
        const remaining = total - completed;
        document.getElementById('habitsBadge').textContent = remaining === 0 ? 'All done! ✨' : `${remaining} left`;

        // Update total completed
        const totalCompleted = Object.values(this.dailyData).reduce((sum, dayData) => {
            return sum + (dayData.completed ? Object.values(dayData.completed).filter(v => v).length : 0);
        }, 0);
        document.getElementById('totalCompleted').textContent = totalCompleted;

        // Update streak message
        const messages = [
            'Start your journey 🌱',
            'One day of showing up 💚',
            'Two days flowing 🌊',
            'Building momentum 🚀',
            'On a roll! 🔥',
            'Consistency is key 🔑',
            'You\'re unstoppable! 💪',
            'Week one conquered! 🏆',
            'This is becoming a habit! 👑',
            'Keep the flow going 🌈'
        ];

        const messageIndex = Math.min(streak, messages.length - 1);
        document.getElementById('streakMessage').textContent = messages[messageIndex];
    },

    renderHabitsList() {
        const list = document.getElementById('habitsList');
        list.innerHTML = '';

        if (this.habits.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 40px 0;">No habits yet. Add one to get started! 🌱</p>';
            return;
        }

        this.habits.forEach(habit => {
            const isCompleted = this.isHabitCompleted(habit.id);
            const card = document.createElement('div');
            card.className = `habit-card ${isCompleted ? 'completed' : ''}`;

            card.innerHTML = `
                <div class="habit-checkbox ${isCompleted ? 'checked' : ''}" onclick="app.toggleHabit(${habit.id})">
                    ${isCompleted ? '✔' : ''}
                </div>
                <div class="habit-content">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span class="habit-icon">${habit.icon}</span>
                        <span class="habit-name">${habit.name}</span>
                    </div>
                </div>
                <button class="habit-delete" onclick="app.deleteHabit(${habit.id})">Delete</button>
            `;

            list.appendChild(card);
        });
    },

    renderTasksList() {
        const bar = document.getElementById('tasksBar');
        bar.innerHTML = '';

        if (this.dailyTasks.length === 0) {
            bar.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 20px 0;">No tasks for today. Add one to get started! ✨</p>';
        } else {
            this.dailyTasks.forEach(task => {
                const isCompleted = this.isTaskCompleted(task.id);
                const item = document.createElement('div');
                item.className = `task-item ${isCompleted ? 'completed' : ''}`;

                item.innerHTML = `
                    <div class="task-checkbox ${isCompleted ? 'checked' : ''}" onclick="app.toggleTask(${task.id})">
                        ${isCompleted ? '✔' : ''}
                    </div>
                    <span class="task-icon">${task.icon}</span>
                    <span class="task-name">${task.name}</span>
                    <button class="task-delete" onclick="app.deleteTask(${task.id})">Delete</button>
                `;

                bar.appendChild(item);
            });
        }

        // Update tasks badge
        const completed = this.dailyTasks.filter(task => this.isTaskCompleted(task.id)).length;
        document.getElementById('tasksBadge').textContent = `${completed}/${this.dailyTasks.length}`;
    },

    loadMoodForToday() {
        const mood = this.dailyData[this.currentDate]?.mood;
        if (mood) {
            this.currentMood = mood;
            const moodIcons = { 1: '😞', 2: '😕', 3: '😐', 4: '🙂', 5: '😄' };
            const moodLabels = { 1: 'Rough', 2: 'Tired', 3: 'Okay', 4: 'Good', 5: 'Excellent' };
            document.getElementById('moodIcon').textContent = moodIcons[mood];
            document.getElementById('moodLabel').textContent = moodLabels[mood];
            document.querySelectorAll('.mood-btn').forEach(btn => {
                btn.classList.toggle('selected', btn.dataset.mood === mood.toString());
            });
        } else {
            document.getElementById('moodIcon').textContent = '😊';
            document.getElementById('moodLabel').textContent = 'Pick a mood';
            document.querySelectorAll('.mood-btn').forEach(btn => {
                btn.classList.remove('selected');
            });
        }
    },

    renderProgress() {
        const today = this.dailyData[this.currentDate];
        const completed = today?.completed ? Object.values(today.completed).filter(v => v).length : 0;
        const total = this.habits.length;

        document.getElementById('completedCount').textContent = completed;
        document.getElementById('totalCount').textContent = total;

        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
        document.getElementById('progressPercentage').textContent = `${percentage}%`;

        const progressBar = document.getElementById('progressBar');
        progressBar.style.width = `${percentage}%`;

        // Top habits this week
        this.renderTopHabits();
    },

    renderTopHabits() {
        const container = document.getElementById('topHabitsContainer');
        container.innerHTML = '';

        if (this.habits.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No habits yet</p>';
            return;
        }

        // Count completions for each habit this week
        const habitCounts = {};
        this.habits.forEach(habit => {
            habitCounts[habit.id] = { name: habit.name, count: 0, icon: habit.icon };
        });

        for (let i = 0; i < 7; i++) {
            const date = new Date(this.currentDate);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayData = this.dailyData[dateStr];

            if (dayData?.completed) {
                Object.entries(dayData.completed).forEach(([habitId, completed]) => {
                    if (completed && habitCounts[habitId]) {
                        habitCounts[habitId].count++;
                    }
                });
            }
        }

        const sorted = Object.values(habitCounts).sort((a, b) => b.count - a.count);

        sorted.forEach(habit => {
            const item = document.createElement('div');
            item.className = 'top-habit-item';
            item.innerHTML = `
                <span class="top-habit-name">${habit.icon} ${habit.name}</span>
                <span class="top-habit-count">${habit.count}/${7} days</span>
            `;
            container.appendChild(item);
        });
    },

    renderWeekly() {
        this.renderWeekendAnalysis();
        this.renderWeekDays();
    },

    renderWeekendAnalysis() {
        const analysis = this.analyzeWeek();
        const container = document.getElementById('weekendAnalysis');

        // Week label
        const today = new Date(this.currentDate);
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay() + 1);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);

        const formatDate = (d) => `${d.getMonth() + 1}/${d.getDate()}`;
        document.getElementById('weekLabel').textContent = `${formatDate(weekStart)} - ${formatDate(weekEnd)}`;

        // Trend indicator
        let trendEmoji, trendMessage;
        if (analysis.trend === 'improving') {
            trendEmoji = '📈';
            trendMessage = `You're on an upward streak! Your consistency improved this week. Keep the momentum going! 🌱`;
        } else if (analysis.trend === 'declining') {
            trendEmoji = '📉';
            trendMessage = `Your consistency dipped this week. That's okay! Every setback is a setup for a comeback. 💜`;
        } else {
            trendEmoji = '→';
            trendMessage = `You maintained steady progress this week. Consistency is the key to lasting change! 🔑`;
        }

        document.getElementById('trendIndicator').textContent = trendEmoji;
        document.getElementById('trendMessage').textContent = trendMessage;

        // Stats
        document.getElementById('avgCompletion').textContent = `${analysis.avgCompletion}%`;
        document.getElementById('bestDay').textContent = analysis.bestDay;
        document.getElementById('consistency').textContent = analysis.consistency;

        // Daily bars
        this.renderDailyBars(analysis.dailyPercentages);

        // Load saved reflection
        const reflection = localStorage.getItem(`track_u_reflection_${this.getWeekKey()}`);
        if (reflection) {
            document.getElementById('reflectionText').value = reflection;
        }

        // Insights
        this.renderWeekAnalysisInsights(analysis);
    },

    analyzeWeek() {
        const dailyData = [];
        const today = new Date(this.currentDate);

        // Collect last 7 days data
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const data = this.dailyData[dateStr];

            const completed = data?.tasks ? Object.values(data.tasks).filter(v => v).length : 0;
            const total = this.dailyTasks.length || 1;
            const percentage = Math.round((completed / total) * 100);

            dailyData.push({
                date: dateStr,
                percentage: percentage,
                completed: completed,
                total: total
            });
        }

        // Calculate trend
        const earlyWeek = dailyData.slice(0, 3).map(d => d.percentage).reduce((a, b) => a + b, 0) / 3;
        const lateWeek = dailyData.slice(4).map(d => d.percentage).reduce((a, b) => a + b, 0) / 3;
        
        let trend = 'stable';
        if (lateWeek > earlyWeek + 10) {
            trend = 'improving';
        } else if (lateWeek < earlyWeek - 10) {
            trend = 'declining';
        }

        // Calculate average
        const avgCompletion = Math.round(
            dailyData.reduce((sum, d) => sum + d.percentage, 0) / 7
        );

        // Find best day
        const bestDayData = dailyData.reduce((best, d) => d.percentage > best.percentage ? d : best);
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const bestDayDate = new Date(bestDayData.date);
        const bestDay = dayNames[bestDayDate.getDay()];

        // Calculate consistency (days above average)
        const consistency = `${dailyData.filter(d => d.percentage >= 50).length}/7 days`;

        return {
            trend: trend,
            avgCompletion: avgCompletion,
            bestDay: bestDay,
            consistency: consistency,
            dailyPercentages: dailyData.map(d => d.percentage),
            earlyWeek: earlyWeek,
            lateWeek: lateWeek
        };
    },

    renderDailyBars(percentages) {
        const container = document.getElementById('dailyBars');
        container.innerHTML = '';

        const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

        percentages.forEach((percentage, index) => {
            const bar = document.createElement('div');
            bar.className = `day-bar ${percentage < 40 ? 'low' : percentage < 70 ? 'medium' : 'high'}`;
            bar.style.height = `${Math.max(20, percentage * 1.2)}px`;
            bar.innerHTML = `<span class="day-bar-label">${days[index]}</span>`;
            bar.title = `${days[index]}: ${percentage}%`;
            container.appendChild(bar);
        });
    },

    renderWeekAnalysisInsights(analysis) {
        const container = document.getElementById('insightsList');
        container.innerHTML = '';

        const insights = [];

        // Trend insights
        if (analysis.trend === 'improving') {
            insights.push('🌱 Your daily habits are becoming stronger! This growth shows your dedication.');
            insights.push(`📈 You improved from ${Math.round(analysis.earlyWeek)}% to ${Math.round(analysis.lateWeek)}% through the week!`);
        } else if (analysis.trend === 'declining') {
            insights.push('💜 Remember, consistency is built slowly. Small steps forward still matter.');
            insights.push('🔄 Try one small change this week—maybe pick your best day and repeat that routine.');
        } else {
            insights.push('🎯 Your steady approach is paying off. Consistency beats intensity every time!');
            insights.push('🚀 Consider adding one more challenge next week to level up.');
        }

        // Best day insight
        insights.push(`🏆 ${analysis.bestDay} was your strongest day—what made it special?`);

        // Average insight
        if (analysis.avgCompletion >= 80) {
            insights.push('⭐ Outstanding! You\'re in excellence territory.');
        } else if (analysis.avgCompletion >= 60) {
            insights.push('✨ Good progress! You\'re building solid habits.');
        } else if (analysis.avgCompletion >= 40) {
            insights.push('🌱 You\'re learning and growing. Keep showing up!');
        } else {
            insights.push('💪 Every journey starts somewhere. Start small, stay consistent.');
        }

        insights.forEach(insight => {
            const item = document.createElement('div');
            item.className = 'analysis-insight-item';
            item.textContent = insight;
            container.appendChild(item);
        });
    },

    renderWeekDays() {
        const grid = document.getElementById('weekGrid');
        grid.innerHTML = '';

        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(this.currentDate);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayData = this.dailyData[dateStr];

            const completed = dayData?.completed ? Object.values(dayData.completed).filter(v => v).length : 0;
            const total = this.habits.length || 1;
            const percentage = Math.round((completed / total) * 100);
            const mood = dayData?.mood || 3;
            const moodEmojis = ['😞', '😕', '😐', '🙂', '😄'];

            const card = document.createElement('div');
            card.className = `day-card ${percentage < 40 ? 'low' : percentage < 70 ? 'medium' : 'high'}`;
            card.innerHTML = `
                <div class="day-label">${days[i]}</div>
                <div class="day-mood">${moodEmojis[mood - 1]}</div>
                <div class="day-percent">${percentage}%</div>
            `;
            grid.appendChild(card);
        }
    },

    getWeekKey() {
        const today = new Date(this.currentDate);
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay() + 1);
        return weekStart.toISOString().split('T')[0];
    },

    saveReflection() {
        const reflectionText = document.getElementById('reflectionText').value;
        const weekKey = this.getWeekKey();
        localStorage.setItem(`track_u_reflection_${weekKey}`, reflectionText);
        alert('✨ Reflection saved! Great job taking time for self-analysis.');
    }

        // Find most consistent habit
        const habitCounts = {};
        this.habits.forEach(habit => {
            habitCounts[habit.id] = { name: habit.name, count: 0, icon: habit.icon };
        });

        const morningHabitCounts = { ...habitCounts };

        for (let i = 0; i < 7; i++) {
            const date = new Date(this.currentDate);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayData = this.dailyData[dateStr];

            if (dayData?.completed) {
                Object.entries(dayData.completed).forEach(([habitId, completed]) => {
                    if (completed && habitCounts[habitId]) {
                        habitCounts[habitId].count++;
                    }
                });
            }
        }

        const topHabit = Object.values(habitCounts).reduce((a, b) => a.count > b.count ? a : b);
        const insights = [];

        if (topHabit.count >= 5) {
            insights.push(`You were most consistent with ${topHabit.icon} ${topHabit.name} this week!`);
        }

        const streak = this.getStreak();
        if (streak >= 7) {
            insights.push(`🔥 ${streak}-day streak! You're on fire!`);
        } else if (streak >= 3) {
            insights.push(`${streak} days of showing up. Momentum is building! 🌱`);
        }

        // Positive insights
        if (insights.length === 0) {
            insights.push('Keep going! Every day is a new opportunity to grow 🌱');
        }

        insights.forEach(insight => {
            const item = document.createElement('div');
            item.className = 'insight-item';
            item.innerHTML = `<p class="insight-text">${insight}</p>`;
            container.appendChild(item);
        });
    },

    renderProfile() {
        const name = localStorage.getItem('track_u_name') || '';
        document.getElementById('profileName').value = name;

        const streak = this.getStreak();
        document.getElementById('profileStreak').textContent = `${streak} 🔥`;

        const totalCompleted = Object.values(this.dailyData).reduce((sum, dayData) => {
            return sum + (dayData.completed ? Object.values(dayData.completed).filter(v => v).length : 0);
        }, 0);

        document.getElementById('profileTotal').textContent = `${totalCompleted} ⭐`;
    },

    saveProfileName() {
        const name = document.getElementById('profileName').value;
        localStorage.setItem('track_u_name', name);
    },

    // Theme Management
    setTheme(theme) {
        this.currentTheme = theme;
        document.body.className = ''; // Reset all theme classes
        if (theme === 'light') {
            document.body.classList.add('light-theme');
        } else if (theme === 'purple') {
            document.body.classList.add('purple-theme');
        }

        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });

        this.saveData();
    },

    loadTheme() {
        if (this.currentTheme === 'light') {
            document.body.classList.add('light-theme');
        } else if (this.currentTheme === 'purple') {
            document.body.classList.add('purple-theme');
        }

        document.querySelectorAll('.theme-btn').forEach(btn => {
            if (btn.dataset.theme === this.currentTheme) {
                btn.classList.add('active');
            }
        });
    }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
