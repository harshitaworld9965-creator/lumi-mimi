// Level 1 = essentials (every day), 2 = a little extra care, 3 = extra capacity
export const LEVELS = {
  1: { name: 'Essentials', hint: 'Enough for hard days' },
  2: { name: 'A little extra care', hint: 'For medium-energy days' },
  3: { name: 'Extra capacity', hint: 'Optional on high-energy days' },
}

export const ENERGY_LEVELS = { low: 1, medium: 2, high: 3 }

export const DEFAULT_ITEMS = [
  { name: 'Brush teeth', emoji: '🪥', level: 1 },
  { name: 'Wash face', emoji: '🧼', level: 1 },
  { name: 'Medication', emoji: '💊', level: 1 },
  { name: 'Water', emoji: '💧', level: 1 },
  { name: 'Comb hair', emoji: '💇‍♀️', level: 1 },
  { name: 'Shower', emoji: '🚿', level: 1 },
  { name: 'Gym', emoji: '🏋️‍♀️', level: 1 },
  { name: 'Morning skincare', emoji: '🧴', level: 2 },
  { name: 'Evening skincare', emoji: '🌙', level: 2 },
  { name: 'Fresh clothes', emoji: '👕', level: 2 },
  { name: 'Make the bed', emoji: '🛏️', level: 2 },
  { name: 'Tidy room (5 min)', emoji: '🧹', level: 2 },
  { name: 'Brush teeth before bed', emoji: '🪥', level: 2 },
  { name: '10–15 min room reset', emoji: '✨', level: 3 },
  { name: 'One weekly chore', emoji: '🧺', level: 3 },
  { name: 'Laundry', emoji: '🫧', level: 3 },
  { name: 'Bedsheets', emoji: '🛌', level: 3 },
  { name: 'Declutter a surface', emoji: '📦', level: 3 },
  { name: 'Extra grooming', emoji: '💅', level: 3 },
  { name: 'Second gym session', emoji: '💪', level: 3 },
]

export const MOODS = [
  { value: 1, face: '😞', label: 'Low' },
  { value: 2, face: '😕', label: 'Meh' },
  { value: 3, face: '😐', label: 'Okay' },
  { value: 4, face: '🙂', label: 'Good' },
  { value: 5, face: '😄', label: 'Great' },
]

export const CHEERS = [
  'Lovely!',
  'You did it!',
  'That counts!',
  'Proud of you',
  'One kind thing for you',
  'Look at you go',
]
