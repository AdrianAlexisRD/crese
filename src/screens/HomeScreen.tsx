import React from "react";
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Feather } from "@expo/vector-icons";
import { useAppStore } from "../../store/useAppStore";
import { BalanceCard } from "../../components/BalanceCard";
import { TransactionItem } from "../../components/TransactionItem";
import { HomeStackParamList } from "../navigation/AppNavigator";

const { width } = Dimensions.get("window");

type Nav = StackNavigationProp<HomeStackParamList, "HomeMain">;

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 18) return "Buenas tardes";
  return "Buenas noches";
}

function fmt(n: number) {
  return `RD$ ${Math.round(n).toLocaleString("es-DO")}`;
}

export default function HomeScreen() {
  const nav = useNavigation<Nav>();
  const { transactions, balance, isLoading, loadAll, deleteTransaction } = useAppStore();

  useFocusEffect(
    React.useCallback(() => { loadAll(); }, [])
  );

  const expenseCount = transactions.filter((t) => t.type === "expense").length;
  const avgExpense = expenseCount > 0 ? balance.expense / expenseCount : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadAll} tintColor="#355872" />
        }
      >
        {/* Header con Estilo Moderno */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greetText}>{greeting()} 👋</Text>
            <Text style={styles.monthText}>
              {new Date().toLocaleDateString("es-DO", { month: 'long', year: 'numeric' })}
            </Text>
          </View>
          <TouchableOpacity style={styles.profileBadge}>
            <Feather name="user" size={20} color="#355872" />
          </TouchableOpacity>
        </View>

        <BalanceCard 
          balance={balance.balance} 
          income={balance.income} 
          expense={balance.expense} 
        />

        {/* Stats Row con Cards de Bordes Suaves */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <View style={[styles.iconCircle, { backgroundColor: '#f0f7ff' }]}>
              <Feather name="list" size={16} color="#7AAACE" />
            </View>
            <Text style={styles.statLabel}>Registros</Text>
            <Text style={styles.statValue}>{transactions.length}</Text>
          </View>

          <View style={styles.statBox}>
            <View style={[styles.iconCircle, { backgroundColor: '#fff1f0' }]}>
              <Feather name="trending-down" size={16} color="#E74C3C" />
            </View>
            <Text style={styles.statLabel}>Gasto Promedio</Text>
            <Text style={[styles.statValue, { color: "#355872" }]}>{fmt(avgExpense)}</Text>
          </View>
        </View>

        {/* Sección de Recientes Refinada */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Actividad Reciente</Text>
            <TouchableOpacity>
              <Text style={styles.sectionAction}>Ver todo</Text>
            </TouchableOpacity>
          </View>

          {transactions.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconContainer}>
                <Feather name="pie-chart" size={40} color="#9CD5FF" />
              </View>
              <Text style={styles.emptyTitle}>Sin movimientos</Text>
              <Text style={styles.emptyText}>Tus finanzas aparecerán aquí cuando agregues tu primer registro.</Text>
            </View>
          ) : (
            <View style={styles.transactionList}>
              {transactions.map((t) => (
                <TransactionItem key={t.id} transaction={t} onDelete={deleteTransaction} />
              ))}
            </View>
          )}
          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {/* FAB Moderno con Gradiente Simulado */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => nav.navigate("AddTransaction")}
        activeOpacity={0.8}
      >
        <Feather name="plus" size={30} color="#355872" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollContent: { paddingTop: 20 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    marginBottom: 25 
  },
  greetText: { fontSize: 24, fontWeight: "800", color: "#355872", letterSpacing: -0.5 },
  monthText: { fontSize: 14, color: "#7AAACE", fontWeight: "500", textTransform: "capitalize" },
  profileBadge: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "#F0F4F8",
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E1E8F0'
  },
  statsRow: { 
    flexDirection: "row", 
    paddingHorizontal: 24, 
    marginTop: 20,
    gap: 12
  },
  statBox: {
    flex: 1, 
    backgroundColor: "#fff", 
    borderRadius: 24, 
    padding: 18,
    borderWidth: 1,
    borderColor: '#F0F4F8',
    shadowColor: "#355872", 
    shadowOffset: { width: 0, height: 10 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 15, 
    elevation: 3,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10
  },
  statLabel: { fontSize: 12, color: "#7AAACE", fontWeight: "600" },
  statValue: { fontSize: 17, fontWeight: "bold", color: "#355872", marginTop: 4 },
  section: { marginTop: 30 },
  sectionHeader: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    paddingHorizontal: 24, 
    marginBottom: 16 
  },
  sectionTitle: { fontSize: 19, fontWeight: "800", color: "#355872", letterSpacing: -0.3 },
  sectionAction: { fontSize: 14, color: "#7AAACE", fontWeight: "600" },
  transactionList: {
    paddingHorizontal: 16
  },
  emptyCard: { 
    alignItems: "center", 
    marginHorizontal: 24, 
    paddingVertical: 40,
    backgroundColor: '#FBFDFF',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#F0F4F8',
    borderStyle: 'dashed'
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    elevation: 2
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#355872" },
  emptyText: { fontSize: 14, color: "#7AAACE", marginTop: 8, textAlign: "center", paddingHorizontal: 30, lineHeight: 20 },
  fab: {
    position: "absolute", 
    bottom: 35, 
    right: 25,
    width: 65, 
    height: 65, 
    borderRadius: 22, // Forma squircle moderna
    backgroundColor: "#9CD5FF", 
    alignItems: "center", 
    justifyContent: "center",
    shadowColor: "#9CD5FF", 
    shadowOffset: { width: 0, height: 8 }, 
    shadowOpacity: 0.5, 
    shadowRadius: 12, 
    elevation: 10,
  },
});