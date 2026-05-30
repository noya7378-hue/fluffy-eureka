import { useState } from 'react'
import { FoodEntry, WeightGoals, DailyLog } from './types'
import { useLocalStorage } from './hooks/useLocalStorage'
import { ChatPanel } from './components/ChatPanel'
import { FoodLog } from './components/FoodLog'
import { CalorieSummary } from './components/CalorieSummary'
import { GoalsPanel } from './components/GoalsPanel'
import { InsightsPanel } from './components/InsightsPanel'

type Tab = 'today' | 'goals' | 'insights'

const TODAY = new Date().toISOString().split('T')[0]

export default function App() {
  const [goals, setGoals] = useLocalStorage<WeightGoals | null>('calai-goals', null)
  const [logs, setLogs] = useLocalStorage<DailyLog[]>('calai-logs', [])
  const [activeTab, setActiveTab] = useState<Tab>('today')

  const todayLog = logs.find(l => l.date === TODAY)
  const todayEntries = todayLog?.entries || []

  const addEntry = (entry: FoodEntry) => {
    setLogs(prev => {
      const existing = prev.find(l => l.date === TODAY)
      if (existing) {
        return prev.map(l =>
          l.date === TODAY ? { ...l, entries: [...l.entries, entry] } : l
        )
      }
      return [...prev, { date: TODAY, entries: [entry] }]
    })
  }

  const removeEntry = (entryId: string) => {
    setLogs(prev =>
      prev.map(l =>
        l.date === TODAY
          ? { ...l, entries: l.entries.filter(e => e.id !== entryId) }
          : l
      )
    )
  }

  const totalCalories = todayEntries.reduce((sum, e) => sum + e.totalCalories, 0)
  const calorieGoal = goals?.dailyCalorieGoal || 2000

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🥗</span>
          <span className="font-bold text-xl text-green-400">CalAI</span>
        </div>
        <div className="text-sm text-gray-400">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </div>
      </header>

      {/* Tab bar */}
      <div className="flex border-b border-gray-800 px-4">
        {(['today', 'goals', 'insights'] as Tab[]).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
              activeTab === tab
                ? 'border-green-500 text-green-400'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            {tab === 'today' ? '📋 Today' : tab === 'goals' ? '🎯 Goals' : '💡 Insights'}
          </button>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'today' && (
          <div className="h-full flex flex-col max-w-2xl mx-auto w-full">
            <div className="p-4 space-y-3">
              <CalorieSummary
                consumed={totalCalories}
                goal={calorieGoal}
                entries={todayEntries}
                goalType={goals?.goalType}
              />
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-4 scrollbar-thin">
              <FoodLog entries={todayEntries} onRemove={removeEntry} />
            </div>
            <div className="border-t border-gray-800 p-4">
              <ChatPanel onEntryAdded={addEntry} goals={goals} todayEntries={todayEntries} />
            </div>
          </div>
        )}

        {activeTab === 'goals' && (
          <div className="max-w-2xl mx-auto w-full p-4 overflow-y-auto">
            <GoalsPanel goals={goals} onSave={setGoals} />
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="max-w-2xl mx-auto w-full p-4 overflow-y-auto">
            <InsightsPanel
              entries={todayEntries}
              goals={goals}
              dateStr={TODAY}
            />
          </div>
        )}
      </div>
    </div>
  )
}
