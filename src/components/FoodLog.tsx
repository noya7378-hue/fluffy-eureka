import { FoodEntry } from '../types'

interface Props {
  entries: FoodEntry[]
  onRemove: (id: string) => void
}

const MEAL_ICONS: Record<string, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍎',
}

const MEAL_ORDER = ['breakfast', 'lunch', 'dinner', 'snack']

export function FoodLog({ entries, onRemove }: Props) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-12 text-gray-600">
        <p className="text-4xl mb-3">🍽️</p>
        <p className="text-sm">No food logged yet today.</p>
        <p className="text-xs mt-1">Use the chat below to log what you've eaten!</p>
      </div>
    )
  }

  const grouped = MEAL_ORDER.reduce<Record<string, FoodEntry[]>>((acc, meal) => {
    const mealEntries = entries.filter(e => e.mealType === meal)
    if (mealEntries.length) acc[meal] = mealEntries
    return acc
  }, {})

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([meal, mealEntries]) => {
        const mealTotal = mealEntries.reduce((s, e) => s + e.totalCalories, 0)
        return (
          <div key={meal}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-base">{MEAL_ICONS[meal]}</span>
              <h3 className="text-sm font-semibold text-gray-300 capitalize">{meal}</h3>
              <span className="text-xs text-gray-500 ml-auto">{mealTotal} cal</span>
            </div>
            <div className="space-y-2 ml-2 border-l border-gray-800 pl-3">
              {mealEntries.map(entry => (
                <EntryCard key={entry.id} entry={entry} onRemove={onRemove} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function EntryCard({ entry, onRemove }: { entry: FoodEntry; onRemove: (id: string) => void }) {
  const protein = Math.round(entry.items.reduce((s, i) => s + (i.protein || 0), 0))
  const carbs = Math.round(entry.items.reduce((s, i) => s + (i.carbs || 0), 0))
  const fat = Math.round(entry.items.reduce((s, i) => s + (i.fat || 0), 0))

  return (
    <div className="card py-3 group animate-fade-in">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-200 truncate">{entry.summary}</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {new Date(entry.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-sm font-bold text-green-400">{entry.totalCalories} cal</p>
        </div>
        <button
          onClick={() => onRemove(entry.id)}
          className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all text-sm px-1"
          title="Remove"
        >
          ✕
        </button>
      </div>

      {/* Items breakdown */}
      {entry.items.length > 1 && (
        <div className="mt-2 space-y-0.5">
          {entry.items.map((item, i) => (
            <div key={i} className="flex justify-between text-xs text-gray-500">
              <span>{item.name} ({item.quantity})</span>
              <span>{item.calories} cal</span>
            </div>
          ))}
        </div>
      )}

      {/* Macros */}
      <div className="flex gap-2 mt-2">
        <span className="macro-pill bg-blue-500/10 text-blue-400 border border-blue-500/20">P {protein}g</span>
        <span className="macro-pill bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">C {carbs}g</span>
        <span className="macro-pill bg-orange-500/10 text-orange-400 border border-orange-500/20">F {fat}g</span>
      </div>
    </div>
  )
}
