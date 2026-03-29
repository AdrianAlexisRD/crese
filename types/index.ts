export type TransactionType = "income" | "expense";

export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
  type: TransactionType | "both";
}

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  category_id: number;
  category_name?: string;
  category_icon?: string;
  category_color?: string;
  note: string;
  date: string;
  created_at: string;
}

export interface SavingsPlan {
  id: number;
  daily_amount: number;
  duration_days: number;
  start_date: string;
  target_amount: number;
}
