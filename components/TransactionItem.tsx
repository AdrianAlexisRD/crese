import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Transaction } from "../types";

interface Props {
  transaction: Transaction;
  onDelete?: (id: number) => void;
}

function fmt(n: number) {
  return `RD$ ${n.toLocaleString("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtDate(d: string) {
  // Ajuste para evitar desfases de zona horaria al mostrar solo día y mes
  return new Date(d + "T00:00:00").toLocaleDateString("es-DO", { day: "numeric", month: "short" });
}

export function TransactionItem({ transaction: t, onDelete }: Props) {
  const isIncome = t.type === "income";
  
  // Usamos el color de la categoría con una opacidad muy baja para el fondo del icono
  const iconBgColor = t.category_color ? `${t.category_color}15` : "#F1F5F9";

  return (
    <View style={styles.cardContainer}>
      <View style={styles.row}>
        {/* Icono de Categoría con estilo minimalista */}
        <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
          <Text style={styles.categoryEmoji}>{t.category_icon ?? "💰"}</Text>
        </View>

        {/* Información Central */}
        <View style={styles.info}>
          <Text style={styles.categoryName} numberOfLines={1}>
            {t.category_name ?? "Sin categoría"}
          </Text>
          <View style={styles.metaRow}>
            {t.note ? (
              <Text style={styles.noteText} numberOfLines={1}>{t.note} • </Text>
            ) : null}
            <Text style={styles.dateText}>{fmtDate(t.date)}</Text>
          </View>
        </View>

        {/* Monto y Acción */}
        <View style={styles.rightSection}>
          <Text style={[
            styles.amount, 
            { color: isIncome ? "#22C55E" : "#355872" }
          ]}>
            {isIncome ? "+" : "-"}{fmt(t.amount)}
          </Text>
          
          {onDelete && (
            <TouchableOpacity 
              onPress={() => onDelete(t.id)} 
              style={styles.deleteWrapper}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="trash-2" size={14} color="#CBD5E1" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 22, // Siguiendo el estilo squircle de la pantalla principal
    padding: 14,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    // Sombra sutil tipo FinTech
    shadowColor: "#355872",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  iconContainer: { 
    width: 48, 
    height: 48, 
    borderRadius: 16, 
    alignItems: "center", 
    justifyContent: "center" 
  },
  categoryEmoji: { 
    fontSize: 22 
  },
  info: { 
    flex: 1, 
    marginLeft: 14 
  },
  categoryName: { 
    fontWeight: "700", 
    color: "#355872", 
    fontSize: 15,
    letterSpacing: -0.3
  },
  metaRow: { 
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2 
  },
  noteText: { 
    fontSize: 12, 
    color: "#7AAACE", 
    maxWidth: 120 
  },
  dateText: { 
    fontSize: 12, 
    color: "#9CA3AF",
    fontWeight: "500" 
  },
  rightSection: { 
    alignItems: "flex-end",
    justifyContent: "center" 
  },
  amount: { 
    fontWeight: "800", 
    fontSize: 16,
    letterSpacing: -0.5
  },
  deleteWrapper: { 
    marginTop: 6,
    padding: 2
  }
});