import React, { useState, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Alert, Modal, KeyboardAvoidingView, Platform, StyleSheet,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useAppStore } from "../../store/useAppStore";
import { SavingsPlanCard } from "../../components/SavingsPlanCard";

type CalcMode = "byTime" | "byProjection" | "byGoal";

function fmt(n: number) {
  return `RD$${Math.round(n).toLocaleString("es-DO")}`;
}

function today() {
  return new Date().toISOString().split("T")[0];
}

export default function SavingsScreen() {
  const { savingsPlans, addSavingsPlan, deleteSavingsPlan, loadAll } = useAppStore();

  // Calculator state (independent)
  const [calcMode, setCalcMode] = useState<CalcMode>("byTime");
  const [calcDaily, setCalcDaily] = useState("");
  const [calcDays, setCalcDays] = useState("");
  const [calcGoal, setCalcGoal] = useState("");

  // Modal state (independent from calculator)
  const [modal, setModal] = useState(false);
  const [modalDaily, setModalDaily] = useState("");
  const [modalDays, setModalDays] = useState("");
  const [saving, setSaving] = useState(false);

  useFocusEffect(useCallback(() => { loadAll(); }, []));

  // Calculator derived values
  const cd = +calcDaily || 0;
  const cn = +calcDays || 0;
  const cg = +calcGoal || 0;
  const daysForGoal = cd > 0 ? Math.ceil(cg / cd) : 0;
  const endForGoal = (() => {
    if (!daysForGoal) return "--";
    const dt = new Date();
    dt.setDate(dt.getDate() + daysForGoal);
    return dt.toLocaleDateString("es-DO", { day: "numeric", month: "short", year: "numeric" });
  })();

  // Modal derived values
  const md = +modalDaily || 0;
  const mn = +modalDays || 0;

  function openModal() {
    setModalDaily("");
    setModalDays("");
    setModal(true);
  }

  async function createPlan() {
    if (md <= 0) { Alert.alert("Error", "Ingresa un monto diario válido"); return; }
    if (mn <= 0) { Alert.alert("Error", "Ingresa la duración en días"); return; }
    setSaving(true);
    try {
      await addSavingsPlan({
        daily_amount: md,
        duration_days: mn,
        start_date: today(),
        target_amount: md * mn,
      });
      setModal(false);
    } catch {
      Alert.alert("Error", "No se pudo crear el plan");
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(id: number) {
    Alert.alert("Eliminar plan", "¿Estás seguro de que deseas eliminar este plan de ahorro?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => deleteSavingsPlan(id) },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#F5FBE6" }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>

          {/* Banner */}
          <View style={styles.banner}>
            <Text style={styles.bannerTitle}>💰 Sistema de Ahorro</Text>
            <Text style={styles.bannerSub}>Crea un plan y construye tu futuro financiero</Text>
            <TouchableOpacity style={styles.bannerBtn} onPress={openModal}>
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
              <SavingsPlanCard key={p.id} plan={p} onDelete={confirmDelete} />
            ))
          )}

          {/* Calculator */}
          <View style={styles.calc}>
            <Text style={styles.calcTitle}>📊 Calculadora de ahorro</Text>

            <View style={styles.modeRow}>
              {(["byTime", "byProjection", "byGoal"] as CalcMode[]).map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.modeBtn, calcMode === m && styles.modeBtnActive]}
                  onPress={() => setCalcMode(m)}
                >
                  <Text style={[styles.modeBtnText, calcMode === m && styles.modeBtnTextActive]}>
                    {m === "byTime" ? "Por tiempo" : m === "byProjection" ? "Proyección" : "Por meta"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ahorro diario (RD$)</Text>
              <TextInput
                style={styles.input}
                placeholder="100"
                placeholderTextColor="#CBD5E1"
                keyboardType="numeric"
                value={calcDaily}
                onChangeText={setCalcDaily}
              />
            </View>

            {calcMode !== "byGoal" && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Duración (días)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="30"
                  placeholderTextColor="#CBD5E1"
                  keyboardType="numeric"
                  value={calcDays}
                  onChangeText={setCalcDays}
                />
              </View>
            )}
            {calcMode === "byGoal" && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Meta de ahorro (RD$)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="50000"
                  placeholderTextColor="#CBD5E1"
                  keyboardType="numeric"
                  value={calcGoal}
                  onChangeText={setCalcGoal}
                />
              </View>
            )}

            {(calcMode === "byTime" || calcMode === "byProjection") && cd > 0 && (
              <View style={styles.results}>
                <ResultRow label="1 mes (30 días)" value={fmt(cd * 30)} />
                <ResultRow label="6 meses" value={fmt(cd * 180)} />
                <ResultRow label="1 año" value={fmt(cd * 365)} />
                {calcMode === "byTime" && cn > 0 && (
                  <>
                    <View style={styles.divider} />
                    <ResultRow label={`En ${cn} días`} value={fmt(cd * cn)} highlight />
                  </>
                )}
              </View>
            )}
            {calcMode === "byGoal" && cd > 0 && cg > 0 && (
              <View style={styles.results}>
                <ResultRow label="Meta" value={fmt(cg)} />
                <ResultRow label="Días necesarios" value={`${daysForGoal} días`} />
                <ResultRow label="Fecha estimada" value={endForGoal} highlight />
              </View>
            )}
          </View>

          <View style={{ height: 30 }} />
        </View>
      </ScrollView>

      {/* Modal — state completely separate from calculator */}
      <Modal visible={modal} animationType="slide" transparent>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo plan de ahorro</Text>
              <TouchableOpacity onPress={() => setModal(false)}>
                <Text style={{ color: "#9CA3AF", fontSize: 18 }}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ahorro diario (RD$)</Text>
              <TextInput
                style={styles.input}
                placeholder="100"
                placeholderTextColor="#CBD5E1"
                keyboardType="numeric"
                value={modalDaily}
                onChangeText={setModalDaily}
                autoFocus
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Duración (días)</Text>
              <TextInput
                style={styles.input}
                placeholder="30"
                placeholderTextColor="#CBD5E1"
                keyboardType="numeric"
                value={modalDays}
                onChangeText={setModalDays}
              />
            </View>

            {md > 0 && mn > 0 && (
              <View style={[styles.results, { marginBottom: 16 }]}>
                <Text style={{ textAlign: "center", color: "#6B7280", fontSize: 13 }}>
                  Total a ahorrar
                </Text>
                <Text style={{ textAlign: "center", color: "#FE7F2D", fontWeight: "bold", fontSize: 26, marginTop: 4 }}>
                  {fmt(md * mn)}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.saveBtn, saving && { backgroundColor: "#D1D5DB" }]}
              onPress={createPlan}
              disabled={saving}
            >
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
  bannerBtn: {
    backgroundColor: "#FE7F2D",
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 16,
  },
  bannerBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  empty: { alignItems: "center", paddingVertical: 40 },
  emptyTitle: { fontSize: 17, fontWeight: "600", color: "#233D4D" },
  emptyText: { fontSize: 13, color: "#9CA3AF", marginTop: 6, textAlign: "center" },
  calc: { backgroundColor: "#fff", borderRadius: 20, padding: 20, elevation: 2 },
  calcTitle: { fontWeight: "bold", fontSize: 16, color: "#233D4D", marginBottom: 16 },
  modeRow: {
    flexDirection: "row",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  modeBtn: { flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 10 },
  modeBtnActive: { backgroundColor: "#233D4D" },
  modeBtnText: { fontSize: 11, fontWeight: "600", color: "#9CA3AF" },
  modeBtnTextActive: { color: "#fff" },
  inputGroup: { marginBottom: 14 },
  inputLabel: { fontSize: 12, color: "#6B7280", marginBottom: 6, fontWeight: "600" },
  input: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#233D4D",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  results: { backgroundColor: "#F5FBE6", borderRadius: 14, padding: 16, marginTop: 4 },
  resultRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  resultLabel: { fontSize: 13, color: "#6B7280" },
  resultValue: { fontSize: 13, fontWeight: "bold", color: "#215E61" },
  divider: { height: 1, backgroundColor: "#E5E7EB", marginVertical: 6 },
  modalOverlay: { flex: 1, justifyContent: "flex-end" },
  modalSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", color: "#233D4D" },
  saveBtn: {
    backgroundColor: "#FE7F2D",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    elevation: 4,
  },
  saveBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
