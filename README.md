# TRACK_U - Daily Flow Habit Tracker

A calm, motivating habit tracker that focuses on daily check-ins, streaks, and weekly self-reflection—not pressure.

## Features

### 🏠 Home Screen
- **Daily Habits List**: Check off habits as you complete them with smooth animations
- **Mood Check-In**: Rate how your day felt with 5 emoji options (😄🙂😐😕😞)
- **Streak Counter**: Visual circular progress ring that grows as you maintain your streak
- **Gentle Messaging**: Encouraging messages that celebrate your consistency

### 📊 Progress Screen
- **Daily Completion Progress**: Visual progress bar showing your daily completion percentage
- **Top Habits**: See which habits you're most consistent with this week
- **Performance Stats**: Clear breakdown of completed vs total habits

### 📅 Weekly Analytics
- **7-Day Overview**: Small cards showing daily mood and completion percentage for the past week
- **Smart Insights**: AI-generated insights about your consistency patterns
- **Visual Consistency**: Color intensity and highlights show your strongest days

### 👤 Profile
- **Personal Info**: Set your name and view your stats
- **Streak & Count**: See your current streak and total habits completed
- **Theme Switching**: Choose between Dark, Light, or Purple themes
- **Data Management**: Option to reset all data if needed

## How to Use

1. **Open `index.html`** in any modern web browser
2. **Add Habits** by clicking "+ Add Habit" button
   - Give each habit a name
   - Choose an icon (💧 Water, 📖 Reading, 🏃 Exercise, etc.)
3. **Check Off Habits** by clicking the checkbox on each habit card
4. **Rate Your Mood** at the top of the home screen
5. **Track Progress** via the Progress tab to see completion stats
6. **Review Weekly** in the Weekly tab for insights
7. **Customize** your profile and theme in the Profile tab

## Key Design Features

✨ **No Pressure Design**
- No red colors or failure messages
- Streaks pause, never break
- Positive reinforcement only

🎨 **Visual Growth**
- Circular streak ring that grows with progress
- Smooth animations and transitions
- Color gradients for visual appeal

🧘 **Low-Stress Approach**
- Gentle motivation messages
- Focus on showing up, not perfection
- Celebration of small wins

## Tech Stack

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with animations and gradients
- **JavaScript (Vanilla)**: No dependencies needed
- **LocalStorage**: All data saved locally in browser (no backend required)
- **Mobile-First**: Optimized for all screen sizes

## Data Storage

All your data is stored locally in your browser using `localStorage`. This means:
- ✅ Your data is private (never sent anywhere)
- ✅ Data persists between sessions
- ✅ Works offline perfectly
- ⚠️ Data is lost if browser cache is cleared

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## File Structure

```
tracer/
├── index.html      # Main HTML structure
├── styles.css      # All styling & animations
├── script.js       # JavaScript functionality
├── assets/         # (Optional) for future assets
└── README.md       # This file
```

## Tips for Best Experience

1. **Daily Habit Limit**: Keep 3-5 habits for sustainable tracking
2. **Consistent Times**: Complete habits around the same time daily for better streaks
3. **Personalize**: Update your name in profile for added motivation
4. **Weekly Review**: Check weekly analytics every Sunday for reflection
5. **Theme Selection**: Choose the theme that feels most calming to you

## Features Explained

### Streak Logic
- Streak increases if **at least 1 habit is completed** daily
- Missing a day pauses the streak but doesn't break it
- Returning next day continues from where it was

### Mood Tracking
- Your daily mood is linked to each day's data
- Helps correlate mood with habit completion over time
- Purely for reflection—no judgment

### Progress Bar
- Shows % of habits completed that day
- Smooth animation as you check items off
- Resets each day

### Weekly Insights
- Suggests your most consistent habits
- Celebrates milestone streaks
- Encourages consistency over perfection

## Customization Ideas

Want to modify the app? Here are some ideas:
- Change the color scheme in CSS variables (`:root` in styles.css)
- Add more habit icons in the `<select>` in index.html
- Modify the insights logic in the `renderInsights()` function
- Add more themes in the theme system

## Enjoy Your Habit Journey! 🌱

Remember: Small consistent steps lead to big changes. Be kind to yourself, and celebrate every day you show up.

*Made with 💜 for meaningful progress*
