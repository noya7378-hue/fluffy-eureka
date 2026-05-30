import { useState, useEffect } from 'react'
import { WeightGoals } from '../types'

interface Props {
  goals: WeightGoals | null
  onSave: (goals: WeightGoals) => void
}

function calcBMR(w: number, h: number, age: number, sex: 'male' | 'female', unit: 'kg' | 'lbs', heightUnit: 'cm' | 'in') {
  const weightKg = unit === 'lbs' ? w * 0.453592 : w
  const heightCm = heightUnit === 'in' ? h * 2.54 : h
  if (sex === 'male') return 10 * weightKg + 6.25 * heightCm - 5 * age + 5
  return 10 * weightKg + 6.25 * heightCm - 5 * age - 161
}

const ACTIVITY_FACTORS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: 'Sedentary (desk job, no exercise)',
  light: 'Lightly active (1-3 days/week)',
  moderate: 'Moderately active (3-5 days/week)',
  active: 'Very active (6-7 days/week)',
  very_active: 'Extremely active (athlete / physical job)',
}

const DEFAULT: WeightGoals = {
  currentWeight: 75,
  targetWeight: 68,
  weightUnit: 'kg',
  goalType: 'lose',
  dailyCalorieGoal: 1800,
  activityLevel: 'moderate',
  height: 170,
  heightUnit: 'cm',
  age: 28,
  sex: 'female',
}

export function GoalsPanel({ goals, onSave }: Props) {
  const [form, setForm] = useState<WeightGoals>(goals || DEFAULT)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (goals) setForm(goals)
  }, [goals])

  const set = (key: keyof WeightGoals, value: unknown) =>
    setForm(prev => ({ ...prev, [key]: value }))

  const suggestedCalories = () => {
    const bmr = calcBMR(form.currentWeight, form.height, form.age, form.sex, form.weightUnit, form.heightUnit)
    const tdee = bmr * ACTIVITY_FACTORS[form.activityLevel]
    if (form.goalType === 'lose') return Math.round(tdee - 500)
    if (form.goalType === 'gain') return Math.round(tdee + 300)
    return Math.round(tdee)
  }

  const handleSave = () => {
    onSave(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const weightDiff = Math.abs(form.targetWeight - form.currentWeight)
  const weeksEstimate = form.goalType === 'lose'
    ? Math.round(weightDiff / (form.weightUnit === 'kg' ? 0.5 : 1.1))
    : form.goalType === 'gain'
    ? Math.round(weightDiff / (form.weightUnit === 'kg' ? 0.25 : 0.55))
    : 0

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-white">🎯 Weight & Calorie Goals</h2>

      {/* Units */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-gray-300">Units</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Weight</label>
            <div className="flex rounded-xl overflow-hidden border border-gray-700">
              {(['kg', 'lbs'] as const).map(u => (
                <button
                  key={u}
                  onClick={() => set('weightUnit', u)}
                  className={`flex-1 py-1.5 text-sm transition-colors ${form.weightUnit === u ? 'bg-green-500 text-gray-950 font-semibold' : 'bg-gray-800 text-gray-400'}`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Height</label>
            <div className="flex rounded-xl overflow-hidden border border-gray-700">
              {(['cm', 'in'] as const).map(u => (
                <button
                  key={u}
                  onClick={() => set('heightUnit', u)}
                  className={`flex-1 py-1.5 text-sm transition-colors ${form.heightUnit === u ? 'bg-green-500 text-gray-950 font-semibold' : 'bg-gray-800 text-gray-400'}`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Basic info */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-gray-300">About You</h3>
        <div className="grid grid-cols-2 gap-3">
          <FormField label={`Current Weight (${form.weightUnit})`} value={form.currentWeight} onChange={v => set('currentWeight', v)} />
          <FormField label={`Target Weight (${form.weightUnit})`} value={form.targetWeight} onChange={v => set('targetWeight', v)} />
          <FormField label={`Height (${form.heightUnit})`} value={form.height} onChange={v => set('height', v)} />
          <FormField label="Age" value={form.age} onChange={v => set('age', v)} />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Sex</label>
          <div className="flex rounded-xl overflow-hidden border border-gray-700">
            {(['female', 'male'] as const).map(s => (
              <button
                key={s}
                onClick={() => set('sex', s)}
                className={`flex-1 py-1.5 text-sm capitalize transition-colors ${form.sex === s ? 'bg-green-500 text-gray-950 font-semibold' : 'bg-gray-800 text-gray-400'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Goal type */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-gray-300">Goal</h3>
        <div className="grid grid-cols-3 gap-2">
          {([
            { key: 'lose', label: '🔥 Lose', desc: 'Calorie deficit' },
            { key: 'maintain', label: '⚖️ Maintain', desc: 'TDEE balance' },
            { key: 'gain', label: '💪 Gain', desc: 'Calorie surplus' },
          ] as const).map(g => (
            <button
              key={g.key}
              onClick={() => set('goalType', g.key)}
              className={`rounded-xl p-2.5 text-center border transition-colors ${
                form.goalType === g.key
                  ? 'border-green-500 bg-green-500/10 text-green-400'
                  : 'border-gray-700 bg-gray-800 text-gray-400'
              }`}
            >
              <p className="font-semibold text-sm">{g.label}</p>
              <p className="text-xs opacity-70 mt-0.5">{g.desc}</p>
            </button>
          ))}
        </div>

        {form.goalType !== 'maintain' && (
          <p className="text-xs text-gray-500 text-center">
            {weightDiff > 0
              ? `Estimated ~${weeksEstimate} weeks to reach your goal at a healthy rate`
              : 'Set different current and target weights to see an estimate'}
          </p>
        )}
      </div>

      {/* Activity level */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-gray-300">Activity Level</h3>
        <div className="space-y-2">
          {Object.entries(ACTIVITY_LABELS).map(([key, label]) => (
            <button
              key={key}
              onClick={() => set('activityLevel', key)}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm border transition-colors ${
                form.activityLevel === key
                  ? 'border-green-500 bg-green-500/10 text-green-300'
                  : 'border-gray-700 bg-gray-800 text-gray-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Calorie goal */}
      <div className="card space-y-3">
        <h3 className="text-sm font-semibold text-gray-300">Daily Calorie Goal</h3>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={form.dailyCalorieGoal}
            onChange={e => set('dailyCalorieGoal', Number(e.target.value))}
            className="input-field text-xl font-bold text-center w-32"
          />
          <div className="text-sm text-gray-400 flex-1">
            <p>kcal / day</p>
            <button
              onClick={() => set('dailyCalorieGoal', suggestedCalories())}
              className="text-green-400 hover:text-green-300 text-xs mt-1 underline"
            >
              Use suggested: {suggestedCalories()} kcal
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-600">
          Based on your stats and activity level (Mifflin-St Jeor formula)
        </p>
      </div>

      <button onClick={handleSave} className="btn-primary w-full py-3 text-base">
        {saved ? '✅ Saved!' : 'Save Goals'}
      </button>
    </div>
  )
}

function FormField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="text-xs text-gray-400 mb-1 block">{label}</label>
      <input
        type="number"
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="input-field"
      />
    </div>
  )
}
