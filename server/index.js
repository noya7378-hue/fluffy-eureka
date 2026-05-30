import express from 'express'
import cors from 'cors'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import Anthropic from '@anthropic-ai/sdk'

// Load .env manually (support both .env and environment variables)
try {
  const envPath = join(dirname(fileURLToPath(import.meta.url)), '..', '.env')
  const envContent = readFileSync(envPath, 'utf8')
  for (const line of envContent.split('\n')) {
    const [key, ...rest] = line.split('=')
    if (key && rest.length && !process.env[key.trim()]) {
      process.env[key.trim()] = rest.join('=').trim()
    }
  }
} catch {
  // .env not found, use existing environment variables
}

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 3001

function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey || apiKey === 'your_api_key_here') {
    return null
  }
  return new Anthropic({ apiKey })
}

// Parse free-text food entry into structured data
app.post('/api/parse-food', async (req, res) => {
  const { text } = req.body
  if (!text) return res.status(400).json({ error: 'text is required' })

  const client = getClient()
  if (!client) {
    return res.status(503).json({ error: 'API key not configured. Please set ANTHROPIC_API_KEY in your .env file.' })
  }

  try {
    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: `You are a nutrition expert. Parse food descriptions into structured data.
Always respond with a JSON object in this exact format:
{
  "items": [
    {
      "name": "Food name",
      "quantity": "amount and unit (e.g. '2 eggs', '1 cup')",
      "calories": number,
      "protein": number (grams),
      "carbs": number (grams),
      "fat": number (grams)
    }
  ],
  "totalCalories": number,
  "mealType": "breakfast" | "lunch" | "dinner" | "snack",
  "summary": "Brief one-line summary of the meal"
}
Use realistic nutritional estimates. If the user gives vague amounts, use a reasonable default serving size.`,
      messages: [{ role: 'user', content: `Parse this food entry: "${text}"` }],
    })

    const content = message.content[0]
    if (content.type !== 'text') throw new Error('Unexpected response type')

    const jsonMatch = content.text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON in response')

    const parsed = JSON.parse(jsonMatch[0])
    res.json(parsed)
  } catch (err) {
    console.error('parse-food error:', err)
    res.status(500).json({ error: err.message || 'Failed to parse food entry' })
  }
})

// Generate diet insights based on food log and goals
app.post('/api/insights', async (req, res) => {
  const { foodLog, goals, dateStr } = req.body

  const client = getClient()
  if (!client) {
    return res.status(503).json({ error: 'API key not configured.' })
  }

  try {
    const totalCals = foodLog.reduce((sum, e) => sum + e.totalCalories, 0)
    const totalProtein = foodLog.reduce((sum, e) => sum + e.items.reduce((s, i) => s + (i.protein || 0), 0), 0)
    const totalCarbs = foodLog.reduce((sum, e) => sum + e.items.reduce((s, i) => s + (i.carbs || 0), 0), 0)
    const totalFat = foodLog.reduce((sum, e) => sum + e.items.reduce((s, i) => s + (i.fat || 0), 0), 0)

    const foodSummary = foodLog.map(e => `- ${e.summary} (${e.totalCalories} cal)`).join('\n')

    const goalContext = goals ? `
User profile:
- Current weight: ${goals.currentWeight} ${goals.weightUnit}
- Target weight: ${goals.targetWeight} ${goals.weightUnit}
- Goal type: ${goals.goalType} (${goals.goalType === 'lose' ? 'lose weight' : goals.goalType === 'gain' ? 'gain weight' : 'maintain weight'})
- Daily calorie target: ${goals.dailyCalorieGoal} kcal
- Activity level: ${goals.activityLevel}
` : 'No weight goals set.'

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: `You are a friendly, knowledgeable nutrition and fitness coach. Give personalized, actionable insights. Be encouraging but honest. Keep responses concise and practical. Format with clear sections using emoji headers.`,
      messages: [{
        role: 'user',
        content: `Analyze my diet for ${dateStr}:

${goalContext}

Today's food log:
${foodSummary || 'Nothing logged yet.'}

Today's totals:
- Calories: ${totalCals} / ${goals?.dailyCalorieGoal || '?'} kcal
- Protein: ${Math.round(totalProtein)}g
- Carbs: ${Math.round(totalCarbs)}g
- Fat: ${Math.round(totalFat)}g

Please provide:
1. Overall assessment of today's diet
2. What I'm doing well
3. Key areas to improve
4. Specific suggestions for tomorrow
5. Progress toward my weight goal`
      }],
    })

    const content = message.content[0]
    if (content.type !== 'text') throw new Error('Unexpected response type')

    res.json({ insights: content.text })
  } catch (err) {
    console.error('insights error:', err)
    res.status(500).json({ error: err.message || 'Failed to generate insights' })
  }
})

// General AI chat endpoint
app.post('/api/chat', async (req, res) => {
  const { message, foodLog, goals } = req.body

  const client = getClient()
  if (!client) {
    return res.status(503).json({ error: 'API key not configured.' })
  }

  try {
    const totalCals = foodLog?.reduce((sum, e) => sum + e.totalCalories, 0) || 0
    const context = goals ? `User is ${goals.goalType === 'lose' ? 'trying to lose weight' : goals.goalType === 'gain' ? 'trying to gain weight' : 'maintaining weight'}. Daily calorie target: ${goals.dailyCalorieGoal} kcal. Today consumed: ${totalCals} kcal.` : ''

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      system: `You are a helpful nutrition and fitness assistant. ${context} Answer questions concisely and practically. If the user mentions food they ate, tell them to use the food logging feature instead.`,
      messages: [{ role: 'user', content: message }],
    })

    const content = response.content[0]
    if (content.type !== 'text') throw new Error('Unexpected response type')

    res.json({ reply: content.text })
  } catch (err) {
    console.error('chat error:', err)
    res.status(500).json({ error: err.message || 'Failed to get response' })
  }
})

app.listen(PORT, () => {
  console.log(`CalAI server running on http://localhost:${PORT}`)
  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your_api_key_here') {
    console.warn('⚠️  ANTHROPIC_API_KEY not set. Copy .env.example to .env and add your key.')
  }
})
