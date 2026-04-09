import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { SavingsPlan } from "../types";

interface Props {
  plan: SavingsPlan;
  onDelete?: (id: number) => void;
}

function fmt(n: number) {
  return `RD$ ${n.toLocaleString("es-DO", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function daysElapsed(startDate: string) {
  // Parse as local time (avoid UTC timezone offset causing -1 day)
  const diff = Date.now() - new Date(startDate + "T00:00:00").getTime();
  return Math.max(0, Math.floor(diff / 86400000));
}

function endDate(startDate: string, days: number) {
  const d = new Date(startDate);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("es-DO", { day: "numeric", month: "short", year: "numeric" });
}

export function SavingsPlanCard({ plan, onDelete }: Props) {
  const [showCal, setShowCal] = useState(false);
  const elapsed = daysElapsed(plan.start_date);
  const progress = Math.min(elapsed / plan.duration_days, 1);
  const saved = Math.min(elapsed * plan.daily_amount, plan.target_amount);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Feather name="target" size={20} color="#355872" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.goal}>Meta: {fmt(plan.target_amount)}</Text>
          <Text style={styles.sub}>{fmt(plan.daily_amount)} / día · {plan.duration_days} días</Text>
        </View>
        {onDelete && (
          <TouchableOpacity 
            onPress={() => onDelete(plan.id)}
            style={styles.deleteBtn}
          >
            <Feather name="x" size={18} color="#D1D5DB" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>
            Día <Text style={styles.highlightText}>{Math.min(elapsed, plan.duration_days)}</Text> de {plan.duration_days}
          </Text>
          <Text style={styles.progressPct}>{Math.round(progress * 100)}%</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Ahorrado</Text>
          <Text style={styles.statIncome}>{fmt(saved)}</Text>
        </View>
        <View style={[styles.statItem, { alignItems: "flex-end" }]}>
          <Text style={styles.statLabel}>Finaliza el</Text>
          <Text style={styles.statDate}>{endDate(plan.start_date, plan.duration_days)}</Text>
        </View>
      </View>

      <TouchableOpacity 
        activeOpacity={0.7}
        onPress={() => setShowCal(!showCal)} 
        style={[styles.calBtn, showCal && styles.calBtnActive]}
      >
        <Feather name={showCal ? "chevron-up" : "calendar"} size={14} color={showCal ? "#355872" : "#7AAACE"} />
        <Text style={[styles.calBtnText, showCal && { color: "#355872" }]}>
          {showCal ? "Ocultar progreso" : "Ver calendario de ahorro"}
        </Text>
      </TouchableOpacity>

      {showCal && (
        <View style={styles.calendarContainer}>
          <View style={styles.calendarGrid}>
            {Array.from({ length: Math.min(plan.duration_days, 30) }).map((_, i) => {
              const day = i + 1;
              const done = day <= elapsed;
              return (
                <View 
                  key={day} 
                  style={[
                    styles.dayBox, 
                    done ? styles.dayDone : styles.dayPending
                  ]}
                >
                  {done ? (
                    <Feather name="check" size={12} color="#fff" />
                  ) : (
                    <Text style={styles.dayNum}>{day}</Text>
                  )}
                </View>
              );
            })}
          </View>
          {plan.duration_days > 30 && (
            <Text style={styles.moreDays}>+{plan.duration_days - 30} días restantes</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: "#F0F4F8",
    shadowColor: "#355872",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  header: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginBottom: 20 
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F0F7FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12
  },
  goal: { 
    fontWeight: "800", 
    fontSize: 18, 
    color: "#355872",
    letterSpacing: -0.5
  },
  sub: { 
    fontSize: 13, 
    color: "#7AAACE", 
    fontWeight: "500",
    marginTop: 2 
  },
  deleteBtn: {
    padding: 8,
  },
  progressSection: {
    backgroundColor: "#F8FAFC",
    padding: 16,
    borderRadius: 20,
    marginBottom: 16
  },
  progressRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    marginBottom: 10,
    alignItems: "center"
  },
  progressLabel: { 
    fontSize: 13, 
    color: "#355872",
    fontWeight: "500" 
  },
  highlightText: {
    fontWeight: "800",
    color: "#355872"
  },
  progressPct: { 
    fontSize: 14, 
    fontWeight: "800", 
    color: "#7AAACE" 
  },
  track: { 
    height: 8, 
    backgroundColor: "#E2E8F0", 
    borderRadius: 10, 
    overflow: "hidden" 
  },
  fill: { 
    height: 8, 
    backgroundColor: "#7AAACE", 
    borderRadius: 10 
  },
  statsRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    paddingHorizontal: 4
  },
  statItem: {
    flex: 1
  },
  statLabel: { 
    fontSize: 11, 
    color: "#9CA3AF", 
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4
  },
  statIncome: { 
    fontWeight: "800", 
    fontSize: 17, 
    color: "#355872" 
  },
  statDate: { 
    fontWeight: "700", 
    fontSize: 14, 
    color: "#7AAACE" 
  },
  calBtn: { 
    marginTop: 20, 
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#F0F7FF"
  },
  calBtnActive: {
    backgroundColor: "#E1E8F0"
  },
  calBtnText: { 
    color: "#7AAACE", 
    fontWeight: "700", 
    fontSize: 13 
  },
  calendarContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 20
  },
  calendarGrid: { 
    flexDirection: "row", 
    flexWrap: "wrap", 
    gap: 8, 
    justifyContent: "center" 
  },
  dayBox: {
    width: 32, 
    height: 32, 
    borderRadius: 10,
    alignItems: "center", 
    justifyContent: "center",
  },
  dayPending: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0"
  },
  dayDone: { 
    backgroundColor: "#355872",
    shadowColor: "#355872",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2
  },
  dayNum: { 
    fontSize: 10, 
    fontWeight: "700", 
    color: "#9CA3AF" 
  },
  moreDays: { 
    fontSize: 11, 
    color: "#7AAACE", 
    textAlign: "center", 
    marginTop: 12,
    fontWeight: "600" 
  },
});