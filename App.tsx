import React, { useState, useEffect } from 'react';
import { BudgetState, Expense } from './types';
import { Dashboard } from './components/Dashboard';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { FinancialAdvisor } from './components/FinancialAdvisor';
import { Plus, Settings } from 'lucide-react';
import { formatCurrency } from './utils/financeUtils';
import { supabase } from './services/supabase';
import { Login } from './components/Login';
import { User } from '@supabase/supabase-js';

const STORAGE_KEY = 'qcontrol_data';

const initialState: BudgetState = {
  income: 15000, // Default value, user can change
  expenses: []
};

export default function App() {
  const [state, setState] = useState<BudgetState>(initialState);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isEditingIncome, setIsEditingIncome] = useState(false);
  const [tempIncome, setTempIncome] = useState(state.income.toString());
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session) {
        loadData();
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session) {
        loadData();
      } else {
        setState(initialState);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      // Load income
      const { data: budgetData } = await supabase
        .from('budget_settings')
        .select('income')
        .single();

      // Load expenses
      const { data: expensesData } = await supabase
        .from('expenses')
        .select('*')
        .order('date', { ascending: false });

      setState({
        income: budgetData?.income || 15000,
        expenses: (expensesData || []).map(e => ({
          id: e.id,
          description: e.description,
          amount: e.amount,
          frequency: e.frequency,
          date: e.date,
          paymentDate: e.payment_date,
          category: e.category,
          isRecurring: e.is_recurring
        }))
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }

  // Remove the old loadData useEffect

  useEffect(() => {
    setTempIncome(state.income.toString());
  }, [state.income]);

  const handleSaveExpense = async (expense: Expense) => {
    const expenseData = {
      description: expense.description,
      amount: expense.amount,
      frequency: expense.frequency,
      date: expense.date,
      payment_date: expense.paymentDate,
      category: expense.category,
      is_recurring: expense.isRecurring
    };

    try {
      let savedExpense = { ...expense };

      if (expense.id) {
        // Update existing expense
        await supabase
          .from('expenses')
          .update(expenseData)
          .eq('id', expense.id);
      } else {
        // Insert new expense
        const { data, error } = await supabase
          .from('expenses')
          .insert([expenseData])
          .select()
          .single();

        if (error) throw error;

        if (data) {
          savedExpense = {
            ...expense,
            id: data.id
          };
        }
      }

      setState(prev => {
        const exists = prev.expenses.some(e => e.id === savedExpense.id);
        if (exists) {
          return {
            ...prev,
            expenses: prev.expenses.map(e => e.id === savedExpense.id ? savedExpense : e)
          };
        }
        return {
          ...prev,
          expenses: [savedExpense, ...prev.expenses]
        };
      });
    } catch (error) {
      console.error('Error saving expense:', error);
    }
  };

  const deleteExpense = async (id?: string) => {
    if (!id) return;
    try {
      await supabase.from('expenses').delete().eq('id', id);
      setState(prev => ({
        ...prev,
        expenses: prev.expenses.filter(e => e.id !== id)
      }));
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const togglePaid = async (id?: string) => {
    if (!id) return;
    const expense = state.expenses.find(e => e.id === id);
    if (!expense) return;

    const newPaymentDate = expense.paymentDate ? null : new Date().toISOString().split('T')[0];

    try {
      await supabase
        .from('expenses')
        .update({ payment_date: newPaymentDate })
        .eq('id', id);

      setState(prev => ({
        ...prev,
        expenses: prev.expenses.map(e => {
          if (e.id === id) {
            return {
              ...e,
              paymentDate: newPaymentDate || undefined
            };
          }
          return e;
        })
      }));
    } catch (error) {
      console.error('Error toggling paid status:', error);
    }
  };

  const openNewExpenseForm = () => {
    setEditingExpense(null);
    setIsFormOpen(true);
  };

  const openEditExpenseForm = (expense: Expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const updateIncome = async () => {
    const newIncome = parseFloat(tempIncome);
    if (!isNaN(newIncome) && newIncome > 0) {
      try {
        const { data: settings } = await supabase.from('budget_settings').select('id').limit(1);
        if (settings && settings.length > 0) {
          await supabase
            .from('budget_settings')
            .update({ income: newIncome, updated_at: new Date().toISOString() })
            .eq('id', settings[0].id);
        } else {
          await supabase.from('budget_settings').insert([{ income: newIncome }]);
        }
        setState(prev => ({ ...prev, income: newIncome }));
        setIsEditingIncome(false);
      } catch (error) {
        console.error('Error updating income:', error);
      }
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (!user && !isLoading) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                Q
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-teal-500">
                Q-Control
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-xs text-slate-500">Presupuesto Quincenal</span>
                {isEditingIncome ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={tempIncome}
                      onChange={(e) => setTempIncome(e.target.value)}
                      className="w-24 text-sm border rounded px-1 py-0.5"
                      autoFocus
                    />
                    <button onClick={updateIncome} className="text-xs text-brand-600 font-bold">OK</button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setIsEditingIncome(true)}>
                    <span className="font-bold text-slate-800">{formatCurrency(state.income)}</span>
                    <Settings className="w-3 h-3 text-slate-400 group-hover:text-brand-500" />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={openNewExpenseForm}
                  className="bg-brand-600 hover:bg-brand-700 text-white p-2 rounded-full shadow-lg shadow-brand-200 transition-all active:scale-95 md:px-4 md:py-2 md:rounded-xl md:flex md:items-center md:gap-2"
                >
                  <Plus className="w-6 h-6 md:w-5 md:h-5" />
                  <span className="hidden md:inline font-medium">Nuevo Gasto</span>
                </button>

                {user && (
                  <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                    <img
                      src={user.user_metadata.avatar_url}
                      alt={user.user_metadata.full_name}
                      className="w-8 h-8 rounded-full border border-slate-200 shadow-sm"
                    />
                    <button
                      onClick={handleLogout}
                      className="hidden md:block text-xs font-bold text-slate-500 hover:text-red-500 transition-colors"
                    >
                      Salir
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
          </div>
        ) : (
          <>
            {/* Top Section: Dashboard & AI */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <Dashboard state={state} />
              </div>
              <div className="space-y-8">
                <FinancialAdvisor state={state} />

                {/* Mobile-only visible Income setting if needed */}
                <div className="md:hidden bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                  <h3 className="text-sm font-medium text-slate-500 mb-2">Configurar Ingreso Quincenal</h3>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                      value={tempIncome}
                      onChange={(e) => setTempIncome(e.target.value)}
                    />
                    <button
                      onClick={updateIncome}
                      className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium"
                    >
                      Guardar
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section: List */}
            <ExpenseList
              expenses={state.expenses}
              onDelete={deleteExpense}
              onEdit={openEditExpenseForm}
              onTogglePaid={togglePaid}
            />
          </>
        )}
      </main>

      {/* Modals */}
      {isFormOpen && (
        <ExpenseForm
          initialData={editingExpense}
          onSubmit={handleSaveExpense}
          onClose={() => setIsFormOpen(false)}
        />
      )}
    </div>
  );
}