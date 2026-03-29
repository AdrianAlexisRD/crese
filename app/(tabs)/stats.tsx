import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { useFocusEffect } from "expo-router";
import * as DB from "../../db/database";

const W = Dimensions.get("window").width;

type Stat = { category_id: number; name: string; icon: string; color: string; total: number; type: string };

function fmt(n: number) {
  return `RD$${Math.round(n).toLocaleString("es-DO")}`;
}

function BarChart({ data, max }: { data: { label: string; value: number; color: string }[]; max: number }) {
  if (!data.length) return null;
  const barW = Math.min(44, (W - 64) / data.length - 10);
  return (
    <View style={styles.barChart}>
      {data.map((d, i) => {
        const h = max > 0 ? Math.max((d.value / max) * 110, 4) : 4;
        return (
          <View key={i} style={styles.barCol}>
            <Text style={styles.barVal}>{Math.round(d.value / 1000)}K</Text>
            <View style={[styles.bar, { height: h, width: barW, backgroundColor: d.color }]} />
            <Text style={[styles.barLabel, { width: barW + 8 }]} numberOfLines={1}>{d.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

function Distribution({ stats, total }: { stats: Stat[]; total: number }) {
  return (
    <View>
      {/* Progress bars */}
      <View style={styles.distBar}>
        {stats.map((s, i) => (
          <View
            key={i}
            style={{ flex: total > 0 ? s.total / total : 0, height: 12, backgroundColor: s.color }}
          />
        ))}
      </View>
      {/* Legend */}
      {stats.map((s) => (
        <View key={s.category_id} style={styles.legendRow}>
          <View style={styles.legendLeft}>
            <View style={[styles.dot, { backgroundColor: s.color }]} />
            <Text style={styles.legendName}>{s.icon} {s.name}</Text>
          </View>
          <View style={styles.legendRight}>
            <Text style={styles.legendAmt}>{fmt(s.total)}</Text>
            <Text style={styles.legendPct}>
              {total > 0 ? Math.round((s.total / total) * 100) : 0}%
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export default function StatsScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [stats, setStats] = useState<Stat[]>([]);
  const [bal, setBal] = useState({ income: 0, expense: 0, balance: 0 });
  const [tab, setTab] = useState<"expense" | "income">("expense");

  const load = useCallback(async () => {
    const [s, b] = await Promise.all([DB.getCategoryStats(year, month), DB.getMonthlyBalance(year, month)]);
    setStats(s);
    setBal(b);
  }, [year, month]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  function changeMonth(d: number) {
    let m = month + d, y = year;
    if (m > 12) { m = 1; y++; }
    if (m < 1) { m = 12; y--; }
    setMonth(m); setYear(y);
  }

  const monthLabel = new Date(year, month - 1, 1).toLocaleDateString("es-DO", { month: "long", year: "numeric" });
  const filtered = stats.filter((s) => s.type === tab);
  const total = filtered.reduce((sum, s) => sum + s.total, 0);
  const barData = filtered.slice(0, 6).map((s) => ({ label: s.name.slice(0, 6), value: s.total, color: s.color || "#233D4D" }));
  const maxBar = Math.max(...barData.map((d) => d.value), 1);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>

        {/* Month selector */}
        <View style={styles.monthRow}>
          <TouchableOpacity style={styles.arrowBtn} onPress={() => changeMonth(-1)}>
            <Text style={styles.arrow}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{monthLabel}</Text>
          <TouchableOpacity style={styles.arrowBtn} onPress={() => changeMonth(1)}>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Monthly summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Resumen del mes</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Ingresos</Text>
              <Text style={[styles.summaryValue, { color: "#2ECC71" }]}>{fmt(bal.income)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Balance</Text>
              <Text style={[styles.summaryValue, { color: bal.balance >= 0 ? "#2ECC71" : "#E74C3C" }]}>
                {fmt(bal.balance)}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Gastos</Text>
              <Text style={[styles.summaryValue, { color: "#E74C3C" }]}>{fmt(bal.expense)}</Text>
            </View>
          </View>
        </View>

        {/* Tab */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, tab === "expense" && styles.tabExpense]}
            onPress={() => setTab("expense")}
          >
            <Text style={[styles.tabText, tab === "expense" && styles.tabTextActive]}>Gastos</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, tab === "income" && styles.tabIncome]}
            onPress={() => setTab("income")}
          >
            <Text style={[styles.tabText, tab === "income" && styles.tabTextActive]}>Ingresos</Text>
          </TouchableOpacity>
        </View>

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyTitle}>Sin datos este mes</Text>
            <Text style={styles.emptyText}>Agrega transacciones para ver estadísticas</Text>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Por categoría</Text>
              <BarChart data={barData} max={maxBar} />
            </View>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Distribución</Text>
              <Distribution stats={filtered} total={total} />
            </View>
          </>
        )}

        <View style={{ height: 30 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5FBE6" },
  content: { padding: 16 },
  monthRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  arrowBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", elevation: 2 },
  arrow: { fontSize: 22, color: "#233D4D", fontWeight: "bold" },
  monthLabel: { fontSize: 17, fontWeight: "bold", color: "#233D4D", textTransform: "capitalize" },
  summaryCard: { backgroundColor: "#233D4D", borderRadius: 20, padding: 20, marginBottom: 16 },
  summaryTitle: { color: "rgba(255,255,255,0.65)", fontSize: 13, textAlign: "center", marginBottom: 12 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between" },
  summaryItem: { alignItems: "center" },
  summaryLabel: { color: "rgba(255,255,255,0.55)", fontSize: 12 },
  summaryValue: { fontWeight: "bold", fontSize: 15, marginTop: 3 },
  tabRow: { flexDirection: "row", backgroundColor: "#fff", borderRadius: 14, padding: 4, marginBottom: 16, elevation: 2 },
  tabBtn: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 10 },
  tabExpense: { backgroundColor: "#E74C3C" },
  tabIncome: { backgroundColor: "#2ECC71" },
  tabText: { fontWeight: "600", color: "#9CA3AF", fontSize: 14 },
  tabTextActive: { color: "#fff" },
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 18, marginBottom: 14, elevation: 2 },
  cardTitle: { fontWeight: "bold", fontSize: 15, color: "#233D4D", marginBottom: 12 },
  barChart: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-around", height: 155, paddingTop: 10 },
  barCol: { alignItems: "center" },
  barVal: { fontSize: 9, color: "#9CA3AF", marginBottom: 4 },
  bar: { borderRadius: 6 },
  barLabel: { fontSize: 10, color: "#6B7280", marginTop: 5, textAlign: "center" },
  distBar: { flexDirection: "row", height: 12, borderRadius: 6, overflow: "hidden", marginBottom: 16 },
  legendRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  legendLeft: { flexDirection: "row", alignItems: "center" },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  legendName: { fontSize: 14, color: "#233D4D" },
  legendRight: { alignItems: "flex-end" },
  legendAmt: { fontWeight: "bold", fontSize: 14, color: "#233D4D" },
  legendPct: { fontSize: 11, color: "#9CA3AF" },
  empty: { alignItems: "center", paddingVertical: 50 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: "#233D4D" },
  emptyText: { fontSize: 13, color: "#9CA3AF", marginTop: 6, textAlign: "center" },
});
