import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Alert, KeyboardAvoidingView, Platform, StyleSheet, ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams, useNavigation } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useAppStore } from "../store/useAppStore";
import { TransactionType } from "../types";
import * as DB from "../db/database";

function today() {
  return new Date().toISOString().split("T")[0];
}

export default function AddTransactionScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<{ id?: string }>();
  const editId = params.id ? Number(params.id) : null;
  const isEditing = editId !== null;

  const { categories, addTransaction, updateTransaction, loadCategories } = useAppStore();
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(today());
  const [saving, setSaving] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(isEditing);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    navigation.setOptions({
      title: isEditing ? "Editar Transacción" : "Nueva Transacción",
    });
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing) return;
    (async () => {
      const tx = await DB.getTransactionById(editId!);
      if (!tx) { router.back(); return; }
      setType(tx.type);
      setAmount(String(tx.amount));
      setCategoryId(tx.category_id);
      setNote(tx.note ?? "");
      setDate(tx.date);
      setLoadingEdit(false);
    })();
  }, [editId]);

  const filtered = categories.filter((c) => c.type === type || c.type === "both");

  function validateDate(d: string): boolean {
    return /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d));
  }

  async function save() {
    if (!amount || isNaN(+amount) || +amount <= 0) {
      Alert.alert("Error", "Ingresa un monto válido"); return;
    }
    if (!categoryId) {
      Alert.alert("Error", "Selecciona una categoría"); return;
    }
    if (!validateDate(date)) {
      Alert.alert("Error", "Fecha inválida. Usa el formato AAAA-MM-DD"); return;
    }
    setSaving(true);
    try {
      const data = { type, amount: +amount, category_id: categoryId, note, date };
      if (isEditing) {
        await updateTransaction(editId!, data);
      } else {
        await addTransaction(data);
      }
      router.back();
    } catch {
      Alert.alert("Error", "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  }

  if (loadingEdit) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#355872" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Type Toggle */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleBtn, type === "expense" && styles.toggleExpenseActive]}
            onPress={() => { setType("expense"); setCategoryId(null); }}
          >
            <Feather name="arrow-up-right" size={14} color={type === "expense" ? "#fff" : "#64748B"} style={{ marginRight: 6 }} />
            <Text style={[styles.toggleText, type === "expense" && styles.textWhite]}>Gasto</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, type === "income" && styles.toggleIncomeActive]}
            onPress={() => { setType("income"); setCategoryId(null); }}
          >
            <Feather name="arrow-down-left" size={14} color={type === "income" ? "#fff" : "#64748B"} style={{ marginRight: 6 }} />
            <Text style={[styles.toggleText, type === "income" && styles.textWhite]}>Ingreso</Text>
          </TouchableOpacity>
        </View>

        {/* Amount */}
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Monto</Text>
          <View style={styles.amountRow}>
            <Text style={styles.currencySymbol}>RD$</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              placeholderTextColor="#CBD5E1"
              keyboardType="decimal-pad"
              autoFocus={!isEditing}
              value={amount}
              onChangeText={setAmount}
            />
          </View>
        </View>

        {/* Categories */}
        <Text style={styles.sectionTitle}>Categoría</Text>
        <View style={styles.categoryGrid}>
          {filtered.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryChip,
                categoryId === cat.id && {
                  backgroundColor: cat.color,
                  borderColor: cat.color,
                },
              ]}
              onPress={() => setCategoryId(cat.id)}
            >
              <Text style={styles.categoryEmoji}>{cat.icon}</Text>
              <Text style={[styles.categoryName, categoryId === cat.id && styles.textWhite]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Details */}
        <View style={styles.inputCard}>
          <View style={styles.detailRow}>
            <Feather name="edit-3" size={18} color="#7AAACE" style={styles.fieldIcon} />
            <TextInput
              style={styles.detailInput}
              placeholder="Nota u observación (opcional)"
              placeholderTextColor="#9CA3AF"
              value={note}
              onChangeText={setNote}
            />
          </View>
          <View style={[styles.detailRow, styles.noBorder]}>
            <Feather name="calendar" size={18} color="#7AAACE" style={styles.fieldIcon} />
            <TextInput
              style={styles.detailInput}
              placeholder="Fecha (AAAA-MM-DD)"
              placeholderTextColor="#9CA3AF"
              value={date}
              onChangeText={setDate}
            />
          </View>
        </View>

        {/* Save */}
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.btnDisabled, type === "income" && !saving && styles.saveBtnIncome]}
          onPress={save}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#355872" />
          ) : (
            <Text style={styles.saveBtnText}>
              {isEditing ? "Guardar cambios" : "Confirmar registro"}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#FFFFFF" },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF" },
  content: { padding: 24, paddingBottom: 60 },

  toggleContainer: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 16,
    padding: 6,
    marginBottom: 28,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  toggleExpenseActive: { backgroundColor: "#355872" },
  toggleIncomeActive: { backgroundColor: "#2ECC71" },
  toggleText: { fontSize: 15, fontWeight: "700", color: "#64748B" },
  textWhite: { color: "#FFFFFF" },

  inputCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#7AAACE",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
  },
  amountRow: { flexDirection: "row", alignItems: "baseline" },
  currencySymbol: { fontSize: 22, fontWeight: "800", color: "#355872", marginRight: 8 },
  amountInput: { flex: 1, fontSize: 40, fontWeight: "900", color: "#355872", letterSpacing: -1 },

  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#355872", marginBottom: 14 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 28 },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  categoryEmoji: { fontSize: 15, marginRight: 6 },
  categoryName: { fontSize: 13, fontWeight: "600", color: "#64748B" },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  noBorder: { borderBottomWidth: 0 },
  fieldIcon: { marginRight: 12 },
  detailInput: { flex: 1, fontSize: 15, color: "#355872", fontWeight: "500" },

  saveBtn: {
    backgroundColor: "#9CD5FF",
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: "#9CD5FF",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
    marginTop: 8,
  },
  saveBtnIncome: {
    backgroundColor: "#2ECC71",
    shadowColor: "#2ECC71",
  },
  btnDisabled: { backgroundColor: "#CBD5E1", shadowOpacity: 0, elevation: 0 },
  saveBtnText: { color: "#355872", fontWeight: "800", fontSize: 16, letterSpacing: -0.2 },
});
