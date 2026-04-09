import { create } from "zustand";
import { Transaction, Category, SavingsPlan } from "../types";
import * as DB from "../db/database";

interface AppState {
  transactions: Transaction[];
  categories: Category[];
  savingsPlans: SavingsPlan[];
  balance: { income: number; expense: number; balance: number };
  isLoading: boolean;
  loadAll: () => Promise<void>;
  loadCategories: () => Promise<void>;
  addTransaction: (
    data: Omit<Transaction, "id" | "created_at" | "category_name" | "category_icon" | "category_color">
  ) => Promise<void>;
  updateTransaction: (
    id: number,
    data: Omit<Transaction, "id" | "created_at" | "category_name" | "category_icon" | "category_color">
  ) => Promise<void>;
  deleteTransaction: (id: number) => Promise<void>;
  addCategory: (data: Omit<Category, "id">) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
  addSavingsPlan: (data: Omit<SavingsPlan, "id">) => Promise<void>;
  deleteSavingsPlan: (id: number) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  transactions: [],
  categories: [],
  savingsPlans: [],
  balance: { income: 0, expense: 0, balance: 0 },
  isLoading: false,

  loadAll: async () => {
    set({ isLoading: true });
    const [transactions, categories, savingsPlans, balance] = await Promise.all([
      DB.getRecentTransactions(30),
      DB.getCategories(),
      DB.getSavingsPlans(),
      DB.getBalance(),
    ]);
    set({ transactions, categories, savingsPlans, balance, isLoading: false });
  },

  loadCategories: async () => {
    const categories = await DB.getCategories();
    set({ categories });
  },

  addTransaction: async (data) => {
    await DB.addTransaction(data);
    await get().loadAll();
  },

  updateTransaction: async (id, data) => {
    await DB.updateTransaction(id, data);
    await get().loadAll();
  },

  deleteTransaction: async (id) => {
    await DB.deleteTransaction(id);
    await get().loadAll();
  },

  addCategory: async (data) => {
    await DB.addCategory(data);
    await get().loadCategories();
  },

  deleteCategory: async (id) => {
    await DB.deleteCategory(id);
    await get().loadCategories();
  },

  addSavingsPlan: async (data) => {
    await DB.addSavingsPlan(data);
    const savingsPlans = await DB.getSavingsPlans();
    set({ savingsPlans });
  },

  deleteSavingsPlan: async (id) => {
    await DB.deleteSavingsPlan(id);
    const savingsPlans = await DB.getSavingsPlans();
    set({ savingsPlans });
  },
}));
