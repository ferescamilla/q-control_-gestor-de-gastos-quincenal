import React, { useState } from 'react';
import { Category, Expense, Frequency } from '../types';
import { Plus, X, Save } from 'lucide-react';

interface ExpenseFormProps {
  onSubmit: (expense: Expense) => void;
  onClose: () => void;
  initialData?: Expense | null;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ onSubmit, onClose, initialData }) => {
  const [description, setDescription] = useState(initialData?.description || '');
  const [amount, setAmount] = useState(initialData?.amount.toString() || '');
  const [frequency, setFrequency] = useState<Frequency>(initialData?.frequency || Frequency.OneTime);
  const [category, setCategory] = useState<Category>(initialData?.category || Category.Other);
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [paymentDate, setPaymentDate] = useState(initialData?.paymentDate || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    const expense: Expense = {
      id: initialData?.id || crypto.randomUUID(),
      description,
      amount: parseFloat(amount),
      frequency,
      category,
      date,
      paymentDate: paymentDate || undefined,
      isRecurring: frequency !== Frequency.OneTime
    };

    onSubmit(expense);
    onClose();
  };

  const isEditing = !!initialData;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">{isEditing ? 'Editar Gasto' : 'Agregar Nuevo Gasto'}</h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Descripción</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
              placeholder="Ej. Renta, Supermercado, Cine..."
              required
            />
          </div>

          <div>
             <label className="block text-xs font-medium text-slate-500 mb-1">Monto</label>
             <div className="relative">
                 <span className="absolute left-3 top-2 text-slate-400">$</span>
                 <input
                 type="number"
                 value={amount}
                 onChange={(e) => setAmount(e.target.value)}
                 className="w-full rounded-lg border border-slate-300 pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                 placeholder="0.00"
                 step="0.01"
                 required
                 />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Fecha Gasto</label>
                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
            </div>
            <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Fecha de Pago <span className="text-slate-400 font-normal">(Opcional)</span></label>
                <input
                    type="date"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Frecuencia</label>
                <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as Frequency)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-white transition-all"
                >
                {Object.values(Frequency).map((freq) => (
                    <option key={freq} value={freq}>{freq}</option>
                ))}
                </select>
            </div>

            <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Categoría</label>
                <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-white transition-all"
                >
                {Object.values(Category).map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                ))}
                </select>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
             <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-200 transition-all flex justify-center items-center gap-2"
            >
              {isEditing ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {isEditing ? 'Guardar Cambios' : 'Guardar Gasto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};