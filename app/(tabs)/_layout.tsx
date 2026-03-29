import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

type IName = React.ComponentProps<typeof Ionicons>["name"];

function Icon({ name, color, size }: { name: IName; color: string; size: number }) {
  return <Ionicons name={name} size={size} color={color} />;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#233D4D",
        tabBarInactiveTintColor: "#9CA3AF",
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopColor: "#E5E7EB",
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        headerStyle: { backgroundColor: "#F5FBE6" },
        headerTintColor: "#233D4D",
        headerTitleStyle: { fontWeight: "bold", fontSize: 18 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          headerTitle: "crece$",
          tabBarIcon: ({ color, size }) => <Icon name="home" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: "Estadísticas",
          headerTitle: "Estadísticas",
          tabBarIcon: ({ color, size }) => <Icon name="bar-chart" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="savings"
        options={{
          title: "Ahorro",
          headerTitle: "Mi Ahorro",
          tabBarIcon: ({ color, size }) => <Icon name="wallet" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Ajustes",
          headerTitle: "Configuración",
          tabBarIcon: ({ color, size }) => <Icon name="settings" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
