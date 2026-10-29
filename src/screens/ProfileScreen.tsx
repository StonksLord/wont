import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { FadeInView } from '../components/FadeInView';
import { Pengy } from '../components/Pengy';
import { Screen } from '../components/Screen';
import { SecondaryButton } from '../components/SecondaryButton';
import { SettingsRow } from '../components/SettingsRow';
import { useAuth, useCurrentUser } from '../context/AuthContext';
import { ProfileMenuItem, profileMenu } from '../data/profileMenu';
import { useNest } from '../hooks/useNest';
import { useProfileStats } from '../hooks/useProfileStats';
import { colors, spacing, typography } from '../theme';
import { MainStackParamList } from '../navigation/types';

// Sections settle top to bottom, capped so the last one never feels late.
const sectionDelay = (index: number) => Math.min(index * 50, 200);

export function ProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { signOut } = useAuth();
  const user = useCurrentUser();
  const { streakDays, stats } = useProfileStats();
  const { pebbles } = useNest();

  const openMenuItem = ({ target }: ProfileMenuItem) => {
    if ('screen' in target) navigation.navigate(target.screen);
    else navigation.navigate('ComingSoon', { section: target.comingSoon });
  };

  return (
    <Screen scroll>
      <FadeInView delay={sectionDelay(0)}>
        <Text style={styles.title}>Profile</Text>
      </FadeInView>

      <FadeInView delay={sectionDelay(1)} style={styles.identity}>
        <View style={styles.avatar}>
          <Pengy pose="face" size={64} />
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </FadeInView>

      <FadeInView delay={sectionDelay(2)}>
        <Pressable
          onPress={() => navigation.navigate('Progress')}
          accessibilityRole="button"
          accessibilityLabel={`${streakDays} day streak. Open Pengy's nest.`}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Card tone="pale" style={styles.streakCard}>
            <Pengy pose="star" size={48} />
            <View style={styles.streakText}>
              <Text style={styles.streakValue}>{streakDays} day streak</Text>
              <Text style={styles.streakNote}>{pebbles} pebbles in Pengy's nest</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </Card>
        </Pressable>
      </FadeInView>

      <FadeInView delay={sectionDelay(3)}>
        <Card style={styles.listCard}>
          {stats.map((stat, index) => (
            <SettingsRow
              key={stat.id}
              icon={stat.icon}
              label={stat.label}
              value={stat.value}
              divider={index > 0}
            />
          ))}
        </Card>
      </FadeInView>

      <FadeInView delay={sectionDelay(4)}>
        <Card style={styles.listCard}>
          {profileMenu.map((item, index) => (
            <SettingsRow
              key={item.id}
              icon={item.icon}
              label={item.label}
              onPress={() => openMenuItem(item)}
              divider={index > 0}
            />
          ))}
        </Card>
      </FadeInView>

      <FadeInView delay={sectionDelay(5)}>
        <SecondaryButton label="Log out" onPress={signOut} style={styles.logout} />
      </FadeInView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  identity: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  name: {
    ...typography.h2,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  email: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.7,
  },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  streakText: {
    flex: 1,
  },
  streakValue: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  streakNote: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  listCard: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
  },
  logout: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
});
