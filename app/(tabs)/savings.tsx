import React, { useState, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Alert, Modal, KeyboardAvoidingView, Platform, StyleSheet,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useAppStore } from "../../store/useAppStore";
import { SavingsPlanCard } from "../../components/SavingsPlanCard";

type Mode = "byTime" | "byProjection" | "byGoal";

function fmt(n: number) {
  return `RD$${Math.round(n).toLocaleString("es-DO")}`;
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
    <View style={{ flex: 1, backgroundColor: "#F5FBE6" }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>

          {/* Banner */}
          <View style={styles.banner}>
            <Text style={styles.bannerTitle}>💰 Sistema de Ahorro</Text>
            <Text style={styles.bannerSub}>Crea un plan y construye tu futuro financiero</Text>
            <TouchableOpacity style={styles.bannerBtn} onPress={() => setModal(true)}>
              <Text style={styles.bannerBtnText}>+ Nuevo plan</Text>
            </TouchableOpacity>
          </View>

          {/* Plans */}
          {savingsPlans.length === 0 ? (
            <View style={styles.empty}>
              <Text style={{ fontSize: 48, marginBottom: 12 }}>🎯</Text>
              <Text style={styles.emptyTitle}>Sin planes aún</Text>
              <Text style={styles.emptyText}>Crea tu primer plan de ahorro y comienza hoy</Text>
            </View>
          ) : (
            savingsPlans.map((p) => (
              <SavingsPlanCard key={p.id} plan={p} onDelete={deleteSavingsPlan} />
            ))
          )}

          {/* Calculator */}
          <View style={styles.calc}>
            <Text style={styles.calcTitle}>📊 Calculadora de ahorro</Text>

            <View style={styles.modeRow}>
              {(["byTime", "byProjection", "byGoal"] as Mode[]).map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.modeBtn, mode === m && styles.modeBtnActive]}
                  onPress={() => setMode(m)}
                >
                  <Text style={[styles.modeBtnText, mode === m && styles.modeBtnTextActive]}>
                    {m === "byTime" ? "Por tiempo" : m === "byProjection" ? "Proyección" : "Por meta"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ahorro diario (RD$)</Text>
              <TextInput style={styles.input} placeholder="100" placeholderTextColor="#CBD5E1" keyboardType="numeric" value={daily} onChangeText={setDaily} />
            </View>

            {mode !== "byGoal" && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Duración (días)</Text>
                <TextInput style={styles.input} placeholder="30" placeholderTextColor="#CBD5E1" keyboardType="numeric" value={days} onChangeText={setDays} />
              </View>
            )}
            {mode === "byGoal" && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Meta de ahorro (RD$)</Text>
                <TextInput style={styles.input} placeholder="50000" placeholderTextColor="#CBD5E1" keyboardType="numeric" value={goal} onChangeText={setGoal} />
              </View>
            )}

            {/* Results */}
            {(mode === "byTime" || mode === "byProjection") && d > 0 && (
              <View style={styles.results}>
                <ResultRow label="1 mes (30 días)" value={fmt(d * 30)} />
                <ResultRow label="6 meses" value={fmt(d * 180)} />
                <ResultRow label="1 año" value={fmt(d * 365)} />
                {mode === "byTime" && n > 0 && (
                  <>
                    <View style={styles.divider} />
                    <ResultRow label={`En ${n} días`} value={fmt(d * n)} highlight />
                  </>
                )}
              </View>
            )}
            {mode === "byGoal" && d > 0 && g > 0 && (
              <View style={styles.results}>
                <ResultRow label="Meta" value={fmt(g)} />
                <ResultRow label="Días necesarios" value={`${daysForGoal} días`} />
                <ResultRow label="Fecha estimada" value={endForGoal} highlight />
              </View>
            )}
          </View>

          <View style={{ height: 30 }} />
        </View>
      </ScrollView>

      {/* Modal */}
      <Modal visible={modal} animationType="slide" transparent>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo plan de ahorro</Text>
              <TouchableOpacity onPress={() => setModal(false)}>
                <Text style={{ color: "#9CA3AF", fontSize: 18 }}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ahorro diario (RD$)</Text>
              <TextInput style={styles.input} placeholder="100" placeholderTextColor="#CBD5E1" keyboardType="numeric" value={daily} onChangeText={setDaily} />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Duración (días)</Text>
              <TextInput style={styles.input} placeholder="30" placeholderTextColor="#CBD5E1" keyboardType="numeric" value={days} onChangeText={setDays} />
            </View>

            {d > 0 && n > 0 && (
              <View style={[styles.results, { marginBottom: 16 }]}>
                <Text style={{ textAlign: "center", color: "#6B7280", fontSize: 13 }}>Total a ahorrar</Text>
                <Text style={{ textAlign: "center", color: "#FE7F2D", fontWeight: "bold", fontSize: 26, marginTop: 4 }}>
                  {fmt(d * n)}
                </Text>
              </View>
            )}

            <TouchableOpacity style={[styles.saveBtn, saving && { backgroundColor: "#D1D5DB" }]} onPress={createPlan} disabled={saving}>
              <Text style={styles.saveBtnText}>{saving ? "Creando..." : "Crear plan"}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function ResultRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={styles.resultRow}>
      <Text style={styles.resultLabel}>{label}</Text>
      <Text style={[styles.resultValue, highlight && { color: "#FE7F2D", fontSize: 16 }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  banner: { backgroundColor: "#215E61", borderRadius: 20, padding: 22, marginBottom: 20 },
  bannerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  bannerSub: { color: "rgba(255,255,255,0.7)", fontSize: 13, marginTop: 4 },
  bannerBtn: { backgroundColor: "#FE7F2D", borderRadius: 14, paddingVertical: 12, alignItems: "center", marginTop: 16 },
  bannerBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  empty: { alignItems: "center", paddingVertical: 40 },
  emptyTitle: { fontSize: 17, fontWeight: "600", color: "#233D4D" },
  emptyText: { fontSize: 13, color: "#9CA3AF", marginTop: 6, textAlign: "center" },
  calc: { backgroundColor: "#fff", borderRadius: 20, padding: 20, elevation: 2 },
  calcTitle: { fontWeight: "bold", fontSize: 16, color: "#233D4D", marginBottom: 16 },
  modeRow: { flexDirection: "row", backgroundColor: "#F3F4F6", borderRadius: 12, padding: 4, marginBottom: 16 },
  modeBtn: { flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 10 },
  modeBtnActive: { backgroundColor: "#233D4D" },
  modeBtnText: { fontSize: 11, fontWeight: "600", color: "#9CA3AF" },
  modeBtnTextActive: { color: "#fff" },
  inputGroup: { marginBottom: 14 },
  inputLabel: { fontSize: 12, color: "#6B7280", marginBottom: 6 },
  input: { backgroundColor: "#F9FAFB", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: "#233D4D" },
  results: { backgroundColor: "#F5FBE6", borderRadius: 14, padding: 16, marginTop: 4 },
  resultRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  resultLabel: { fontSize: 13, color: "#6B7280" },
  resultValue: { fontSize: 13, fontWeight: "bold", color: "#215E61" },
  divider: { height: 1, backgroundColor: "#E5E7EB", marginVertical: 6 },
  modalOverlay: { flex: 1, justifyContent: "flex-end" },
  modalSheet: { backgroundColor: "#fff", borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: "bold", color: "#233D4D" },
  saveBtn: { backgroundColor: "#FE7F2D", borderRadius: 16, paddingVertical: 16, alignItems: "center", elevation: 4 },
  saveBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
