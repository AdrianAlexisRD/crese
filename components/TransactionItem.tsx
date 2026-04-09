import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Transaction } from "../types";

interface Props {
  transaction: Transaction;
  onDelete?: (id: number) => void;
  onEdit?: (id: number) => void;
}

function fmt(n: number) {
  return `RD$ ${n.toLocaleString("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("es-DO", { day: "numeric", month: "short" });
}

export function TransactionItem({ transaction: t, onDelete, onEdit }: Props) {
  const isIncome = t.type === "income";
  const iconBgColor = t.category_color ? `${t.category_color}18` : "#F1F5F9";

  return (
    <View style={styles.cardContainer}>
      <View style={styles.row}>
        {/* Category icon */}
        <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
          <Text style={styles.categoryEmoji}>{t.category_icon ?? "💰"}</Text>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.categoryName} numberOfLines={1}>
            {t.category_name ?? "Sin categoría"}
          </Text>
          <View style={styles.metaRow}>
            {t.note ? (
              <Text style={styles.noteText} numberOfLines={1}>{t.note} · </Text>
            ) : null}
            <Text style={styles.dateText}>{fmtDate(t.date)}</Text>
          </View>
        </View>

        {/* Amount + actions */}
        <View style={styles.rightSection}>
          <Text style={[styles.amount, { color: isIncome ? "#22C55E" : "#355872" }]}>
            {isIncome ? "+" : "-"}{fmt(t.amount)}
          </Text>
          <View style={styles.actionsRow}>
            {onEdit && (
              <TouchableOpacity
                onPress={() => onEdit(t.id)}
                style={styles.actionBtn}
                hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
              >
                <Feather name="edit-2" size={13} color="#7AAACE" />
              </TouchableOpacity>
            )}
            {onDelete && (
              <TouchableOpacity
                onPress={() => onDelete(t.id)}
                style={[styles.actionBtn, { marginLeft: 8 }]}
                hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
              >
                <Feather name="trash-2" size={13} color="#CBD5E1" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    shadowColor: "#355872",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryEmoji: { fontSize: 21 },
  info: { flex: 1, marginLeft: 12 },
  categoryName: {
    fontWeight: "700",
    color: "#355872",
    fontSize: 14,
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 3,
  },
  noteText: {
    fontSize: 11,
    color: "#7AAACE",
    maxWidth: 110,
  },
  dateText: {
    fontSize: 11,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  rightSection: {
    alignItems: "flex-end",
  },
  amount: {
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: -0.4,
  },
  actionsRow: {
    flexDirection: "row",
    marginTop: 5,
    alignItems: "center",
  },
  actionBtn: {
    padding: 2,
  },
});
