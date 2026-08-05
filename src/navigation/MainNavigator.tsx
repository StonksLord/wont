import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AddScreen } from '../screens/AddScreen';
import { MainTabNavigator } from './MainTabNavigator';
import { MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={MainTabNavigator} />
      <Stack.Screen name="Add" component={AddScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}
