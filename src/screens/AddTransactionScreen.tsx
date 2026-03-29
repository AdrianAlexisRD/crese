import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Alert, KeyboardAvoidingView, Platform, StyleSheet,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAppStore } from "../../store/useAppStore";
import { TransactionType } from "../../types";

function today() {
  return new Date().toISOString().split("T")[0];
}

export default function AddTransactionScreen() {
  const nav = useNavigation();
  const { categories, addTransaction, loadCategories } = useAppStore();
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(today());
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadCategories(); }, []);

  const filtered = categories.filter((c) => c.type === type || c.type === "both");

  async function save() {
    if (!amount || isNaN(+amount) || +amount <= 0) {
      Alert.alert("Error", "Ingresa un monto válido"); return;
    }
    if (!categoryId) {
      Alert.alert("Error", "Selecciona una categoría"); return;
    }
    setSaving(true);
    try {
      await addTransaction({ type, amount: +amount, category_id: categoryId, note, date });
      nav.goBack();
    } catch {
      Alert.alert("Error", "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        <View style={styles.toggle}>
          <TouchableOpacity
            style={[styles.toggleBtn, type === "expense" && styles.toggleExpense]}
            onPress={() => { setType("expense"); setCategoryId(null); }}
          >
            <Text style={[styles.toggleText, type === "expense" && styles.toggleTextActive]}>↓ Gasto</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, type === "income" && styles.toggleIncome]}
            onPress={() => { setType("income"); setCategoryId(null); }}
          >
            <Text style={[styles.toggleText, type === "income" && styles.toggleTextActive]}>↑ Ingreso</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Monto</Text>
        <View style={styles.amountRow}>
          <Text style={styles.currency}>RD$</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            placeholderTextColor="#CBD5E1"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        <Text style={styles.label}>Categoría</Text>
        <View style={styles.chips}>
          {filtered.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.chip, { borderColor: cat.color }, categoryId === cat.id && { backgroundColor: "#355872", borderColor: "#355872" }]}
              onPress={() => setCategoryId(cat.id)}
            >
              <Text style={styles.chipIcon}>{cat.icon}</Text>
              <Text style={[styles.chipText, categoryId === cat.id && { color: "#fff" }]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Nota (opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: Almuerzo en el trabajo"
          placeholderTextColor="#CBD5E1"
          value={note}
          onChangeText={setNote}
        />

        <Text style={styles.label}>Fecha</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#CBD5E1"
          value={date}
          onChangeText={setDate}
        />

        <TouchableOpacity
          style={[styles.saveBtn, saving && { backgroundColor: "#D1D5DB" }]}
          onPress={save}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>{saving ? "Guardando..." : "Guardar transacción"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#F7F8F0" },
  content: { padding: 16, paddingBottom: 40 },
  toggle: {
    flexDirection: "row", backgroundColor: "#fff", borderRadius: 16, padding: 4, marginBottom: 22,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  toggleBtn: { flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 12 },
  toggleExpense: { backgroundColor: "#E74C3C" },
  toggleIncome: { backgroundColor: "#2ECC71" },
  toggleText: { fontWeight: "bold", color: "#9CA3AF" },
  toggleTextActive: { color: "#fff" },
  label: { fontSize: 14, fontWeight: "600", color: "#355872", marginBottom: 8 },
  amountRow: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#fff",
    borderRadius: 14, paddingHorizontal: 16, marginBottom: 20,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  currency: { fontSize: 18, fontWeight: "bold", color: "#355872", marginRight: 8 },
  amountInput: { flex: 1, fontSize: 28, fontWeight: "bold", color: "#355872", paddingVertical: 16 },
  chips: { flexDirection: "row", flexWrap: "wrap", marginBottom: 20, gap: 8 },
  chip: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 24, backgroundColor: "#fff", borderWidth: 1.5,
  },
  chipIcon: { fontSize: 16, marginRight: 6 },
  chipText: { fontSize: 13, fontWeight: "500", color: "#355872" },
  input: {
    backgroundColor: "#fff", borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: "#355872", marginBottom: 20,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  saveBtn: {
    backgroundColor: "#9CD5FF", borderRadius: 16, paddingVertical: 18, alignItems: "center",
    shadowColor: "#9CD5FF", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 8, elevation: 6,
  },
  saveBtnText: { color: "#355872", fontWeight: "bold", fontSize: 17 },
});
