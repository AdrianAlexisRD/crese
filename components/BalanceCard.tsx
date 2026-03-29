import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { Feather } from "@expo/vector-icons";

interface Props {
  balance: number;
  income: number;
  expense: number;
}

const { width } = Dimensions.get("window");

function fmt(n: number) {
  return `RD$ ${n.toLocaleString("es-DO", { 
    minimumFractionDigits: 0, 
    maximumFractionDigits: 0 
  })}`;
}

export function BalanceCard({ balance, income, expense }: Props) {
  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Decoración de fondo sutil */}
        <View style={styles.circleDecorator} />
        
        <View style={styles.mainContent}>
          <Text style={styles.label}>Balance Disponible</Text>
          <Text style={styles.balance}>{fmt(balance)}</Text>
        </View>

        <View style={styles.statsRow}>
          {/* Columna Ingresos */}
          <View style={styles.statCol}>
            <View style={styles.iconRow}>
              <View style={[styles.miniIcon, { backgroundColor: 'rgba(156, 213, 255, 0.2)' }]}>
                <Feather name="arrow-down-left" size={14} color="#9CD5FF" />
              </View>
              <Text style={styles.sublabel}>Ingresos</Text>
            </View>
            <Text style={styles.incomeAmount}>+{fmt(income)}</Text>
          </View>

          <View style={styles.divider} />

          {/* Columna Gastos */}
          <View style={styles.statCol}>
            <View style={styles.iconRow}>
              <View style={[styles.miniIcon, { backgroundColor: 'rgba(231, 76, 60, 0.15)' }]}>
                <Feather name="arrow-up-right" size={14} color="#FF8A8A" />
              </View>
              <Text style={styles.sublabel}>Gastos</Text>
            </View>
            <Text style={styles.expenseAmount}>-{fmt(expense)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    paddingHorizontal: 24,
    marginTop: 10,
  },
  card: {
    backgroundColor: "#355872",
    borderRadius: 32,
    padding: 28,
    overflow: 'hidden', // Importante para el círculo decorativo
    shadowColor: "#355872",
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 12,
  },
  circleDecorator: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(122, 170, 206, 0.15)',
  },
  mainContent: {
    alignItems: 'flex-start',
    marginBottom: 30,
  },
  label: { 
    fontSize: 13, 
    color: "#9CD5FF", 
    fontWeight: "600",
    textTransform: 'uppercase',
    letterSpacing: 1.2
  },
  balance: { 
    fontSize: 34, 
    fontWeight: "800", 
    color: "#FFFFFF", 
    marginTop: 8,
    letterSpacing: -1
  },
  statsRow: { 
    flexDirection: "row", 
    alignItems: "center",
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 5
  },
  statCol: { 
    flex: 1, 
    paddingLeft: 20 
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6
  },
  miniIcon: {
    width: 22,
    height: 22,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center'
  },
  sublabel: { 
    fontSize: 11, 
    color: "rgba(255, 255, 255, 0.5)", 
    fontWeight: '600'
  },
  incomeAmount: { 
    fontSize: 15, 
    fontWeight: "700", 
    color: "#FFFFFF" 
  },
  expenseAmount: { 
    fontSize: 15, 
    fontWeight: "700", 
    color: "#FF8A8A" // Un rojo más suave para que no choque con el azul
  },
  divider: { 
    width: 1, 
    height: 30, 
    backgroundColor: "rgba(255, 255, 255, 0.15)" 
  },
});