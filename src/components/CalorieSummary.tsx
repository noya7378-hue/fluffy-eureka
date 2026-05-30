import { FoodEntry } from '../types'

interface Props {
  consumed: number
  goal: number
  entries: FoodEntry[]
  goalType?: 'lose' | 'gain' | 'maintain'
}

export function CalorieSummary({ consumed, goal, entries, goalType }: Props) {
  const remaining = goal - consumed
  const pct = Math.min((consumed / goal) * 100, 100)
  const over = consumed > goal

  const totalProtein = entries.reduce((s, e) => s + e.items.reduce((ss, i) => ss + (i.protein || 0), 0), 0)
  const totalCarbs = entries.reduce((s, e) => s + e.items.reduce((ss, i) => ss + (i.carbs || 0), 0), 0)
  const totalFat = entries.reduce((s, e) => s + e.items.reduce((ss, i) => ss + (i.fat || 0), 0), 0)

  const barColor = over
    ? 'bg-red-500'
    : pct > 85
    ? 'bg-yellow-500'
    : 'bg-green-500'

  return (
    <div className="card space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm text-gray-400">Consumed</p>
          <p className="text-4xl font-bold text-white">{consumed.toLocaleString()}</p>
          <p className="text-sm text-gray-500">kcal</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-400">{over ? 'Over by' : 'Remaining'}</p>
          <p className={`text-2xl font-bold ${over ? 'text-red-400' : 'text-green-400'}`}>
            {Math.abs(remaining).toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">of {goal.toLocaleString()} kcal</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 text-right">{Math.round(pct)}% of daily goal</p>
      </div>

      {/* Macros */}
      <div className="grid grid-cols-3 gap-2">
        <MacroCard label="Protein" value={Math.round(totalProtein)} unit="g" color="bg-blue-500/20 text-blue-400 border-blue-500/30" />
        <MacroCard label="Carbs" value={Math.round(totalCarbs)} unit="g" color="bg-yellow-500/20 text-yellow-400 border-yellow-500/30" />
        <MacroCard label="Fat" value={Math.round(totalFat)} unit="g" color="bg-orange-500/20 text-orange-400 border-orange-500/30" />
      </div>

      {goalType && (
        <p className="text-xs text-center text-gray-500">
          {goalType === 'lose' ? '🔥 Weight loss mode — stay at or under your calorie goal'
            : goalType === 'gain' ? '💪 Muscle gain mode — aim to hit or exceed your calorie goal'
            : '⚖️ Maintenance mode — stay close to your calorie goal'}
        </p>
      )}
    </div>
  )
}

function MacroCard({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) {
  return (
    <div className={`rounded-xl border p-2 text-center ${color}`}>
      <p className="text-xs opacity-70">{label}</p>
      <p className="text-lg font-bold">{value}<span className="text-xs font-normal">{unit}</span></p>
    </div>
  )
}
