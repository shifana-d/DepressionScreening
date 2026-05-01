# MindEase v2.0 — Enhanced AI Mental Wellness App

## What's New in v2
- **12 emotion categories** (Happy, Sad, Stressed, Anxious, Angry, Grieving, Lonely, Numb, Burnt out, Hopeless, Overwhelmed, Neutral)
- **Mood Quick Log bar** in chat — log any of 12 emotions with intensity + optional note
- **GAD-7 Anxiety Screener** added alongside PHQ-9 Depression Screener
- **6 therapy exercises** (Box Breathing, Mindfulness, CBT Thought Record, Expressive Journaling, 5-4-3-2-1 Grounding, Gratitude Practice)
- **Smart depression follow-up** — Aria suggests professional help when repeated heavy emotions are logged
- **Mood log history** on Dashboard — tracks patterns from your logged emotions

## Quick Start

```bash
npm install
npm run dev
```
Open: **http://localhost:5173**

## Project Structure

```
src/
├── context/
│   └── AppContext.jsx        # Global state (12 emotions, dual screening, mood log)
├── pages/
│   ├── AuthPage.jsx          # Login / signup
│   ├── ChatPage.jsx          # AI chat + mood quick-log bar
│   ├── ScreeningPage.jsx     # PHQ-9 + GAD-7 assessments
│   ├── DashboardPage.jsx     # Charts + mood log history
│   ├── TherapyPage.jsx       # 6 guided exercises
│   ├── VoicePage.jsx         # Voice emotion analysis
│   ├── NotificationsPage.jsx
│   └── SettingsPage.jsx
├── components/
│   └── index.jsx             # Sidebar + ToastContainer
├── services/
│   └── aiService.js          # 12-emotion AI engine + PHQ-9 + GAD-7
└── styles/
    └── main.css

## Demo Login
Click "Continue with Demo" — no signup needed.

## Emotion Categories (12 total)
Happy · Sad · Stressed · Anxious · Angry · Grieving · Lonely · Numb · Burnt out · Hopeless · Overwhelmed · Neutral

## Crisis Detection Levels
1 → Gentle acknowledgment
2 → Concerned check-in + helpline suggestion
3 → Strong encouragement to call crisis line
4 → Emergency — immediate action requested
