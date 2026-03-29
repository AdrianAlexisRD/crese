import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { Feather } from "@expo/vector-icons";
import { Image, Platform, StyleSheet, Text } from "react-native";

import HomeScreen from "../screens/HomeScreen";
import StatsScreen from "../screens/StatsScreen";
import SavingsScreen from "../screens/SavingsScreen";
import SettingsScreen from "../screens/SettingsScreen";
import AddTransactionScreen from "../screens/AddTransactionScreen";
// import { View } from "react-native/types_generated/index";

export type HomeStackParamList = {
  HomeMain: undefined;
  AddTransaction: undefined;
};

const Tab = createBottomTabNavigator();
const HomeStack = createStackNavigator<HomeStackParamList>();

// Estilo de encabezado "Invisible"
const HEADER_STYLE = {
  headerShadowVisible: false,
  headerStyle: { 
    backgroundColor: "#FFFFFF",
  },
  headerTitleAlign: "left" as const, // Alineación moderna a la izquierda
  headerTitleStyle: { 
    fontWeight: "900" as const, 
    fontSize: 24,
    color: "#355872",
    letterSpacing: -1,
  },
  headerTintColor: "#355872",
};

function HomeStackNav() {
  return (
    <HomeStack.Navigator screenOptions={HEADER_STYLE}>
      <HomeStack.Screen
        name="HomeMain"
        component={HomeScreen}
      options={{                                                                                                                   
      title: "Home",                                                                                                           
      headerTitleStyle: { ...HEADER_STYLE.headerTitleStyle, fontSize: 28, color: "#355872" }     
          
        }}
      />
      <HomeStack.Screen
        name="AddTransaction"
        component={AddTransactionScreen}
        options={{ 
          title: "Nueva Transacción", 
          // presentation: "cardStack", // Deslizamiento lateral más fluido
          headerTitleAlign: 'center',
          headerTitleStyle: { ...HEADER_STYLE.headerTitleStyle, fontSize: 18, letterSpacing: 0 }
        }}
      />
    </HomeStack.Navigator>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: "#355872",
          tabBarInactiveTintColor: "#CBD5E1",
          tabBarShowLabel: false, // Eliminamos labels para un look minimalista extremo
          tabBarStyle: {
            backgroundColor: "#FFFFFF",
            borderTopWidth: 1,
            borderTopColor: "#F1F5F9",
            height: Platform.OS === 'ios' ? 90 : 70,
            paddingTop: 10,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarIcon: ({ color, size, focused }) => {
            const icons: Record<string, keyof typeof Feather.glyphMap> = {
              Home: "grid", // Cambiado por un icono de dashboard más moderno
              Stats: "bar-chart-2",
              Savings: "compass", // Representa dirección hacia metas
              Settings: "sliders",
            };

            return (
              <Feather
                name={icons[route.name] ?? "circle"}
                size={focused ? 26 : 24}
                color={color}
              />
            );
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeStackNav} />
        
        <Tab.Screen
          name="Stats"
          component={StatsScreen}
          options={{
            headerShown: true,
            headerTitle: "Análisis",
            ...HEADER_STYLE,
          }}
        />
        
        <Tab.Screen
          name="Savings"
          component={SavingsScreen}
          options={{
            headerShown: true,
            headerTitle: "Tus Metas",
            ...HEADER_STYLE,
          }}
        />
        
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            headerShown: true,
            headerTitle: "Ajustes",
            ...HEADER_STYLE,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}