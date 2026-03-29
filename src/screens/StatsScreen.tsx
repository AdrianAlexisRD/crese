import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as DB from "../../db/database";

const W = Dimensions.get("window").width;

type Stat = {
  category_id: number;
  name: string;
  icon: string;
  color: string;
  total: number;
  type: string;
};

function fmt(n: number) {
  return `RD$ ${Math.round(n).toLocaleString("es-DO")}`;
}

// Gráfico de barras con etiqueta de valor encima
function BarChart({
  data,
  max,
}: {
  data: { label: string; value: number; color: string }[];
  max: number;
}) {
  if (!data.length) return null;
  const barW = Math.min(36, (W - 96) / data.length);

  return (
    <View style={styles.barChartContainer}>
      {data.map((d, i) => {
        const h = max > 0 ? Math.max((d.value / max) * 110, 8) : 8;
        const shortVal =
          d.value >= 1000
            ? `${Math.round(d.value / 1000)}k`
            : `${Math.round(d.value)}`;
        return (
          <View key={i} style={styles.barCol}>
            <Text style={styles.barValue}>{shortVal}</Text>
            <View
              style={[
                styles.bar,
                { height: h, width: barW, backgroundColor: d.color },
              ]}
            >
              <View style={styles.barSheen} />
            </View>
            <Text style={styles.barLabel} numberOfLines={1}>
              {d.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// Distribución: tira de pills + lista con porcentaje destacado
function Distribution({
  stats,
  total,
}: {
  stats: Stat[];
  total: number;
}) {
  return (
    <View>
      {/* Barra de distribución proporcional */}
      <View style={styles.distTrack}>
        {stats.map((s, i) => (
          <View
            key={i}
            style={{
              flex: total > 0 ? s.total / total : 0,
              height: 14,
              backgroundColor: s.color,
              marginRight: i < stats.length - 1 ? 2 : 0,
            }}
          />
        ))}
      </View>

      {/* Lista con porcentaje como badge */}
      <View style={styles.legendList}>
        {stats.map((s) => {
          const pct = total > 0 ? Math.round((s.total / total) * 100) : 0;
          return (
            <View key={s.category_id} style={styles.legendItem}>
              <View style={styles.legendLeft}>
                <View
                  style={[
                    styles.legendIcon,
                    { backgroundColor: `${s.color}18` },
                  ]}
                >
                  <Text style={{ fontSize: 15 }}>{s.icon}</Text>
                </View>
                <View>
                  <Text style={styles.legendName}>{s.name}</Text>
                  <Text style={styles.legendAmt}>{fmt(s.total)}</Text>
                </View>
              </View>
              <View style={[styles.pctBadge, { backgroundColor: `${s.color}18` }]}>
                <Text style={[styles.pctText, { color: s.color }]}>
                  {pct}%
                </Text>
              </View>
            </View>
          );
        })}
      </View>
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
    const [s, b] = await Promise.all([
      DB.getCategoryStats(year, month),
      DB.getMonthlyBalance(year, month),
    ]);
    setStats(s);
    setBal(b);
  }, [year, month]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function changeMonth(d: number) {
    let m = month + d,
      y = year;
    if (m > 12) {
      m = 1;
      y++;
    }
    if (m < 1) {
      m = 12;
      y--;
    }
    setMonth(m);
    setYear(y);
  }

  const monthLabel = new Date(year, month - 1, 1).toLocaleDateString("es-DO", {
    month: "long",
    year: "numeric",
  });
  const filtered = stats.filter((s) => s.type === tab);
  const total = filtered.reduce((sum, s) => sum + s.total, 0);
  const barData = filtered
    .slice(0, 6)
    .map((s) => ({ label: s.name, value: s.total, color: s.color || "#355872" }));
  const maxBar = Math.max(...barData.map((d) => d.value), 1);

  const netPositive = bal.balance >= 0;

  return (
    <ScrollView
      style={styles.main}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={styles.container}>
        {/* Navegación de mes */}
        <View style={styles.headerNav}>
          <TouchableOpacity
            style={styles.navBtn}
            onPress={() => changeMonth(-1)}
          >
            <Feather name="chevron-left" size={20} color="#355872" />
          </TouchableOpacity>
          <Text style={styles.dateTitle}>{monthLabel}</Text>
          <TouchableOpacity
            style={styles.navBtn}
            onPress={() => changeMonth(1)}
          >
            <Feather name="chevron-right" size={20} color="#355872" />
          </TouchableOpacity>
        </View>

        {/* Resumen — dos columnas con color semántico */}
        <View style={styles.summaryBox}>
          <View style={styles.summaryItem}>
            <View style={styles.summaryIconRow}>
              <View style={[styles.summaryIcon, { backgroundColor: "#F0FDF4" }]}>
                <Feather name="arrow-down-left" size={14} color="#16A34A" />
              </View>
              <Text style={styles.summaryLabel}>Ingresos</Text>
            </View>
            <Text style={[styles.summaryValue, { color: "#16A34A" }]}>
              {fmt(bal.income)}
            </Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryItem}>
            <View style={styles.summaryIconRow}>
              <View style={[styles.summaryIcon, { backgroundColor: "#FFF5F5" }]}>
                <Feather name="arrow-up-right" size={14} color="#DC2626" />
              </View>
              <Text style={styles.summaryLabel}>Gastos</Text>
            </View>
            <Text style={[styles.summaryValue, { color: "#DC2626" }]}>
              {fmt(bal.expense)}
            </Text>
          </View>
        </View>

        {/* Balance neto */}
        <View
          style={[
            styles.balanceTag,
            {
              backgroundColor: netPositive ? "#F0FDF4" : "#FFF5F5",
              borderColor: netPositive ? "#BBF7D0" : "#FECACA",
            },
          ]}
        >
          <Text style={styles.balanceLabel}>Balance neto </Text>
          <Text
            style={[
              styles.balanceValue,
              { color: netPositive ? "#16A34A" : "#DC2626" },
            ]}
          >
            {fmt(bal.balance)}
          </Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tabTrigger,
              tab === "expense" && styles.tabTriggerActive,
            ]}
            onPress={() => setTab("expense")}
          >
            <Text
              style={[
                styles.tabLabel,
                tab === "expense" && styles.tabLabelActive,
              ]}
            >
              Gastos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tabTrigger,
              tab === "income" && styles.tabTriggerActive,
            ]}
            onPress={() => setTab("income")}
          >
            <Text
              style={[
                styles.tabLabel,
                tab === "income" && styles.tabLabelActive,
              ]}
            >
              Ingresos
            </Text>
          </TouchableOpacity>
        </View>

        {filtered.length === 0 ? (
          <View style={styles.noData}>
            <View style={styles.noDataIcon}>
              <Feather name="pie-chart" size={36} color="#CBD5E1" />
            </View>
            <Text style={styles.noDataTitle}>Sin registros</Text>
            <Text style={styles.noDataSub}>
              No hay {tab === "expense" ? "gastos" : "ingresos"} para este
              periodo.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Principales categorías</Text>
              <BarChart data={barData} max={maxBar} />
            </View>

            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>
                Distribución de {tab === "expense" ? "gastos" : "ingresos"}
              </Text>
              <Distribution stats={filtered} total={total} />
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, backgroundColor: "#F9FAFB" },
  container: { padding: 24 },

  // Nav
  headerNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EDF2F7",
  },
  dateTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1E3A4F",
    textTransform: "capitalize",
  },

  // Summary
  summaryBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EDF2F7",
    shadowColor: "#2C4A62",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  summaryItem: { flex: 1, paddingHorizontal: 8 },
  summaryIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  summaryIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryDivider: {
    width: 1,
    height: 44,
    backgroundColor: "#EDF2F7",
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.3,
  },

  // Balance neto
  balanceTag: {
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  balanceLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
  },
  balanceValue: {
    fontSize: 12,
    fontWeight: "800",
  },

  // Tabs
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#EDF2F7",
    borderRadius: 14,
    padding: 4,
    marginTop: 22,
    marginBottom: 20,
  },
  tabTrigger: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 11,
  },
  tabTriggerActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  tabLabel: { fontSize: 13, fontWeight: "700", color: "#94A3B8" },
  tabLabelActive: { color: "#1E3A4F" },

  // Cards
  chartCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EDF2F7",
    shadowColor: "#2C4A62",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#1E3A4F",
    marginBottom: 20,
  },

  // Bar chart
  barChartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    height: 170,
    paddingBottom: 8,
  },
  barCol: { alignItems: "center" },
  barValue: {
    fontSize: 9,
    color: "#94A3B8",
    fontWeight: "700",
    marginBottom: 4,
  },
  bar: { borderRadius: 8, overflow: "hidden" },
  barSheen: {
    width: "100%",
    height: 5,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  barLabel: {
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 7,
    fontWeight: "600",
    width: 48,
    textAlign: "center",
  },

  // Distribution
  distTrack: {
    flexDirection: "row",
    height: 14,
    borderRadius: 7,
    overflow: "hidden",
    marginBottom: 20,
  },
  legendList: { gap: 12 },
  legendItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  legendLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  legendIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  legendName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1E3A4F",
  },
  legendAmt: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 2,
    fontWeight: "500",
  },
  // Badge de porcentaje — reemplaza el texto plano
  pctBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  pctText: {
    fontSize: 12,
    fontWeight: "800",
  },

  // Sin datos
  noData: { alignItems: "center", paddingVertical: 60 },
  noDataIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  noDataTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#1E3A4F",
  },
  noDataSub: {
    fontSize: 13,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 6,
    paddingHorizontal: 40,
    lineHeight: 19,
  },
});
