export interface FoodItem {
  name: string
  quantity: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface FoodEntry {
  id: string
  timestamp: string
  text: string
  summary: string
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  items: FoodItem[]
  totalCalories: number
}

export interface WeightGoals {
  currentWeight: number
  targetWeight: number
  weightUnit: 'kg' | 'lbs'
  goalType: 'lose' | 'gain' | 'maintain'
  dailyCalorieGoal: number
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
  height: number
  heightUnit: 'cm' | 'in'
  age: number
  sex: 'male' | 'female'
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface DailyLog {
  date: string
  entries: FoodEntry[]
}
