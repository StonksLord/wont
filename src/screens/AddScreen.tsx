import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { BackButton } from '../components/BackButton';
import { FormInputRow } from '../components/FormInputRow';
import { FormPickerRow } from '../components/FormPickerRow';
import { OptionSheet } from '../components/OptionSheet';
import { Pengy } from '../components/Pengy';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { TextLink } from '../components/TextLink';
import { WontLogo } from '../components/WontLogo';
import { useHabits } from '../context/HabitsContext';
import { HabitIcon, HabitIconKey, habitIconPickerOptions } from '../data/habitIcons';
import {
  habitCategoryOptions,
  habitColorOptions,
  habitFrequencyOptions,
  habitGoalOptions,
} from '../data/habitOptions';
import { MainTabParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme';

function formatTime(date: Date) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function AddScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList, 'Add'>>();
  const { addHabit } = useHabits();

  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState(habitCategoryOptions[0]);
  const [frequency, setFrequency] = useState(habitFrequencyOptions[0]);
  const [goal, setGoal] = useState(habitGoalOptions[0]);
  const [reminderTime, setReminderTime] = useState(new Date(new Date().setHours(8, 0, 0, 0)));
  const [selectedIcon, setSelectedIcon] = useState<HabitIconKey>(habitIconPickerOptions[0]);
  const [selectedColor, setSelectedColor] = useState(habitColorOptions[0]);

  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const [frequencySheetOpen, setFrequencySheetOpen] = useState(false);
  const [goalSheetOpen, setGoalSheetOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  const canSave = name.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    addHabit({
      name: name.trim(),
      icon: selectedIcon,
      color: selectedColor,
      category,
      frequency,
      reminderTime: formatTime(reminderTime),
      goal,
      notes: notes.trim() || undefined,
    });
    navigation.navigate('Home');
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <BackButton onPress={() => navigation.navigate('Home')} />
        <WontLogo size={22} />
        <TextLink label="Save" onPress={handleSave} />
      </View>

      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text style={styles.title}>Add habit</Text>
          <Text style={styles.subtitle}>Start with one small step.</Text>
        </View>
        <Pengy pose="wave" size={64} />
      </View>

      <FormInputRow
        icon="pencil-outline"
        label="Habit name"
        placeholder="Morning stretch"
        value={name}
        onChangeText={setName}
      />

      <FormPickerRow
        icon="heart-outline"
        label="Category"
        value={category}
        onPress={() => setCategorySheetOpen(true)}
      />

      <FormPickerRow
        icon="calendar-outline"
        label="Frequency"
        value={frequency}
        onPress={() => setFrequencySheetOpen(true)}
      />

      <FormPickerRow
        icon="notifications-outline"
        label="Reminder"
        value={formatTime(reminderTime)}
        onPress={() => setTimePickerOpen(true)}
      />

      <FormPickerRow
        icon="time-outline"
        label="Goal"
        value={goal}
        onPress={() => setGoalSheetOpen(true)}
      />

      <FormInputRow
        icon="document-text-outline"
        label="Notes"
        placeholder="Optional"
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <Text style={styles.sectionLabel}>Choose an icon</Text>
      <View style={styles.iconGrid}>
        {habitIconPickerOptions.map((iconKey) => {
          const isSelected = iconKey === selectedIcon;
          return (
            <Pressable
              key={iconKey}
              onPress={() => setSelectedIcon(iconKey)}
              style={[styles.iconSwatch, isSelected && styles.iconSwatchSelected]}
            >
              <HabitIcon
                iconKey={iconKey}
                size={22}
                color={isSelected ? colors.buttonBlue : colors.textSecondary}
              />
              {isSelected ? (
                <View style={styles.badge}>
                  <Ionicons name="checkmark" size={10} color="#FFFFFF" />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>Choose a color</Text>
      <View style={styles.colorRow}>
        {habitColorOptions.map((color) => {
          const isSelected = color === selectedColor;
          return (
            <Pressable
              key={color}
              onPress={() => setSelectedColor(color)}
              style={[
                styles.colorSwatch,
                { backgroundColor: color },
                isSelected && styles.colorSwatchSelected,
              ]}
            >
              {isSelected ? (
                <View style={styles.badge}>
                  <Ionicons name="checkmark" size={10} color="#FFFFFF" />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <PrimaryButton
        label="Create habit"
        onPress={handleSave}
        disabled={!canSave}
        style={styles.createButton}
      />

      <OptionSheet
        visible={categorySheetOpen}
        title="Category"
        options={habitCategoryOptions}
        selected={category}
        onSelect={setCategory}
        onClose={() => setCategorySheetOpen(false)}
      />
      <OptionSheet
        visible={frequencySheetOpen}
        title="Frequency"
        options={habitFrequencyOptions}
        selected={frequency}
        onSelect={setFrequency}
        onClose={() => setFrequencySheetOpen(false)}
      />
      <OptionSheet
        visible={goalSheetOpen}
        title="Goal"
        options={habitGoalOptions}
        selected={goal}
        onSelect={setGoal}
        onClose={() => setGoalSheetOpen(false)}
      />

      <Modal visible={timePickerOpen} transparent animationType="slide">
        <Pressable style={styles.backdrop} onPress={() => setTimePickerOpen(false)} />
        <View style={styles.timeSheet}>
          <DateTimePicker
            value={reminderTime}
            mode="time"
            display="spinner"
            onChange={(_, date) => date && setReminderTime(date)}
          />
          <PrimaryButton label="Done" onPress={() => setTimePickerOpen(false)} />
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  titleText: {
    flex: 1,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  sectionLabel: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  iconSwatch: {
    width: 52,
    height: 52,
    borderRadius: radii.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSwatchSelected: {
    borderColor: colors.buttonBlue,
    backgroundColor: colors.paleBlue,
  },
  colorRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchSelected: {
    borderWidth: 2,
    borderColor: colors.textPrimary,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.buttonBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButton: {
    marginBottom: spacing.xl,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(79, 95, 124, 0.35)',
  },
  timeSheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
});
