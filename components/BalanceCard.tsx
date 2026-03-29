import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";

interface Props {
  balance: number;
  income: number;
  expense: number;
}

function fmt(n: number) {
  return `RD$ ${n.toLocaleString("es-DO", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

// Elemento signature: ratio de gasto sobre ingreso con semáforo de salud
function SpendRatio({ income, expense }: { income: number; expense: number }) {
  const ratio = income > 0 ? Math.min(expense / income, 1) : 0;
  const pct = Math.round(ratio * 100);
  const barColor =
    ratio > 0.85 ? "#FF8A8A" : ratio > 0.55 ? "#FFD580" : "#6EE7B7";

  return (
    <View style={styles.ratioContainer}>
      <View style={styles.ratioHeader}>
        <Text style={styles.ratioLabel}>Del ingreso gastado</Text>
        <Text style={[styles.ratioPct, { color: barColor }]}>{pct}%</Text>
      </View>
      <View style={styles.ratioTrack}>
        <View
          style={[
            styles.ratioFill,
            { width: `${pct}%` as any, backgroundColor: barColor },
          ]}
        />
      </View>
    </View>
  );
}

export function BalanceCard({ balance, income, expense }: Props) {
  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Decoradores de fondo en capas */}
        <View style={styles.ringOuter} />
        <View style={styles.ringInner} />

        {/* Balance principal */}
        <View style={styles.mainContent}>
          <Text style={styles.label}>Balance Disponible</Text>
          <Text style={styles.balance}>{fmt(balance)}</Text>
          <SpendRatio income={income} expense={expense} />
        </View>

        {/* Fila de stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCol}>
            <View style={styles.iconRow}>
              <View style={[styles.miniIcon, { backgroundColor: "rgba(110, 231, 183, 0.15)" }]}>
                <Feather name="arrow-down-left" size={13} color="#6EE7B7" />
              </View>
              <Text style={styles.sublabel}>Ingresos</Text>
            </View>
            <Text style={styles.incomeAmount}>{fmt(income)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statCol}>
            <View style={styles.iconRow}>
              <View style={[styles.miniIcon, { backgroundColor: "rgba(255, 138, 138, 0.15)" }]}>
                <Feather name="arrow-up-right" size={13} color="#FF8A8A" />
              </View>
              <Text style={styles.sublabel}>Gastos</Text>
            </View>
            <Text style={styles.expenseAmount}>{fmt(expense)}</Text>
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
    backgroundColor: "#2C4A62",
    borderRadius: 32,
    padding: 28,
    overflow: "hidden",
    shadowColor: "#1A3347",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 14,
  },

  // Decoradores concéntricos — dan profundidad sin estorbar
  ringOuter: {
    position: "absolute",
    top: -70,
    right: -70,
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "rgba(122, 170, 206, 0.12)",
  },
  ringInner: {
    position: "absolute",
    top: -30,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(122, 170, 206, 0.07)",
  },

  // Balance
  mainContent: {
    marginBottom: 24,
  },
  label: {
    fontSize: 11,
    color: "rgba(156, 213, 255, 0.7)",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  balance: {
    fontSize: 36,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 6,
    letterSpacing: -1.5,
  },

  // Ratio de gasto — elemento signature
  ratioContainer: {
    marginTop: 18,
  },
  ratioHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 7,
  },
  ratioLabel: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.4)",
    fontWeight: "600",
  },
  ratioPct: {
    fontSize: 11,
    fontWeight: "700",
  },
  ratioTrack: {
    height: 3,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 2,
  },
  ratioFill: {
    height: 3,
    borderRadius: 2,
  },

  // Stats row
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.06)",
    paddingVertical: 16,
  },
  statCol: {
    flex: 1,
    paddingLeft: 20,
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
    gap: 6,
  },
  miniIcon: {
    width: 22,
    height: 22,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  sublabel: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.4)",
    fontWeight: "600",
  },
  incomeAmount: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },
  expenseAmount: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FF8A8A",
    letterSpacing: -0.3,
  },
  divider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
});
