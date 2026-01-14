export enum Frequency {
  OneTime = 'Único',
  Quincenal = 'Quincenal',
  Mensual = 'Mensual',
  Bimestral = 'Bimestral',
  Anual = 'Anual'
}

export enum Category {
  Housing = 'Vivienda',
  Food = 'Alimentos',
  Transport = 'Transporte',
  Utilities = 'Servicios',
  Entertainment = 'Entretenimiento',
  Health = 'Salud',
  Shopping = 'Compras',
  Savings = 'Ahorro',
  Other = 'Otros'
}

export interface Expense {
  id?: string;
  description: string;
  amount: number;
  frequency: Frequency;
  date: string; // ISO string YYYY-MM-DD
  paymentDate?: string; // ISO string YYYY-MM-DD
  category: Category;
  isRecurring: boolean;
}

export interface BudgetState {
  income: number; // Income per quincena
  expenses: Expense[];
}

export interface Period {
  startDate: Date;
  endDate: Date;
  label: string;
}

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.Housing]: '#0ea5e9', // Sky 500
  [Category.Food]: '#22c55e', // Green 500
  [Category.Transport]: '#f59e0b', // Amber 500
  [Category.Utilities]: '#6366f1', // Indigo 500
  [Category.Entertainment]: '#ec4899', // Pink 500
  [Category.Health]: '#ef4444', // Red 500
  [Category.Shopping]: '#a855f7', // Purple 500
  [Category.Savings]: '#14b8a6', // Teal 500
  [Category.Other]: '#64748b', // Slate 500
};