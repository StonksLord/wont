import { useAuth } from '../context/AuthContext';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

export function RootNavigator() {
  const { isSignedIn } = useAuth();
  return isSignedIn ? <MainTabNavigator /> : <AuthNavigator />;
}
