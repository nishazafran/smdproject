// App.js - root of the app. Sets up NAVIGATION with React Navigation:
//   Stack navigator (Tabs -> Setup -> Game)
//   Tabs = bottom tab bar with Home / How to Play / History
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { colors } from './src/theme';
import HomeScreen from './src/screens/HomeScreen';
import HowToPlayScreen from './src/screens/HowToPlayScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SetupScreen from './src/screens/SetupScreen';
import GameScreen from './src/screens/GameScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.cream } };

// Custom icon for the floating tab bar: emoji + label, highlighted when selected.
function TabIcon({ emoji, label, focused, color }) {
  return (
    <View style={[styles.tabIcon, focused && { backgroundColor: color, borderColor: colors.ink }]}>
      <Text style={{ fontSize: 20 }}>{emoji}</Text>
      <Text style={styles.tabLabel}>{label}</Text>
    </View>
  );
}

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Home" focused={focused} color={colors.pink} /> }}
      />
      <Tab.Screen
        name="HowToPlay"
        component={HowToPlayScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="📖" label="Rules" focused={focused} color={colors.mint} /> }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🏆" label="History" focused={focused} color={colors.butter} /> }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <Stack.Screen name="Tabs" component={Tabs} />
          <Stack.Screen name="Setup" component={SetupScreen} />
          <Stack.Screen name="Game" component={GameScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute', left: 18, right: 18, bottom: 14, height: 70, borderRadius: 35,
    backgroundColor: colors.white, borderWidth: 3, borderTopWidth: 3, borderColor: colors.ink,
    elevation: 8, paddingBottom: 0, paddingTop: 0,
  },
  tabIcon: { width: 70, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'transparent' },
  tabLabel: { fontSize: 10, fontWeight: '900', color: colors.ink },
});
