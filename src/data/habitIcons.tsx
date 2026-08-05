import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

export type HabitIconKey =
  | 'sun'
  | 'water'
  | 'book'
  | 'noSugar'
  | 'heart'
  | 'run'
  | 'lotus'
  | 'shoe'
  | 'dumbbell'
  | 'bed';

type IconDef =
  | { lib: 'ionicons'; name: keyof typeof Ionicons.glyphMap }
  | { lib: 'mci'; name: keyof typeof MaterialCommunityIcons.glyphMap };

export const habitIconRegistry: Record<HabitIconKey, IconDef> = {
  sun: { lib: 'ionicons', name: 'sunny-outline' },
  water: { lib: 'ionicons', name: 'water-outline' },
  book: { lib: 'ionicons', name: 'book-outline' },
  noSugar: { lib: 'ionicons', name: 'close-circle-outline' },
  heart: { lib: 'ionicons', name: 'heart-outline' },
  run: { lib: 'ionicons', name: 'walk-outline' },
  lotus: { lib: 'mci', name: 'meditation' },
  shoe: { lib: 'mci', name: 'shoe-sneaker' },
  dumbbell: { lib: 'ionicons', name: 'barbell-outline' },
  bed: { lib: 'mci', name: 'bed-outline' },
};

export const habitIconPickerOptions: HabitIconKey[] = [
  'run',
  'lotus',
  'water',
  'shoe',
  'book',
  'dumbbell',
  'bed',
];

type HabitIconProps = {
  iconKey: HabitIconKey;
  size?: number;
  color?: string;
};

export function HabitIcon({ iconKey, size = 20, color = '#4F5F7C' }: HabitIconProps) {
  const def = habitIconRegistry[iconKey];
  if (def.lib === 'mci') {
    return <MaterialCommunityIcons name={def.name} size={size} color={color} />;
  }
  return <Ionicons name={def.name} size={size} color={color} />;
}
