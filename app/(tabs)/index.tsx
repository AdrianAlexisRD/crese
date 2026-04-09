import React, { useCallback } from "react";
import { View, Text, ScrollView, RefreshControl, StyleSheet } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useAppStore } from "../../store/useAppStore";
import { BalanceCard } from "../../components/BalanceCard";
import { TransactionItem } from "../../components/TransactionItem";
import { FAB } from "../../components/FAB";
import { Transaction } from "../../types";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 18) return "Buenas tardes";
  return "Buenas noches";
}

function currentMonth() {
  return new Date().toLocaleDateString("es-DO", { month: "long", year: "numeric" });
}

function fmt(n: number) {
  return `RD$${Math.round(n).toLocaleString("es-DO")}`;
}

function dateGroupLabel(dateStr: string): string {
  const today = new Date();
  const d = new Date(dateStr + "T00:00:00");
  const todayStr = today.toISOString().split("T")[0];
  const yestDate = new Date(today);
  yestDate.setDate(yestDate.getDate() - 1);
  const yestStr = yestDate.toISOString().split("T")[0];

  if (dateStr === todayStr) return "Hoy";
  if (dateStr === yestStr) return "Ayer";
  return d.toLocaleDateString("es-DO", { weekday: "long", day: "numeric", month: "long" });
}

function groupTransactionsByDate(transactions: Transaction[]): { label: string; items: Transaction[] }[] {
  const map = new Map<string, Transaction[]>();
  for (const t of transactions) {
    const existing = map.get(t.date) ?? [];
    existing.push(t);
    map.set(t.date, existing);
  }
  return Array.from(map.entries()).map(([date, items]) => ({
    label: dateGroupLabel(date),
    items,
  }));
}

export default function HomeScreen() {
  const router = useRouter();
  const { transactions, balance, isLoading, loadAll, deleteTransaction } = useAppStore();

  useFocusEffect(useCallback(() => { loadAll(); }, []));

  const expenseCount = transactions.filter((t) => t.type === "expense").length;
  const avgExpense = expenseCount > 0 ? balance.expense / expenseCount : 0;
  const groups = groupTransactionsByDate(transactions);

  function handleEdit(id: number) {
    router.push(`/add-transaction?id=${id}`);
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadAll} tintColor="#233D4D" />
        }
      >
        {/* Greeting */}
        <View style={styles.greetRow}>
          <View>
            <Text style={styles.greetText}>{greeting()} 👋</Text>
            <Text style={styles.monthText}>{currentMonth()}</Text>
          </View>
        </View>

        {/* Balance */}
        <BalanceCard balance={balance.balance} income={balance.income} expense={balance.expense} />

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Registros</Text>
            <Text style={styles.statValue}>{transactions.length}</Text>
          </View>
          <View style={[styles.statBox, { marginLeft: 10 }]}>
            <Text style={styles.statLabel}>Gasto promedio</Text>
            <Text style={[styles.statValue, { color: "#E74C3C", fontSize: 15 }]}>
              {fmt(avgExpense)}
            </Text>
          </View>
          <View style={[styles.statBox, { marginLeft: 10 }]}>
            <Text style={styles.statLabel}>Ahorro est.</Text>
            <Text style={[styles.statValue, { color: "#22C55E", fontSize: 15 }]}>
              {balance.balance >= 0 ? fmt(balance.balance) : "RD$0"}
            </Text>
          </View>
        </View>

        {/* Transactions grouped by date */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transacciones</Text>
            {transactions.length > 0 && (
              <Text style={styles.sectionCount}>{transactions.length} registros</Text>
            )}
          </View>

          {transactions.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>💸</Text>
              <Text style={styles.emptyTitle}>Sin transacciones aún</Text>
              <Text style={styles.emptyText}>Presiona + para agregar tu primer registro</Text>
            </View>
          ) : (
            groups.map((group) => (
              <View key={group.label}>
                <Text style={styles.dateHeader}>{group.label}</Text>
                {group.items.map((t) => (
                  <TransactionItem
                    key={t.id}
                    transaction={t}
                    onDelete={deleteTransaction}
                    onEdit={handleEdit}
                  />
                ))}
              </View>
            ))
          )}

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      <FAB />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5FBE6" },
  greetRow: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  greetText: { fontSize: 22, fontWeight: "bold", color: "#233D4D" },
  monthText: { fontSize: 13, color: "#6B7280", marginTop: 2, textTransform: "capitalize" },
  statsRow: { flexDirection: "row", marginHorizontal: 16, marginTop: 14 },
  statBox: {
    flex: 1, backgroundColor: "#fff", borderRadius: 14, padding: 14,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statLabel: { fontSize: 10, color: "#9CA3AF", fontWeight: "600" },
  statValue: { fontSize: 16, fontWeight: "bold", color: "#233D4D", marginTop: 4 },
  section: { marginTop: 22 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 17, fontWeight: "bold", color: "#233D4D" },
  sectionCount: { fontSize: 12, color: "#FE7F2D", fontWeight: "600" },
  dateHeader: {
    fontSize: 12,
    fontWeight: "700",
    color: "#9CA3AF",
    textTransform: "capitalize",
    paddingHorizontal: 22,
    paddingVertical: 8,
    letterSpacing: 0.3,
  },
  empty: { alignItems: "center", paddingVertical: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: "600", color: "#233D4D" },
  emptyText: { fontSize: 13, color: "#9CA3AF", marginTop: 6, textAlign: "center" },
});
