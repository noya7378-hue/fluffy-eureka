import { useState } from 'react'
import axios from 'axios'
import { FoodEntry, WeightGoals } from '../types'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

interface Props {
  entries: FoodEntry[]
  goals: WeightGoals | null
  dateStr: string
}

const MACRO_COLORS = ['#3b82f6', '#eab308', '#f97316']

export function InsightsPanel({ entries, goals, dateStr }: Props) {
  const [insights, setInsights] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const totalCals = entries.reduce((s, e) => s + e.totalCalories, 0)
  const totalProtein = entries.reduce((s, e) => s + e.items.reduce((ss, i) => ss + (i.protein || 0), 0), 0)
  const totalCarbs = entries.reduce((s, e) => s + e.items.reduce((ss, i) => ss + (i.carbs || 0), 0), 0)
  const totalFat = entries.reduce((s, e) => s + e.items.reduce((ss, i) => ss + (i.fat || 0), 0), 0)

  const macroData = [
    { name: 'Protein', value: Math.round(totalProtein * 4), grams: Math.round(totalProtein) },
    { name: 'Carbs', value: Math.round(totalCarbs * 4), grams: Math.round(totalCarbs) },
    { name: 'Fat', value: Math.round(totalFat * 9), grams: Math.round(totalFat) },
  ].filter(d => d.value > 0)

  const fetchInsights = async () => {
    if (entries.length === 0) return
    setLoading(true)
    setError('')
    try {
      const { data } = await axios.post('/api/insights', {
        foodLog: entries,
        goals,
        dateStr,
      })
      setInsights(data.insights)
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || err.message
        : 'Failed to get insights'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const calorieGoal = goals?.dailyCalorieGoal || 2000
  const calorieBalance = calorieGoal - totalCals

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-white">💡 Diet Insights</h2>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card text-center">
          <p className="text-xs text-gray-400">Calories Today</p>
          <p className="text-2xl font-bold text-white">{totalCals.toLocaleString()}</p>
          <p className="text-xs text-gray-500">of {calorieGoal.toLocaleString()} goal</p>
        </div>
        <div className="card text-center">
          <p className="text-xs text-gray-400">{calorieBalance >= 0 ? 'Remaining' : 'Over Goal'}</p>
          <p className={`text-2xl font-bold ${calorieBalance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {Math.abs(calorieBalance).toLocaleString()}
          </p>
          <p className="text-xs text-gray-500">kcal</p>
        </div>
      </div>

      {/* Macro breakdown chart */}
      {macroData.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Macro Breakdown</h3>
          <div className="flex items-center gap-4">
            <div className="w-32 h-32 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroData}
                    cx="50%"
                    cy="50%"
                    innerRadius={28}
                    outerRadius={52}
                    dataKey="value"
                    stroke="none"
                  >
                    {macroData.map((_, i) => (
                      <Cell key={i} fill={MACRO_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [`${val} kcal`]}
                    contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }}
                    labelStyle={{ color: '#9ca3af' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2">
              {[
                { label: 'Protein', grams: Math.round(totalProtein), cal: Math.round(totalProtein * 4), color: 'bg-blue-500', dot: 'bg-blue-400' },
                { label: 'Carbs', grams: Math.round(totalCarbs), cal: Math.round(totalCarbs * 4), color: 'bg-yellow-500', dot: 'bg-yellow-400' },
                { label: 'Fat', grams: Math.round(totalFat), cal: Math.round(totalFat * 9), color: 'bg-orange-500', dot: 'bg-orange-400' },
              ].map(m => (
                <div key={m.label} className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${m.dot}`} />
                  <span className="text-sm text-gray-300 w-14">{m.label}</span>
                  <div className="flex-1 bg-gray-800 rounded-full h-1.5">
                    <div
                      className={`h-full rounded-full ${m.color}`}
                      style={{ width: `${totalCals > 0 ? Math.min((m.cal / totalCals) * 100, 100) : 0}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 w-10 text-right">{m.grams}g</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Weight goal progress */}
      {goals && (
        <div className="card space-y-2">
          <h3 className="text-sm font-semibold text-gray-300">Weight Goal</h3>
          <div className="flex justify-between text-sm">
            <div>
              <p className="text-gray-400 text-xs">Current</p>
              <p className="font-bold text-white">{goals.currentWeight} {goals.weightUnit}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-xs">To go</p>
              <p className="font-bold text-green-400">
                {Math.abs(goals.targetWeight - goals.currentWeight).toFixed(1)} {goals.weightUnit}
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-xs">Target</p>
              <p className="font-bold text-white">{goals.targetWeight} {goals.weightUnit}</p>
            </div>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            {(() => {
              const start = goals.goalType === 'lose'
                ? Math.max(goals.currentWeight, goals.targetWeight + (goals.currentWeight - goals.targetWeight) * 1.2)
                : Math.min(goals.currentWeight, goals.targetWeight - (goals.targetWeight - goals.currentWeight) * 1.2)
              const range = Math.abs(goals.targetWeight - start)
              const pct = range > 0 ? Math.min(Math.abs(goals.currentWeight - start) / range * 100, 100) : 0
              return (
                <div className="h-full bg-green-500 rounded-full" style={{ width: `${pct}%` }} />
              )
            })()}
          </div>
        </div>
      )}

      {/* AI Insights */}
      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-300">🤖 AI Analysis</h3>
          <button
            onClick={fetchInsights}
            disabled={loading || entries.length === 0}
            className="btn-primary text-sm py-1.5 px-3 disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : insights ? 'Refresh' : 'Get Insights'}
          </button>
        </div>

        {entries.length === 0 && !insights && (
          <p className="text-sm text-gray-500 text-center py-4">
            Log some food first, then get personalized AI insights about your diet!
          </p>
        )}

        {error && (
          <div className="bg-red-900/30 border border-red-700 rounded-xl p-3">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-3 py-4">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <p className="text-sm text-gray-400">Analyzing your diet...</p>
          </div>
        )}

        {insights && !loading && (
          <div className="text-sm text-gray-300 whitespace-pre-line leading-relaxed animate-fade-in">
            {insights}
          </div>
        )}
      </div>

      {!goals && (
        <div className="card border-dashed border-yellow-600/50 bg-yellow-900/10">
          <p className="text-sm text-yellow-400 text-center">
            💡 Set your weight goals in the Goals tab for more personalized insights!
          </p>
        </div>
      )}
    </div>
  )
}
