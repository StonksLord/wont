import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { FadeInView } from '../components/FadeInView';
import { Pengy } from '../components/Pengy';
import { Screen } from '../components/Screen';
import { SecondaryButton } from '../components/SecondaryButton';
import { SettingsRow } from '../components/SettingsRow';
import { useAuth, useCurrentUser } from '../context/AuthContext';
import { ProfileMenuItem, profileMenu } from '../data/profileMenu';
import { useProfileStats } from '../hooks/useProfileStats';
import { colors, spacing, typography } from '../theme';
import { MainStackParamList } from '../navigation/types';

// Sections settle top to bottom, capped so the last one never feels late.
const sectionDelay = (index: number) => Math.min(index * 50, 200);

export function ProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { signOut } = useAuth();
  const user = useCurrentUser();
  const { todayTitle, todayNote, allDone, stats } = useProfileStats();

  const openMenuItem = ({ target }: ProfileMenuItem) => {
    navigation.navigate('ComingSoon', { section: target.comingSoon });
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
        <Card tone="pale" style={styles.todayCard}>
          <Pengy pose={allDone ? 'star' : 'wave'} size={48} />
          <View style={styles.todayText}>
            <Text style={styles.todayValue}>{todayTitle}</Text>
            <Text style={styles.todayNote}>{todayNote}</Text>
          </View>
        </Card>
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
  todayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  todayText: {
    flex: 1,
  },
  todayValue: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  todayNote: {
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
