import { useAuth } from '../context/AuthContext';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

export function RootNavigator() {
  const { isSignedIn } = useAuth();
  return isSignedIn ? <MainNavigator /> : <AuthNavigator />;
}
