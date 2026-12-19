import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon } from 'react-native-paper';

import { TabsTypes } from './screensTypes';
import { colors } from '../configs/colors';

// Screens
import TodayScreen from '../features/today/TodayScreen';
import HistoryScreen from '../features/history/HistoryScreen';
import SettingsScreen from '../features/settings/SettingsScreen';

const Tab = createBottomTabNavigator<TabsTypes>();

const tabIcon = (name: string) => ({ color, size }: { color: string; size: number }) => (
  <Icon source={name} color={color} size={size} />
);

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.base.darkest },
        headerTintColor: colors.auxiliary.white,
        headerShadowVisible: false,
        tabBarStyle: { backgroundColor: colors.base.tertiary, borderTopColor: colors.transparency.semiTransparent },
        tabBarActiveTintColor: colors.brand.accent,
        tabBarInactiveTintColor: colors.auxiliary.neutral,
      }}
    >
      <Tab.Screen name="Today" component={TodayScreen} options={{ title: 'Hoje', tabBarIcon: tabIcon('speedometer') }} />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ title: 'Histórico', tabBarIcon: tabIcon('calendar-month-outline') }}
      />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Ajustes', tabBarIcon: tabIcon('cog-outline') }} />
    </Tab.Navigator>
  );
}
