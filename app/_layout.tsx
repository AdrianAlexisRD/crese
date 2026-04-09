import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { initDatabase } from "../db/database";
import { useAppStore } from "../store/useAppStore";

export default function RootLayout() {
  const loadAll = useAppStore((s) => s.loadAll);

  useEffect(() => {
    initDatabase().then(() => {
      loadAll();
    });
  }, []);

  return (
    <>
      {/* Usamos el estilo dark para que los iconos de la barra de estado se vean nítidos sobre el fondo claro */}
      <StatusBar style="dark" />
      
      <Stack
        screenOptions={{
          headerShadowVisible: false, // Elimina la línea divisoria para un look más limpio
          headerStyle: { 
            backgroundColor: "#FFFFFF", // Fondo blanco puro para coherencia total
          },
          headerTitleStyle: { 
            fontWeight: "800", // Peso extra para un look moderno
            fontSize: 18,
            color: "#355872", // Azul principal
            letterSpacing: -0.5,
          },
          headerTintColor: "#7AAACE", // Color para los botones de "Atrás"
          contentStyle: { backgroundColor: "#FFFFFF" }, // Fondo de las pantallas
        }}
      >
        {/* Pantalla principal de Tabs */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        <Stack.Screen
          name="add-transaction"
          options={{
            title: "Nueva Transacción",
            presentation: "modal",
            headerTitleAlign: "center",
            headerStyle: { backgroundColor: "#FFFFFF" },
          }}
        />
      </Stack>
    </>
  );
}