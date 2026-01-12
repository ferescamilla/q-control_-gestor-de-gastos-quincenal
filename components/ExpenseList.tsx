import React from 'react';
import { Expense, CATEGORY_COLORS } from '../types';
import { calculateProratedAmount, formatCurrency, getDaysUntilDue } from '../utils/financeUtils';
import { Calendar, Repeat, Trash2, Pencil, CheckCircle2, Circle, AlertTriangle, Clock } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
  onEdit: (expense: Expense) => void;
  onTogglePaid: (id: string) => void;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDelete, onEdit, onTogglePaid }) => {
  // Sort: recurring first, then by date descending
  const sortedExpenses = [...expenses].sort((a, b) => {
    if (a.isRecurring === b.isRecurring) {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
    return a.isRecurring ? -1 : 1;
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <h3 className="text-lg font-bold text-slate-800">Historial de Gastos</h3>
      </div>
      
      {sortedExpenses.length === 0 ? (
        <div className="p-12 text-center text-slate-400">
            <p>No hay gastos registrados aún.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-50 max-h-[500px] overflow-y-auto">
          {sortedExpenses.map((expense) => {
             const prorated = calculateProratedAmount(expense);
             const isPaid = !!expense.paymentDate;
             
             // Alert Logic
             const daysUntilDue = getDaysUntilDue(expense.date);
             // Show alert if: Recurring AND Not Paid AND (Overdue OR Due within 3 days)
             const showDueAlert = !isPaid && expense.isRecurring && daysUntilDue >= 0 && daysUntilDue <= 3;
             const showOverdueAlert = !isPaid && expense.isRecurring && daysUntilDue < 0;

             return (
            <div key={expense.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm"
                    style={{ backgroundColor: CATEGORY_COLORS[expense.category] }}
                >
                    {expense.category.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className={`font-semibold text-slate-800 ${isPaid ? 'line-through decoration-slate-400 text-slate-500' : ''}`}>
                        {expense.description}
                    </p>
                    
                    {/* Status Badges */}
                    {showDueAlert && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">
                            <Clock className="w-3 h-3" />
                            {daysUntilDue === 0 ? 'Vence hoy' : `Vence en ${daysUntilDue} días`}
                        </span>
                    )}
                    {showOverdueAlert && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                            <AlertTriangle className="w-3 h-3" />
                            Vencido
                        </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-0.5 mt-0.5">
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                            {expense.isRecurring ? <Repeat className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                            {expense.frequency}
                        </span>
                        <span>•</span>
                        <span>{expense.category}</span>
                        <span>•</span>
                        <span>{new Date(expense.date).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</span>
                    </div>
                    {isPaid && (
                        <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                            <CheckCircle2 className="w-3 h-3" />
                            Pagado: {new Date(expense.paymentDate!).toLocaleDateString('es-MX')}
                        </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center">
                  <div className="text-right mr-4">
                    <p className={`font-bold ${isPaid ? 'text-slate-400' : 'text-slate-800'}`}>
                        {formatCurrency(expense.amount)}
                    </p>
                    {expense.isRecurring && (
                        <p className="text-xs text-slate-400">
                            Impacto qna: {formatCurrency(prorated)}
                        </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button 
                        onClick={() => onTogglePaid(expense.id)}
                        className={`p-2 rounded-full transition-all ${
                            isPaid 
                                ? 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100' 
                                : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                        }`}
                        title={isPaid ? "Marcar como no pagado" : "Marcar como pagado"}
                    >
                        {isPaid ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                    </button>
                    <button 
                        onClick={() => onEdit(expense)}
                        className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-full transition-all"
                        title="Editar gasto"
                    >
                        <Pencil className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={() => onDelete(expense.id)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                        title="Eliminar gasto"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
              </div>
            </div>
          )})}
        </div>
      )}
    </div>
  );
};