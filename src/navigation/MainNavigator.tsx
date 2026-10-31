import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AddScreen } from '../screens/AddScreen';
import { ComingSoonScreen } from '../screens/ComingSoonScreen';
import { HabitDetailScreen } from '../screens/HabitDetailScreen';
import { MainTabNavigator } from './MainTabNavigator';
import { MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={MainTabNavigator} />
      <Stack.Screen name="Add" component={AddScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="HabitDetail" component={HabitDetailScreen} />
      <Stack.Screen name="ComingSoon" component={ComingSoonScreen} />
    </Stack.Navigator>
  );
}
