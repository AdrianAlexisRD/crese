import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Transaction } from "../types";

interface Props {
  transaction: Transaction;
  onDelete?: (id: number) => void;
}

function fmt(n: number) {
  return `RD$ ${n.toLocaleString("es-DO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("es-DO", {
    day: "numeric",
    month: "short",
  });
}

export function TransactionItem({ transaction: t, onDelete }: Props) {
  const isIncome = t.type === "income";
  const accentColor = t.category_color || "#355872";
  const iconBg = `${accentColor}18`;

  return (
    <View style={styles.cardContainer}>
      <View style={styles.row}>
        {/* Franja de color izquierda — encodes la categoría de un vistazo */}
        <View style={[styles.accentStrip, { backgroundColor: accentColor }]} />

        {/* Icono */}
        <View style={[styles.iconContainer, { backgroundColor: iconBg }]}>
          <Text style={styles.categoryEmoji}>{t.category_icon ?? "💰"}</Text>
        </View>

        {/* Info central */}
        <View style={styles.info}>
          <Text style={styles.categoryName} numberOfLines={1}>
            {t.category_name ?? "Sin categoría"}
          </Text>
          <View style={styles.metaRow}>
            {t.note ? (
              <Text style={styles.noteText} numberOfLines={1}>
                {t.note}
                {"  ·  "}
              </Text>
            ) : null}
            <Text style={styles.dateText}>{fmtDate(t.date)}</Text>
          </View>
        </View>

        {/* Monto + acción */}
        <View style={styles.rightSection}>
          <View style={[styles.amountBadge, { backgroundColor: isIncome ? "#F0FDF4" : "#FFF8F8" }]}>
            <Text
              style={[
                styles.amount,
                { color: isIncome ? "#16A34A" : "#DC2626" },
              ]}
            >
              {isIncome ? "+" : "-"}
              {fmt(t.amount)}
            </Text>
          </View>

          {onDelete && (
            <TouchableOpacity
              onPress={() => onDelete(t.id)}
              style={styles.deleteWrapper}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="trash-2" size={13} color="#CBD5E1" />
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
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 14,
    paddingRight: 14,
    paddingLeft: 18,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    overflow: "hidden",
    shadowColor: "#2C4A62",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  // Franja izquierda — firma visual de la categoría
  accentStrip: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryEmoji: {
    fontSize: 20,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  categoryName: {
    fontWeight: "700",
    color: "#1E3A4F",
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
    color: "#94A3B8",
    maxWidth: 110,
  },
  dateText: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "500",
  },
  rightSection: {
    alignItems: "flex-end",
    gap: 6,
  },
  // Badge de monto con color de fondo suave
  amountBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  amount: {
    fontWeight: "800",
    fontSize: 13,
    letterSpacing: -0.3,
  },
  deleteWrapper: {
    padding: 2,
  },
});
