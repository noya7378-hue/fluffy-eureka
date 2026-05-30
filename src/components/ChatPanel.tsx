import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { FoodEntry, WeightGoals, ChatMessage } from '../types'

interface Props {
  onEntryAdded: (entry: FoodEntry) => void
  goals: WeightGoals | null
  todayEntries: FoodEntry[]
}

const MEAL_ICONS: Record<string, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍎',
}

export function ChatPanel({ onEntryAdded, goals, todayEntries }: Props) {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '0',
      role: 'assistant',
      content: "Hi! I'm CalAI 👋 Tell me what you've eaten and I'll track it for you. Try something like: \"I had 2 scrambled eggs and a slice of whole wheat toast for breakfast\" or ask me anything about nutrition!",
      timestamp: new Date().toISOString(),
    },
  ])
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<'log' | 'chat'>('log')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const addMessage = (role: 'user' | 'assistant', content: string) => {
    const msg: ChatMessage = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date().toISOString(),
    }
    setMessages(prev => [...prev, msg])
    return msg
  }

  const handleSubmit = async () => {
    const text = input.trim()
    if (!text || loading) return

    setInput('')
    addMessage('user', text)
    setLoading(true)

    try {
      if (mode === 'log') {
        const { data } = await axios.post('/api/parse-food', { text })
        const entry: FoodEntry = {
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          text,
          summary: data.summary,
          mealType: data.mealType,
          items: data.items,
          totalCalories: data.totalCalories,
        }
        onEntryAdded(entry)

        const icon = MEAL_ICONS[data.mealType] || '🍽️'
        const itemList = data.items.map((i: { name: string; quantity: string; calories: number }) => `• ${i.name} (${i.quantity}) — ${i.calories} cal`).join('\n')
        addMessage(
          'assistant',
          `${icon} **${data.summary}** logged!\n\n${itemList}\n\n**Total: ${data.totalCalories} calories**\n\nProtein: ${Math.round(data.items.reduce((s: number, i: { protein: number }) => s + i.protein, 0))}g · Carbs: ${Math.round(data.items.reduce((s: number, i: { carbs: number }) => s + i.carbs, 0))}g · Fat: ${Math.round(data.items.reduce((s: number, i: { fat: number }) => s + i.fat, 0))}g`
        )
      } else {
        const { data } = await axios.post('/api/chat', {
          message: text,
          foodLog: todayEntries,
          goals,
        })
        addMessage('assistant', data.reply)
      }
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || err.message
        : 'Something went wrong'
      addMessage('assistant', `❌ ${msg}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Mode toggle */}
      <div className="flex gap-2 justify-center">
        <button
          onClick={() => setMode('log')}
          className={`flex-1 py-1.5 rounded-xl text-sm font-medium transition-colors ${
            mode === 'log' ? 'bg-green-500 text-gray-950' : 'bg-gray-800 text-gray-400'
          }`}
        >
          📝 Log Food
        </button>
        <button
          onClick={() => setMode('chat')}
          className={`flex-1 py-1.5 rounded-xl text-sm font-medium transition-colors ${
            mode === 'chat' ? 'bg-green-500 text-gray-950' : 'bg-gray-800 text-gray-400'
          }`}
        >
          💬 Ask AI
        </button>
      </div>

      {/* Chat messages */}
      <div className="max-h-64 overflow-y-auto scrollbar-thin space-y-3 px-1">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`animate-fade-in flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <span className="text-lg mr-2 flex-shrink-0 mt-0.5">🤖</span>
            )}
            <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
              <p className="text-sm whitespace-pre-line">{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <span className="text-lg mr-2">🤖</span>
            <div className="chat-bubble-ai">
              <div className="flex gap-1 items-center h-4">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSubmit()}
          placeholder={mode === 'log' ? 'e.g. "I had a chicken salad and diet coke for lunch"' : 'Ask me anything about nutrition...'}
          className="input-field flex-1 text-sm"
          disabled={loading}
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !input.trim()}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed px-3"
        >
          ↑
        </button>
      </div>
    </div>
  )
}
