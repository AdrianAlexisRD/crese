import React from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Feather } from "@expo/vector-icons";
import { useAppStore } from "../../store/useAppStore";
import { BalanceCard } from "../../components/BalanceCard";
import { TransactionItem } from "../../components/TransactionItem";
import { HomeStackParamList } from "../navigation/AppNavigator";

type Nav = StackNavigationProp<HomeStackParamList, "HomeMain">;

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 18) return "Buenas tardes";
  return "Buenas noches";
}

function fmt(n: number) {
  return `RD$ ${Math.round(n).toLocaleString("es-DO")}`;
}

export default function HomeScreen() {
  const nav = useNavigation<Nav>();
  const { transactions, balance, isLoading, loadAll, deleteTransaction } =
    useAppStore();

  useFocusEffect(
    React.useCallback(() => {
      loadAll();
    }, [])
  );

  const expenseCount = transactions.filter((t) => t.type === "expense").length;
  const avgExpense = expenseCount > 0 ? balance.expense / expenseCount : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={loadAll}
            tintColor="#355872"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greetText}>{greeting()}</Text>
            <Text style={styles.monthText}>
              {new Date().toLocaleDateString("es-DO", {
                month: "long",
                year: "numeric",
              })}
            </Text>
          </View>
          <TouchableOpacity style={styles.profileBadge}>
            <Feather name="user" size={18} color="#355872" />
          </TouchableOpacity>
        </View>

        <BalanceCard
          balance={balance.balance}
          income={balance.income}
          expense={balance.expense}
        />

        {/* Stats — número primero, contexto abajo */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{transactions.length}</Text>
            <View style={styles.statFooter}>
              <View style={[styles.statIcon, { backgroundColor: "#EFF6FF" }]}>
                <Feather name="list" size={12} color="#7AAACE" />
              </View>
              <Text style={styles.statLabel}>Registros</Text>
            </View>
          </View>

          <View style={styles.statBox}>
            <Text style={[styles.statValue, { fontSize: expenseCount > 0 ? 15 : 20 }]}>
              {expenseCount > 0 ? fmt(avgExpense) : "—"}
            </Text>
            <View style={styles.statFooter}>
              <View style={[styles.statIcon, { backgroundColor: "#FFF5F5" }]}>
                <Feather name="trending-down" size={12} color="#F87171" />
              </View>
              <Text style={styles.statLabel}>Gasto Promedio</Text>
            </View>
          </View>
        </View>

        {/* Actividad reciente */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Actividad Reciente</Text>
            <TouchableOpacity>
              <Text style={styles.sectionAction}>Ver todo</Text>
            </TouchableOpacity>
          </View>

          {transactions.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconWrap}>
                <Feather name="pie-chart" size={32} color="#9CD5FF" />
              </View>
              <Text style={styles.emptyTitle}>Sin movimientos</Text>
              <Text style={styles.emptyText}>
                Tus finanzas aparecerán aquí cuando agregues tu primer registro.
              </Text>
            </View>
          ) : (
            <View style={styles.transactionList}>
              {transactions.map((t) => (
                <TransactionItem
                  key={t.id}
                  transaction={t}
                  onDelete={deleteTransaction}
                />
              ))}
            </View>
          )}
          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => nav.navigate("AddTransaction")}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={28} color="#2C4A62" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  scrollContent: { paddingTop: 20 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 22,
  },
  greetText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1E3A4F",
    letterSpacing: -0.5,
  },
  monthText: {
    fontSize: 13,
    color: "#7AAACE",
    fontWeight: "500",
    textTransform: "capitalize",
    marginTop: 2,
  },
  profileBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#EDF2F7",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2EAF2",
  },

  // Stats — número primero
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginTop: 18,
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "#EDF2F7",
    shadowColor: "#2C4A62",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1E3A4F",
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  statFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statIcon: {
    width: 22,
    height: 22,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  statLabel: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
  },

  // Sección recientes
  section: { marginTop: 28 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#1E3A4F",
    letterSpacing: -0.3,
  },
  sectionAction: {
    fontSize: 13,
    color: "#7AAACE",
    fontWeight: "600",
  },
  transactionList: {
    paddingHorizontal: 4,
  },

  // Estado vacío
  emptyCard: {
    alignItems: "center",
    marginHorizontal: 24,
    paddingVertical: 44,
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#EDF2F7",
    borderStyle: "dashed",
  },
  emptyIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#F0F7FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E3A4F",
  },
  emptyText: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 6,
    textAlign: "center",
    paddingHorizontal: 32,
    lineHeight: 19,
  },

  // FAB
  fab: {
    position: "absolute",
    bottom: 35,
    right: 24,
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: "#9CD5FF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7AAACE",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 10,
  },
});
