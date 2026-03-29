import React, { useState, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Alert, Modal, KeyboardAvoidingView, Platform, StyleSheet,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useAppStore } from "../../store/useAppStore";
import { SavingsPlanCard } from "../../components/SavingsPlanCard";

type Mode = "byTime" | "byProjection" | "byGoal";

function fmt(n: number) {
  return `RD$ ${Math.round(n).toLocaleString("es-DO")}`;
}

function today() {
  return new Date().toISOString().split("T")[0];
}

export default function SavingsScreen() {
  const { savingsPlans, addSavingsPlan, deleteSavingsPlan, loadAll } = useAppStore();
  const [modal, setModal] = useState(false);
  const [mode, setMode] = useState<Mode>("byTime");
  const [daily, setDaily] = useState("");
  const [days, setDays] = useState("");
  const [goal, setGoal] = useState("");
  const [saving, setSaving] = useState(false);

  useFocusEffect(useCallback(() => { loadAll(); }, []));

  const d = +daily || 0;
  const n = +days || 0;
  const g = +goal || 0;
  const daysForGoal = d > 0 ? Math.ceil(g / d) : 0;
  
  const endForGoal = (() => {
    if (!daysForGoal) return "--";
    const dt = new Date();
    dt.setDate(dt.getDate() + daysForGoal);
    return dt.toLocaleDateString("es-DO", { day: "numeric", month: "short", year: "numeric" });
  })();

  async function createPlan() {
    if (d <= 0) { Alert.alert("Error", "Ingresa un monto diario válido"); return; }
    let finalDays = n, finalTarget = g;
    if (mode === "byTime" || mode === "byProjection") {
      if (n <= 0) { Alert.alert("Error", "Ingresa la duración en días"); return; }
      finalTarget = d * n;
    } else {
      if (g <= 0) { Alert.alert("Error", "Ingresa tu meta de ahorro"); return; }
      finalDays = daysForGoal;
    }
    setSaving(true);
    try {
      await addSavingsPlan({ daily_amount: d, duration_days: finalDays, start_date: today(), target_amount: finalTarget });
      setModal(false);
      setDaily(""); setDays(""); setGoal("");
    } catch { Alert.alert("Error", "No se pudo crear el plan"); }
    finally { setSaving(false); }
  }

  return (
    <View style={styles.mainContainer}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Banner Estilo Tarjeta Premium */}
        <View style={styles.premiumBanner}>
          <View>
            <Text style={styles.bannerLabel}>Mis Ahorros</Text>
            <Text style={styles.bannerTitle}>Construye tu futuro</Text>
          </View>
          <TouchableOpacity style={styles.fabBtn} onPress={() => setModal(true)}>
            <Feather name="plus" size={24} color="#355872" />
          </TouchableOpacity>
        </View>

        {/* Sección de Planes Activos */}
        <Text style={styles.sectionTitle}>Planes Activos</Text>
        {savingsPlans.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Feather name="target" size={32} color="#7AAACE" />
            </View>
            <Text style={styles.emptyTitle}>No hay metas aún</Text>
            <Text style={styles.emptySub}>Define cuánto quieres ahorrar y te ayudaremos a lograrlo.</Text>
          </View>
        ) : (
          savingsPlans.map((p) => (
            <SavingsPlanCard key={p.id} plan={p} onDelete={deleteSavingsPlan} />
          ))
        )}

        {/* Calculadora Inteligente */}
        <View style={styles.calculatorCard}>
          <Text style={styles.calcTitle}>Calculadora Proyectada</Text>
          
          <View style={styles.tabContainer}>
            {(["byTime", "byProjection", "byGoal"] as Mode[]).map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.tabBtn, mode === m && styles.tabBtnActive]}
                onPress={() => setMode(m)}
              >
                <Text style={[styles.tabText, mode === m && styles.tabTextActive]}>
                  {m === "byTime" ? "Tiempo" : m === "byProjection" ? "Proyección" : "Meta"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Ahorro diario (RD$)</Text>
            <TextInput 
              style={styles.mainInput} 
              placeholder="0.00" 
              placeholderTextColor="#94A3B8" 
              keyboardType="numeric" 
              value={daily} 
              onChangeText={setDaily} 
            />
          </View>

          {mode !== "byGoal" ? (
            <View style={styles.formGroup}>
              <Text style={styles.label}>Duración en días</Text>
              <TextInput style={styles.mainInput} placeholder="30" placeholderTextColor="#94A3B8" keyboardType="numeric" value={days} onChangeText={setDays} />
            </View>
          ) : (
            <View style={styles.formGroup}>
              <Text style={styles.label}>¿Cuánto quieres juntar?</Text>
              <TextInput style={styles.mainInput} placeholder="50,000" placeholderTextColor="#94A3B8" keyboardType="numeric" value={goal} onChangeText={setGoal} />
            </View>
          )}

          {/* Visualización de Resultados */}
          {(d > 0) && (
            <View style={styles.resultsBox}>
              <ResultRow 
                label={mode === "byGoal" ? "Días para lograrlo" : "Ahorro en 1 mes"} 
                value={mode === "byGoal" ? `${daysForGoal} días` : fmt(d * 30)} 
              />
              <ResultRow 
                label={mode === "byGoal" ? "Fecha estimada" : "Ahorro en 1 año"} 
                value={mode === "byGoal" ? endForGoal : fmt(d * 365)} 
              />
              <View style={styles.resultDivider} />
              <ResultRow 
                label="Total Final" 
                value={mode === "byGoal" ? fmt(g) : fmt(d * (n || 1))} 
                highlight 
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal Moderno */}
      <Modal visible={modal} animationType="fade" transparent>
        <View style={styles.overlay}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <View style={styles.sheet}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>Crear Nuevo Plan</Text>
                <TouchableOpacity onPress={() => setModal(false)} style={styles.closeBtn}>
                  <Feather name="x" size={20} color="#355872" />
                </TouchableOpacity>
              </View>

              <Text style={styles.sheetLabel}>Monto diario a guardar</Text>
              <TextInput style={styles.sheetInput} placeholder="RD$ 0.00" keyboardType="numeric" value={daily} onChangeText={setDaily} />
              
              <Text style={styles.sheetLabel}>¿Por cuántos días?</Text>
              <TextInput style={styles.sheetInput} placeholder="Ej: 30, 90, 365" keyboardType="numeric" value={days} onChangeText={setDays} />

              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>META TOTAL</Text>
                <Text style={styles.summaryValue}>{fmt(d * n)}</Text>
              </View>

              <TouchableOpacity 
                style={[styles.confirmBtn, (!d || !n || saving) && styles.btnDisabled]} 
                onPress={createPlan} 
                disabled={saving || !d || !n}
              >
                <Text style={styles.confirmBtnText}>{saving ? "Procesando..." : "Empezar Plan de Ahorro"}</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

function ResultRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, highlight && styles.rowValueHighlight]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollContent: { padding: 24, paddingBottom: 40 },
  
  // Banner
  premiumBanner: {
    backgroundColor: "#355872",
    borderRadius: 24,
    padding: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
  },
  bannerLabel: { color: "#9CD5FF", fontSize: 12, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1 },
  bannerTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "800", marginTop: 4 },
  fabBtn: { backgroundColor: "#9CD5FF", width: 48, height: 48, borderRadius: 16, justifyContent: "center", alignItems: "center" },

  // Sections
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#355872", marginBottom: 16 },
  emptyCard: { alignItems: "center", padding: 40, backgroundColor: "#F8FAFC", borderRadius: 24, borderWidth: 1, borderColor: "#F1F5F9" },
  emptyIconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#FFFFFF", justifyContent: "center", alignItems: "center", marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#355872" },
  emptySub: { fontSize: 13, color: "#94A3B8", textAlign: "center", marginTop: 8, lineHeight: 18 },

  // Calculator
  calculatorCard: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 20, marginTop: 24, borderWidth: 1, borderColor: "#F1F5F9" },
  calcTitle: { fontSize: 16, fontWeight: "800", color: "#355872", marginBottom: 20 },
  tabContainer: { flexDirection: "row", backgroundColor: "#F1F5F9", borderRadius: 12, padding: 4, marginBottom: 20 },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: 10 },
  tabBtnActive: { backgroundColor: "#FFFFFF", shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 12, fontWeight: "700", color: "#94A3B8" },
  tabTextActive: { color: "#355872" },

  formGroup: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: "700", color: "#7AAACE", marginBottom: 8, textTransform: "uppercase" },
  mainInput: { backgroundColor: "#F8FAFC", borderRadius: 12, padding: 14, fontSize: 16, fontWeight: "600", color: "#355872", borderWidth: 1, borderColor: "#F1F5F9" },

  // Results box
  resultsBox: { backgroundColor: "#F0F7FF", borderRadius: 16, padding: 16, marginTop: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  rowLabel: { fontSize: 13, color: "#7AAACE", fontWeight: "500" },
  rowValue: { fontSize: 13, fontWeight: "700", color: "#355872" },
  rowValueHighlight: { color: "#355872", fontSize: 18, fontWeight: "900" },
  resultDivider: { height: 1, backgroundColor: "#D1E9FF", marginVertical: 8 },

  // Modal
  overlay: { flex: 1, backgroundColor: "rgba(53, 88, 114, 0.4)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24 },
  sheetHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: "#355872" },
  closeBtn: { width: 32, height: 32, backgroundColor: "#F1F5F9", borderRadius: 16, justifyContent: "center", alignItems: "center" },
  sheetLabel: { fontSize: 13, fontWeight: "700", color: "#7AAACE", marginBottom: 8 },
  sheetInput: { backgroundColor: "#F8FAFC", borderRadius: 16, padding: 16, fontSize: 18, fontWeight: "600", color: "#355872", marginBottom: 20 },
  summaryBox: { backgroundColor: "#355872", borderRadius: 20, padding: 20, alignItems: "center", marginBottom: 24 },
  summaryLabel: { color: "#9CD5FF", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  summaryValue: { color: "#FFFFFF", fontSize: 32, fontWeight: "900", marginTop: 4 },
  confirmBtn: { backgroundColor: "#9CD5FF", borderRadius: 18, paddingVertical: 18, alignItems: "center" },
  confirmBtnText: { color: "#355872", fontWeight: "800", fontSize: 16 },
  btnDisabled: { backgroundColor: "#E2E8F0" },
});