# CalAI — AI Calorie Counter

An interactive calorie tracker with AI-powered food logging via free text, weight goals, and personalized diet insights.

## Features

- **AI Chat Food Logging** — type naturally ("I had 2 eggs and toast for breakfast") and the AI parses calories and macros
- **Weight Goals** — set current/target weight, activity level, and auto-calculate your daily calorie target
- **Diet Insights** — get AI-powered analysis of your eating patterns and personalized recommendations
- **Macro Tracking** — protein, carbs, and fat tracked for every meal
- **Persistent Storage** — all data saved locally in your browser

## Setup

1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```

2. Create your environment file:
   ```bash
   cp .env.example .env
   ```

3. Add your Anthropic API key to `.env`:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```

4. Run the app:
   ```bash
   npm run dev
   ```

   This starts:
   - Backend API server on `http://localhost:3001`
   - Frontend dev server on `http://localhost:5173`

## Usage

1. **Set Goals** → Go to the Goals tab and enter your weight, target, and activity level
2. **Log Food** → Use the chat in the Today tab — just type what you ate in plain English
3. **Ask Questions** → Switch to "Ask AI" mode to chat about nutrition
4. **Get Insights** → Visit the Insights tab for AI-powered diet analysis

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Recharts
- **Backend**: Express.js + Anthropic SDK
- **AI Models**: Claude Haiku (food parsing & chat) + Claude Sonnet (insights)
- **Storage**: Browser localStorage
