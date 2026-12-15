import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BackButton } from '../components/BackButton';
import { BottomSheet } from '../components/BottomSheet';
import { FadeInView } from '../components/FadeInView';
import { FormError } from '../components/FormError';
import { FormInputRow } from '../components/FormInputRow';
import { FormPickerRow } from '../components/FormPickerRow';
import { FormSwitchRow } from '../components/FormSwitchRow';
import { OptionSheet } from '../components/OptionSheet';
import { PopIn } from '../components/PopIn';
import { Pengy } from '../components/Pengy';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { WontLogo } from '../components/WontLogo';
import { useHabits } from '../context/HabitsContext';
import { HabitIcon, HabitIconKey, habitIconPickerOptions } from '../data/habitIcons';
import {
  habitCategoryOptions,
  habitColorOptions,
  habitFrequencyOptions,
  habitGoalOptions,
} from '../data/habitOptions';
import { MainStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme';

function formatTime(date: Date) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function AddScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList, 'Add'>>();
  const route = useRoute<RouteProp<MainStackParamList, 'Add'>>();
  const { addHabit } = useHabits();

  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState(habitCategoryOptions[0]);
  const [frequency, setFrequency] = useState(habitFrequencyOptions[0]);
  const [goal, setGoal] = useState(habitGoalOptions[0]);
  const [photoCheck, setPhotoCheck] = useState(false);
  const [reminderTime, setReminderTime] = useState(new Date(new Date().setHours(8, 0, 0, 0)));
  const [selectedIcon, setSelectedIcon] = useState<HabitIconKey>(habitIconPickerOptions[0]);
  const [selectedColor, setSelectedColor] = useState(habitColorOptions[0]);

  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const [frequencySheetOpen, setFrequencySheetOpen] = useState(false);
  const [goalSheetOpen, setGoalSheetOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const canSave = name.trim().length > 0 && !saving;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    setSaveError(null);
    try {
      await addHabit({
        name: name.trim(),
        icon: selectedIcon,
        color: selectedColor,
        category,
        frequency,
        reminderTime: formatTime(reminderTime),
        goal,
        notes: notes.trim() || undefined,
        photoCheck,
      });
      if (route.params?.from === 'Home') {
        // Back to Home, which drops in a "Habit added" note.
        navigation.popTo('Tabs', {
          screen: 'Home',
          params: { added: { name: name.trim(), icon: selectedIcon, color: selectedColor } },
        });
      } else {
        // Opened from another tab: close and leave the user where they were.
        navigation.goBack();
      }
    } catch {
      setSaving(false);
      setSaveError("That didn't save. Check your connection and try again.");
    }
  };

  return (
    <Screen scroll>
      <FadeInView style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <WontLogo size={22} />
        {/* Balances the back button so the logo sits centred. Saving is the
            one primary button at the bottom of the form. */}
        <View style={styles.headerSpacer} />
      </FadeInView>

      <FadeInView delay={60} style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text style={styles.title}>Add habit</Text>
          <Text style={styles.subtitle}>Start with one small step.</Text>
        </View>
        <Pengy pose="wave" size={64} />
      </FadeInView>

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

      <FormSwitchRow
        icon="camera-outline"
        label="Photo check"
        hint="Show Pengy a quick photo when it's done."
        value={photoCheck}
        onValueChange={setPhotoCheck}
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
              style={({ pressed }) => [
                styles.iconSwatch,
                isSelected && styles.iconSwatchSelected,
                pressed && styles.swatchPressed,
              ]}
            >
              <HabitIcon
                iconKey={iconKey}
                size={22}
                color={isSelected ? colors.buttonBlue : colors.textSecondary}
              />
              {isSelected ? (
                <PopIn style={styles.badge}>
                  <Ionicons name="checkmark" size={10} color={colors.buttonText} />
                </PopIn>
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
              style={({ pressed }) => [
                styles.colorSwatch,
                { backgroundColor: color },
                isSelected && styles.colorSwatchSelected,
                pressed && styles.swatchPressed,
              ]}
            >
              {isSelected ? (
                <PopIn style={styles.badge}>
                  <Ionicons name="checkmark" size={10} color={colors.buttonText} />
                </PopIn>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {saveError ? (
        <View style={styles.saveError}>
          <FormError message={saveError} />
        </View>
      ) : null}

      <PrimaryButton
        label={saving ? 'Saving' : 'Create habit'}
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

      <BottomSheet
        visible={timePickerOpen}
        onClose={() => setTimePickerOpen(false)}
        style={styles.timeSheet}
      >
        <DateTimePicker
          value={reminderTime}
          mode="time"
          display="spinner"
          onChange={(_, date) => date && setReminderTime(date)}
        />
        <PrimaryButton label="Done" onPress={() => setTimePickerOpen(false)} />
      </BottomSheet>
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
  headerSpacer: {
    width: 40,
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
  swatchPressed: {
    opacity: 0.7,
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
  saveError: {
    marginBottom: spacing.md,
  },
  createButton: {
    marginBottom: spacing.xl,
  },
  timeSheet: {
    gap: spacing.md,
  },
});
