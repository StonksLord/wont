import { StyleSheet, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

export function RootNavigator() {
  const { isSignedIn, loading } = useAuth();
  // The stored session check takes a moment on launch. Hold on the same
  // cream as the font load so nobody sees Welcome flash before Home.
  if (loading) return <View style={styles.blank} />;
  return isSignedIn ? <MainNavigator /> : <AuthNavigator />;
}

const styles = StyleSheet.create({
  blank: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
