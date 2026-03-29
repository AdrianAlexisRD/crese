import React, { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Image ,
  Alert, Modal, StyleSheet, Platform, KeyboardAvoidingView
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useAppStore } from "../../store/useAppStore";
import { Category } from "../../types";

const ICONS = [
  // Comida & bebida
  "🍔","🌮","☕","🍕","🍜","🥗","🍷","🧃","🍰","🥩",
  // Transporte & viajes
  "🚌","🚗","✈️","🚕","🚲","⛽","🛳️","🚂",
  // Salud & bienestar
  "💊","🏋️","🧘","🏥","💆","🦷",
  // Hogar & servicios
  "🏠","⚡","💧","🔧","📦","🛋️",
  // Entretenimiento & ocio
  "🎮","🎵","🎬","📚","🎭","🎲","🏖️",
  // Ropa & personal
  "👕","💅","👟","👜","💇",
  // Finanzas & trabajo
  "💸","💼","💻","📈","💰","🏦","📊","🤝",
  // Educación & misc
  "🎓","📱","🎁","🛒","🌱","🐾","🏡","⚽","🎨","🔑",
];
const COLORS = ["#FF6B6B","#4ECDC4","#45B7D1","#96CEB4","#FFEAA7","#DDA0DD","#98D8C8","#F0A500","#2ECC71","#3498DB","#9B59B6","#E74C3C","#1ABC9C","#FE7F2D","#FF8C94","#A29BFE"];

export default function SettingsScreen() {
  const { categories, addCategory, deleteCategory, loadCategories } = useAppStore();
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("💰");
  const [color, setColor] = useState("#355872");
  const [type, setType] = useState<"expense" | "income" | "both">("expense");

  useEffect(() => { loadCategories(); }, []);

  async function handleAdd() {
    if (!name.trim()) { Alert.alert("Error", "Ingresa el nombre de la categoría"); return; }
    await addCategory({ name: name.trim(), icon, color, type });
    setModal(false);
    setName(""); setIcon("💰"); setColor("#355872"); setType("expense");
  }

  function confirmDelete(cat: Category) {
    Alert.alert("Eliminar", `¿Deseas eliminar "${cat.name}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => deleteCategory(cat.id) },
    ]);
  }

  const expenses = categories.filter((c) => c.type === "expense" || c.type === "both");
  const incomes = categories.filter((c) => c.type === "income" || c.type === "both");

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>

        {/* Branding Card */}
        <View style={styles.brandCard}>

            <Image source={ require('../../assets/Logo-1.png') } style={styles.brandLogo} />

          <Text style={styles.brandName}>crece$</Text>
          <Text style={styles.brandTagline}>Tu aliado financiero</Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>Versión 1.0.0</Text>
          </View>
        </View>

        {/* Sección Categorías */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Gestión de Categorías</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => setModal(true)}>
            <Feather name="plus" size={16} color="#355872" />
            <Text style={styles.addBtnText}>Añadir</Text>
          </TouchableOpacity>
        </View>

        {/* Gastos */}
        <Text style={styles.groupLabel}>GASTOS</Text>
        <View style={styles.categoryList}>
          {expenses.map((cat) => (
            <CategoryItem key={cat.id} cat={cat} onDelete={() => confirmDelete(cat)} />
          ))}
        </View>

        {/* Ingresos */}
        <Text style={[styles.groupLabel, { marginTop: 24 }]}>INGRESOS</Text>
        <View style={styles.categoryList}>
          {incomes.map((cat) => (
            <CategoryItem key={cat.id} cat={cat} onDelete={() => confirmDelete(cat)} />
          ))}
        </View>

        <View style={{ height: 40 }} />
      </View>

      {/* Modal Moderno */}
      <Modal visible={modal} animationType="slide" transparent>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"} 
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nueva Categoría</Text>
              <TouchableOpacity onPress={() => setModal(false)} style={styles.closeBtn}>
                <Feather name="x" size={20} color="#355872" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              <Text style={styles.inputLabel}>NOMBRE DE CATEGORÍA</Text>
              <TextInput 
                style={styles.input} 
                placeholder="Ej. Restaurantes o Sueldo" 
                placeholderTextColor="#94A3B8" 
                value={name} 
                onChangeText={setName} 
              />

              <Text style={styles.inputLabel}>TIPO DE FLUJO</Text>
              <View style={styles.typeSelector}>
                {(["expense", "income", "both"] as const).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.typeOption, type === t && styles.typeOptionActive]}
                    onPress={() => setType(t)}
                  >
                    <Text style={[styles.typeText, type === t && styles.typeTextActive]}>
                      {t === "expense" ? "Gasto" : t === "income" ? "Ingreso" : "Ambos"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>ICONO REPRESENTATIVO</Text>
              <View style={styles.gridIcons}>
                {ICONS.map((ic) => (
                  <TouchableOpacity
                    key={ic}
                    style={[styles.iconPick, icon === ic && styles.iconPickActive]}
                    onPress={() => setIcon(ic)}
                  >
                    <Text style={{ fontSize: 22 }}>{ic}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>COLOR DE MARCA</Text>
              <View style={styles.gridColors}>
                {COLORS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.colorCircle, { backgroundColor: c }]}
                    onPress={() => setColor(c)}
                  >
                    {color === c && <Feather name="check" size={16} color="#FFF" />}
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity style={styles.mainSaveBtn} onPress={handleAdd}>
                <Text style={styles.mainSaveBtnText}>Guardar Categoría</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
}

// Componente Interno para los items de la lista
function CategoryItem({ cat, onDelete }: { cat: Category, onDelete: () => void }) {
  return (
    <View style={styles.itemRow}>
      <View style={[styles.itemIconBox, { backgroundColor: cat.color + "15" }]}>
        <Text style={{ fontSize: 18 }}>{cat.icon}</Text>
      </View>
      <Text style={styles.itemName}>{cat.name}</Text>
      <TouchableOpacity onPress={onDelete} style={styles.itemDelBtn}>
        <Feather name="trash-2" size={16} color="#CBD5E1" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 24 },
  
  // Brand Card
  brandCard: { 
    backgroundColor: "#F8FAFC", 
    borderRadius: 24, 
    padding: 32, 
    alignItems: "center", 
    marginBottom: 32,
    borderWidth: 1,
    borderColor: "#F1F5F9"
  },
  brandLogo: { width: 80, height: 80, borderRadius: 24, backgroundColor: "#FFFFFF", justifyContent: 'center', alignItems: 'center', marginBottom: 16, elevation: 2, shadowColor: '#355872', shadowOpacity: 0.1, shadowRadius: 10 },
  brandEmoji: { fontSize: 40 },
  brandName: { color: "#355872", fontSize: 28, fontWeight: "900", letterSpacing: -1 },
  brandTagline: { color: "#7AAACE", fontSize: 14, fontWeight: "500", marginTop: 4 },
  versionBadge: { backgroundColor: "#E2E8F0", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginTop: 12 },
  versionText: { color: "#64748B", fontSize: 10, fontWeight: "800", textTransform: "uppercase" },

  // Sections
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#355872", letterSpacing: -0.5 },
  addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: "#9CD5FF", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, gap: 4 },
  addBtnText: { color: "#355872", fontWeight: "700", fontSize: 13 },
  
  groupLabel: { fontSize: 12, fontWeight: "800", color: "#94A3B8", letterSpacing: 1, marginBottom: 12 },
  categoryList: { backgroundColor: "#FFFFFF", borderRadius: 20, overflow: "hidden", borderWidth: 1, borderColor: "#F1F5F9" },
  
  // Item List
  itemRow: { flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
  itemIconBox: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", marginRight: 14 },
  itemName: { flex: 1, fontSize: 15, fontWeight: "600", color: "#355872" },
  itemDelBtn: { padding: 4 },

  // Modal
  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(53, 88, 114, 0.2)" },
  modalSheet: { backgroundColor: "#fff", borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, maxHeight: "92%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  modalTitle: { fontSize: 22, fontWeight: "900", color: "#355872", letterSpacing: -0.5 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#F1F5F9", justifyContent: 'center', alignItems: 'center' },
  
  inputLabel: { fontSize: 11, fontWeight: "800", color: "#7AAACE", marginBottom: 10, letterSpacing: 0.5 },
  input: { backgroundColor: "#F8FAFC", borderRadius: 16, padding: 16, fontSize: 16, fontWeight: "600", color: "#355872", marginBottom: 24, borderWidth: 1, borderColor: "#F1F5F9" },
  
  typeSelector: { flexDirection: "row", gap: 8, marginBottom: 24 },
  typeOption: { flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 14, backgroundColor: "#F1F5F9" },
  typeOptionActive: { backgroundColor: "#355872" },
  typeText: { fontWeight: "700", color: "#94A3B8", fontSize: 13 },
  typeTextActive: { color: "#fff" },

  gridIcons: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 24 },
  iconPick: { width: 50, height: 50, borderRadius: 14, backgroundColor: "#F8FAFC", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#F1F5F9" },
  iconPickActive: { borderColor: "#355872", backgroundColor: "#F0F7FF", borderWidth: 2 },
  
  gridColors: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 32 },
  colorCircle: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  
  mainSaveBtn: { backgroundColor: "#9CD5FF", borderRadius: 20, paddingVertical: 18, alignItems: "center", shadowColor: "#9CD5FF", shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  mainSaveBtnText: { color: "#355872", fontWeight: "900", fontSize: 16 },
});