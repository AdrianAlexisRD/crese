import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions, Platform } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as DB from "../../db/database";

const W = Dimensions.get("window").width;

type Stat = { category_id: number; name: string; icon: string; color: string; total: number; type: string };

function fmt(n: number) {
  return `RD$ ${Math.round(n).toLocaleString("es-DO")}`;
}

// Gráfico de Barras Minimalista
function BarChart({ data, max }: { data: { label: string; value: number; color: string }[]; max: number }) {
  if (!data.length) return null;
  const barW = Math.min(32, (W - 80) / data.length);
  
  return (
    <View style={styles.barChartContainer}>
      {data.map((d, i) => {
        const h = max > 0 ? Math.max((d.value / max) * 120, 8) : 8;
        return (
          <View key={i} style={styles.barCol}>
            <View style={[styles.bar, { height: h, width: barW, backgroundColor: d.color }]}>
               <View style={styles.barHighlight} />
            </View>
            <Text style={styles.barLabel} numberOfLines={1}>{d.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

// Distribución con Estilo Moderno
function Distribution({ stats, total }: { stats: Stat[]; total: number }) {
  return (
    <View>
      <View style={styles.progressContainer}>
        {stats.map((s, i) => (
          <View
            key={i}
            style={{ 
              flex: total > 0 ? s.total / total : 0, 
              height: 10, 
              backgroundColor: s.color,
              marginRight: 2 
            }}
          />
        ))}
      </View>
      
      {stats.map((s) => (
        <View key={s.category_id} style={styles.legendItem}>
          <View style={styles.legendInfo}>
            <View style={[styles.categoryCircle, { backgroundColor: s.color + "15" }]}>
              <Text style={{ fontSize: 14 }}>{s.icon}</Text>
            </View>
            <View>
              <Text style={styles.legendName}>{s.name}</Text>
              <Text style={styles.legendPct}>
                {total > 0 ? Math.round((s.total / total) * 100) : 0}% del total
              </Text>
            </View>
          </View>
          <Text style={styles.legendAmt}>{fmt(s.total)}</Text>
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
  const barData = filtered.slice(0, 6).map((s) => ({ label: s.name, value: s.total, color: s.color || "#355872" }));
  const maxBar = Math.max(...barData.map((d) => d.value), 1);

  return (
    <ScrollView style={styles.main} showsVerticalScrollIndicator={false}>
      <View style={styles.container}>

        {/* Selector de Fecha Estilizado */}
        <View style={styles.headerNav}>
          <TouchableOpacity style={styles.navBtn} onPress={() => changeMonth(-1)}>
            <Feather name="chevron-left" size={20} color="#355872" />
          </TouchableOpacity>
          <Text style={styles.dateTitle}>{monthLabel}</Text>
          <TouchableOpacity style={styles.navBtn} onPress={() => changeMonth(1)}>
            <Feather name="chevron-right" size={20} color="#355872" />
          </TouchableOpacity>
        </View>

        {/* Resumen de Flujo de Caja */}
        <View style={styles.summaryBox}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Ingresos</Text>
            <Text style={[styles.summaryValue, { color: "#10B981" }]}>{fmt(bal.income)}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Gastos</Text>
            <Text style={[styles.summaryValue, { color: "#EF4444" }]}>{fmt(bal.expense)}</Text>
          </View>
        </View>

        {/* Balance Neto Flotante */}
        <View style={styles.balanceTag}>
          <Text style={styles.balanceLabel}>Balance Neto: </Text>
          <Text style={[styles.balanceValue, { color: bal.balance >= 0 ? "#355872" : "#EF4444" }]}>
            {fmt(bal.balance)}
          </Text>
        </View>

        {/* Selector de Tipo (Tab) */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabTrigger, tab === "expense" && styles.tabTriggerActive]}
            onPress={() => setTab("expense")}
          >
            <Text style={[styles.tabLabel, tab === "expense" && styles.tabLabelActive]}>Gastos</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabTrigger, tab === "income" && styles.tabTriggerActive]}
            onPress={() => setTab("income")}
          >
            <Text style={[styles.tabLabel, tab === "income" && styles.tabLabelActive]}>Ingresos</Text>
          </TouchableOpacity>
        </View>

        {filtered.length === 0 ? (
          <View style={styles.noData}>
            <Feather name="pie-chart" size={48} color="#CBD5E1" />
            <Text style={styles.noDataTitle}>No hay registros</Text>
            <Text style={styles.noDataSub}>No encontramos {tab === "expense" ? 'gastos' : 'ingresos'} para este periodo.</Text>
          </View>
        ) : (
          <>
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Principales Categorías</Text>
              <BarChart data={barData} max={maxBar} />
            </View>

            <View style={[styles.chartCard, { marginBottom: 40 }]}>
              <Text style={styles.chartTitle}>Distribución de {tab === "expense" ? 'Gastos' : 'Ingresos'}</Text>
              <Distribution stats={filtered} total={total} />
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, backgroundColor: "#FFFFFF" },
  container: { padding: 24 },
  
  // Header Nav
  headerNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 24 },
  navBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: "#F8FAFC", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#F1F5F9" },
  dateTitle: { fontSize: 16, fontWeight: "800", color: "#355872", textTransform: "capitalize" },

  // Summary
  summaryBox: { backgroundColor: "#F8FAFC", borderRadius: 24, padding: 24, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#F1F5F9" },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryDivider: { width: 1, height: 40, backgroundColor: "#E2E8F0" },
  summaryLabel: { fontSize: 11, fontWeight: "700", color: "#94A3B8", textTransform: "uppercase", letterSpacing: 0.5 },
  summaryValue: { fontSize: 16, fontWeight: "800", marginTop: 4 },

  balanceTag: { alignSelf: 'center', backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginTop: -18, borderWidth: 1, borderColor: '#F1F5F9', flexDirection: 'row', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  balanceLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  balanceValue: { fontSize: 12, fontWeight: '800' },

  // Tabs
  tabContainer: { flexDirection: "row", backgroundColor: "#F1F5F9", borderRadius: 14, padding: 4, marginVertical: 24 },
  tabTrigger: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 11 },
  tabTriggerActive: { backgroundColor: "#FFFFFF", shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  tabLabel: { fontSize: 13, fontWeight: "700", color: "#94A3B8" },
  tabLabelActive: { color: "#355872" },

  // Cards & Charts
  chartCard: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: "#F1F5F9" },
  chartTitle: { fontSize: 15, fontWeight: "800", color: "#355872", marginBottom: 20 },
  
  barChartContainer: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-around", height: 160, paddingBottom: 10 },
  barCol: { alignItems: "center" },
  bar: { borderRadius: 8, overflow: 'hidden' },
  barHighlight: { width: '100%', height: 4, backgroundColor: 'rgba(255,255,255,0.3)' },
  barLabel: { fontSize: 10, color: "#94A3B8", marginTop: 8, fontWeight: '600', width: 45, textAlign: 'center' },

  progressContainer: { flexDirection: "row", height: 10, borderRadius: 5, overflow: "hidden", marginBottom: 24 },
  
  legendItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  legendInfo: { flexDirection: "row", alignItems: "center" },
  categoryCircle: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 12 },
  legendName: { fontSize: 14, fontWeight: "700", color: "#355872" },
  legendPct: { fontSize: 11, color: "#94A3B8", marginTop: 2 },
  legendAmt: { fontSize: 14, fontWeight: "800", color: "#355872" },

  noData: { alignItems: "center", paddingVertical: 60 },
  noDataTitle: { fontSize: 18, fontWeight: "800", color: "#355872", marginTop: 16 },
  noDataSub: { fontSize: 13, color: "#94A3B8", textAlign: "center", marginTop: 8, paddingHorizontal: 40 },
});