import React, { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Alert, Modal, StyleSheet,
} from "react-native";
import { useAppStore } from "../../store/useAppStore";
import { Category } from "../../types";
import * as DB from "../../db/database";

const ICONS = ["🍔","🚌","💊","🎮","👕","🏠","📚","💸","💼","💻","📈","💰","🛒","🎵","✈️","🏋️","🎁","📱","⚡","🌮","☕","🎓","🚗","💅"];
const COLORS = ["#FF6B6B","#4ECDC4","#45B7D1","#96CEB4","#FFEAA7","#DDA0DD","#98D8C8","#F0A500","#2ECC71","#3498DB","#9B59B6","#E74C3C","#1ABC9C","#FE7F2D","#FF8C94","#A29BFE"];

export default function SettingsScreen() {
  const { categories, addCategory, deleteCategory, loadCategories } = useAppStore();
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("💰");
  const [color, setColor] = useState("#FE7F2D");
  const [type, setType] = useState<"expense" | "income" | "both">("expense");

  useEffect(() => { loadCategories(); }, []);

  async function handleAdd() {
    if (!name.trim()) { Alert.alert("Error", "Ingresa el nombre de la categoría"); return; }
    await addCategory({ name: name.trim(), icon, color, type });
    setModal(false);
    setName(""); setIcon("💰"); setColor("#FE7F2D"); setType("expense");
  }

  async function confirmDelete(cat: Category) {
    const count = await DB.getTransactionCountByCategory(cat.id);
    const msg = count > 0
      ? `"${cat.name}" tiene ${count} transacción(es) asociada(s). Esas transacciones perderán su categoría. ¿Continuar?`
      : `¿Eliminar la categoría "${cat.name}"?`;
    Alert.alert("Eliminar categoría", msg, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => deleteCategory(cat.id) },
    ]);
  }

  const expenses = categories.filter((c) => c.type === "expense" || c.type === "both");
  const incomes = categories.filter((c) => c.type === "income" || c.type === "both");

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>

        {/* App info */}
        <View style={styles.appCard}>
          <Text style={{ fontSize: 48, marginBottom: 8 }}>💵</Text>
          <Text style={styles.appName}>crece$</Text>
          <Text style={styles.appDesc}>Control financiero personal</Text>
          <Text style={styles.appVer}>v1.0.0</Text>
        </View>

        {/* Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categorías</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => setModal(true)}>
            <Text style={styles.addBtnText}>+ Nueva</Text>
          </TouchableOpacity>
        </View>

        {/* Expense categories */}
        <Text style={styles.groupLabel}>GASTOS</Text>
        <View style={styles.list}>
          {expenses.map((cat, i) => (
            <View key={cat.id} style={[styles.listItem, i < expenses.length - 1 && styles.listBorder]}>
              <View style={[styles.catIcon, { backgroundColor: cat.color + "22" }]}>
                <Text style={{ fontSize: 18 }}>{cat.icon}</Text>
              </View>
              <Text style={styles.catName}>{cat.name}</Text>
              <TouchableOpacity onPress={() => confirmDelete(cat)}>
                <Text style={styles.delBtn}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Income categories */}
        <Text style={[styles.groupLabel, { marginTop: 20 }]}>INGRESOS</Text>
        <View style={styles.list}>
          {incomes.map((cat, i) => (
            <View key={cat.id} style={[styles.listItem, i < incomes.length - 1 && styles.listBorder]}>
              <View style={[styles.catIcon, { backgroundColor: cat.color + "22" }]}>
                <Text style={{ fontSize: 18 }}>{cat.icon}</Text>
              </View>
              <Text style={styles.catName}>{cat.name}</Text>
              <TouchableOpacity onPress={() => confirmDelete(cat)}>
                <Text style={styles.delBtn}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </View>

      {/* Modal */}
      <Modal visible={modal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nueva categoría</Text>
              <TouchableOpacity onPress={() => setModal(false)}>
                <Text style={{ color: "#9CA3AF", fontSize: 18 }}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>Nombre</Text>
              <TextInput style={styles.input} placeholder="Ej: Restaurantes" placeholderTextColor="#CBD5E1" value={name} onChangeText={setName} />

              <Text style={styles.label}>Tipo</Text>
              <View style={styles.typeRow}>
                {(["expense", "income", "both"] as const).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.typeBtn, type === t && styles.typeBtnActive]}
                    onPress={() => setType(t)}
                  >
                    <Text style={[styles.typeBtnText, type === t && styles.typeBtnTextActive]}>
                      {t === "expense" ? "Gasto" : t === "income" ? "Ingreso" : "Ambos"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Ícono</Text>
              <View style={styles.iconGrid}>
                {ICONS.map((ic) => (
                  <TouchableOpacity
                    key={ic}
                    style={[styles.iconBtn, icon === ic && styles.iconBtnActive]}
                    onPress={() => setIcon(ic)}
                  >
                    <Text style={{ fontSize: 20 }}>{ic}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Color</Text>
              <View style={styles.colorGrid}>
                {COLORS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.colorBtn, { backgroundColor: c }, color === c && styles.colorBtnActive]}
                    onPress={() => setColor(c)}
                  />
                ))}
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
                <Text style={styles.saveBtnText}>Agregar categoría</Text>
              </TouchableOpacity>
              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5FBE6" },
  content: { padding: 16 },
  appCard: { backgroundColor: "#233D4D", borderRadius: 20, padding: 28, alignItems: "center", marginBottom: 22 },
  appName: { color: "#fff", fontSize: 28, fontWeight: "bold" },
  appDesc: { color: "rgba(255,255,255,0.65)", fontSize: 14, marginTop: 4 },
  appVer: { color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 4 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#233D4D" },
  addBtn: { backgroundColor: "#FE7F2D", borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  addBtnText: { color: "#fff", fontWeight: "bold", fontSize: 13 },
  groupLabel: { fontSize: 11, fontWeight: "700", color: "#9CA3AF", letterSpacing: 1, marginBottom: 8 },
  list: { backgroundColor: "#fff", borderRadius: 16, overflow: "hidden", elevation: 2 },
  listItem: { flexDirection: "row", alignItems: "center", padding: 14 },
  listBorder: { borderBottomWidth: 1, borderBottomColor: "#F9FAFB" },
  catIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", marginRight: 12 },
  catName: { flex: 1, fontSize: 15, fontWeight: "500", color: "#233D4D" },
  delBtn: { color: "#D1D5DB", fontSize: 16, padding: 4 },
  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.3)" },
  modalSheet: { backgroundColor: "#fff", borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, maxHeight: "90%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: "bold", color: "#233D4D" },
  label: { fontSize: 13, fontWeight: "600", color: "#233D4D", marginBottom: 8 },
  input: { backgroundColor: "#F9FAFB", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: "#233D4D", marginBottom: 16 },
  typeRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  typeBtn: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 12, backgroundColor: "#F3F4F6" },
  typeBtnActive: { backgroundColor: "#233D4D" },
  typeBtnText: { fontWeight: "600", color: "#9CA3AF", fontSize: 13 },
  typeBtnTextActive: { color: "#fff" },
  iconGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  iconBtn: { width: 42, height: 42, borderRadius: 10, backgroundColor: "#F3F4F6", alignItems: "center", justifyContent: "center" },
  iconBtnActive: { backgroundColor: "#233D4D" },
  colorGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 },
  colorBtn: { width: 32, height: 32, borderRadius: 16 },
  colorBtnActive: { borderWidth: 3, borderColor: "#233D4D" },
  saveBtn: { backgroundColor: "#FE7F2D", borderRadius: 16, paddingVertical: 16, alignItems: "center", elevation: 4 },
  saveBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
