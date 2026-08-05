import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, spacing, typography } from '../theme';
import { BottomSheet } from './BottomSheet';

type Props = {
  visible: boolean;
  title: string;
  options: string[];
  selected?: string;
  onSelect: (option: string) => void;
  onClose: () => void;
};

export function OptionSheet({ visible, title, options, selected, onSelect, onClose }: Props) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text style={styles.title}>{title}</Text>
      {options.map((option) => {
        const isSelected = option === selected;
        return (
          <Pressable
            key={option}
            style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
            onPress={() => {
              onSelect(option);
              onClose();
            }}
          >
            <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
              {option}
            </Text>
            {isSelected ? (
              <Ionicons name="checkmark" size={18} color={colors.buttonBlue} />
            ) : null}
          </Pressable>
        );
      })}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionPressed: {
    opacity: 0.6,
  },
  optionLabel: {
    ...typography.body,
    color: colors.textPrimary,
  },
  optionLabelSelected: {
    fontFamily: typography.bodyMedium.fontFamily,
    color: colors.buttonBlue,
  },
});
