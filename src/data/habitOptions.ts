import { FrequencyKind } from '../types/database';

export const habitColorOptions = [
  '#5F8DDB',
  '#7BC9A6',
  '#F7C948',
  '#F0876A',
  '#B7A6E0',
  '#6FC7C9',
];

export const habitCategoryOptions = [
  'Wellbeing',
  'Fitness',
  'Mindfulness',
  'Nutrition',
  'Learning',
  'Home',
];

export const habitFrequencyOptions = ['Every day', 'Weekdays', 'Weekends', 'A few times a week'];

// How each frequency label is stored. The database keeps the kind; the app
// shows the label.
export const frequencyKindByLabel: Record<string, FrequencyKind> = {
  'Every day': 'daily',
  Weekdays: 'weekdays',
  Weekends: 'weekends',
  'A few times a week': 'flexible',
};

export const frequencyLabelByKind: Record<FrequencyKind, string> = {
  daily: 'Every day',
  weekdays: 'Weekdays',
  weekends: 'Weekends',
  flexible: 'A few times a week',
};

export const habitGoalOptions = ['5 minutes', '10 minutes', '15 minutes', '20 minutes', '30 minutes', 'No goal'];

