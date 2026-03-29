import React from "react";
import { TouchableOpacity, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";

export function FAB() {
  const router = useRouter();

  return (
    <TouchableOpacity 
      style={styles.fabWrapper} 
      activeOpacity={0.8}
      onPress={() => router.push("/add-transaction")}
    >
      <View style={styles.fab}>
        {/* Usamos Feather para un diseño de icono más limpio y minimalista */}
        <Feather name="plus" size={32} color="#355872" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fabWrapper: {
    position: "absolute",
    bottom: 35,
    right: 25,
    // Sombra más difusa y elegante usando el color de acento
    shadowColor: "#9CD5FF",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  fab: {
    width: 65,
    height: 65,
    // Radio de 22 para lograr el efecto "Squircle" moderno
    borderRadius: 22,
    backgroundColor: "#9CD5FF",
    alignItems: "center",
    justifyContent: "center",
    // Un borde interno muy sutil para dar definición
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
});
