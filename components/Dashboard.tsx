import React, { useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { Expense, BudgetState, CATEGORY_COLORS, Category, Frequency } from '../types';
import { calculateProratedAmount, getCurrentQuincena, formatCurrency, isDateInPeriod } from '../utils/financeUtils';
import { AlertCircle, TrendingDown, TrendingUp, Wallet } from 'lucide-react';

interface DashboardProps {
  state: BudgetState;
}

export const Dashboard: React.FC<DashboardProps> = ({ state }) => {
  const currentPeriod = getCurrentQuincena();

  // Logic: 
  // 1. Sum prorated recurring expenses.
  // 2. Sum variable expenses ONLY if they fall within current period.
  
  const { totalProratedFixed, totalVariable, totalSpent, remaining, categoryData } = useMemo(() => {
    let fixedSum = 0;
    let variableSum = 0;
    const catMap: Record<string, number> = {};

    state.expenses.forEach(exp => {
      const prorated = calculateProratedAmount(exp);
      const isActiveVariable = !exp.isRecurring && isDateInPeriod(exp.date, currentPeriod);
      
      // Calculate totals
      if (exp.isRecurring) {
        fixedSum += prorated;
        catMap[exp.category] = (catMap[exp.category] || 0) + prorated;
      } else if (isActiveVariable) {
        variableSum += exp.amount;
        catMap[exp.category] = (catMap[exp.category] || 0) + exp.amount;
      }
    });

    const total = fixedSum + variableSum;
    const remain = state.income - total;

    // Prepare chart data
    const chartData = Object.keys(catMap).map(key => ({
      name: key,
      value: catMap[key]
    })).filter(d => d.value > 0);

    return {
      totalProratedFixed: fixedSum,
      totalVariable: variableSum,
      totalSpent: total,
      remaining: remain,
      categoryData: chartData
    };
  }, [state.expenses, state.income, currentPeriod]);

  // Logic for Monthly History (Last 3 Months)
  const historyData = useMemo(() => {
    const today = new Date();
    const months = [];
    // Generate last 3 months (Current + 2 previous)
    for (let i = 2; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        months.push({
            date: d,
            label: d.toLocaleString('es-MX', { month: 'short' }).toUpperCase(),
            key: `${d.getFullYear()}-${d.getMonth()}`,
            fixed: 0,
            variable: 0
        });
    }

    state.expenses.forEach(exp => {
        const expDate = new Date(exp.date);
        // Normalize to first of month to compare months safely
        const expMonthStart = new Date(expDate.getFullYear(), expDate.getMonth(), 1);

        if (exp.isRecurring) {
             let monthlyVal = 0;
             // Calculate monthly impact for chart
             switch(exp.frequency) {
                 case Frequency.Quincenal: monthlyVal = exp.amount * 2; break;
                 case Frequency.Mensual: monthlyVal = exp.amount; break;
                 case Frequency.Bimestral: monthlyVal = exp.amount / 2; break;
                 case Frequency.Anual: monthlyVal = exp.amount / 12; break;
                 default: monthlyVal = exp.amount;
             }
             
             // Add to all months in the window that are AFTER or SAME as start date
             months.forEach(m => {
                 if (m.date >= expMonthStart) {
                     m.fixed += monthlyVal;
                 }
             });
        } else {
             // Variable: Add only to its specific month
             const expKey = `${expDate.getFullYear()}-${expDate.getMonth()}`;
             const month = months.find(m => m.key === expKey);
             if (month) {
                 month.variable += exp.amount;
             }
        }
    });

    return months.map(m => ({
        name: m.label,
        Fijos: parseFloat(m.fixed.toFixed(2)),
        Variables: parseFloat(m.variable.toFixed(2)),
        Total: parseFloat((m.fixed + m.variable).toFixed(2))
    }));
  }, [state.expenses]);

  const percentageUsed = Math.min((totalSpent / (state.income || 1)) * 100, 100);
  const isDanger = percentageUsed > 90;
  const isWarning = percentageUsed > 75 && percentageUsed <= 90;

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-800">{currentPeriod.label}</h2>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                remaining >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
            }`}>
                {remaining >= 0 ? 'Presupuesto Saludable' : 'Sobre Presupuesto'}
            </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard 
            icon={<Wallet className="w-5 h-5 text-emerald-600" />}
            label="Ingreso Quincenal"
            value={formatCurrency(state.income)}
            color="bg-emerald-50"
          />
          <StatCard 
            icon={<AlertCircle className="w-5 h-5 text-blue-600" />}
            label="Fijos (Prorrateados)"
            value={formatCurrency(totalProratedFixed)}
            color="bg-blue-50"
          />
          <StatCard 
            icon={<TrendingUp className="w-5 h-5 text-orange-600" />}
            label="Variables (Actuales)"
            value={formatCurrency(totalVariable)}
            color="bg-orange-50"
          />
           <StatCard 
            icon={<TrendingDown className="w-5 h-5 text-purple-600" />}
            label="Disponible"
            value={formatCurrency(remaining)}
            color={remaining < 0 ? "bg-red-50 text-red-700" : "bg-purple-50"}
            textColor={remaining < 0 ? "text-red-700" : undefined}
          />
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-sm mb-1 text-slate-500">
            <span>Uso del Presupuesto</span>
            <span>{percentageUsed.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ${
                isDanger ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${percentageUsed}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Monthly History Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
         <h3 className="text-lg font-semibold text-slate-700 mb-6">Tendencia de Gastos (Últimos 3 Meses)</h3>
         <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={historyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#64748b', fontSize: 12 }} 
                        dy={10}
                    />
                    <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        tickFormatter={(value) => `$${value}`}
                    />
                    <RechartsTooltip 
                        cursor={{ fill: '#f1f5f9' }}
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend iconType="circle" />
                    <Bar name="Gastos Fijos" dataKey="Fijos" stackId="a" fill="#3b82f6" radius={[0, 0, 4, 4]} />
                    <Bar name="Gastos Variables" dataKey="Variables" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
         </div>
      </div>

      {/* Breakdown Section (Pie + Tips) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center min-h-[300px]">
            <h3 className="text-lg font-semibold text-slate-700 mb-4 w-full text-left">Distribución por Categoría (Actual)</h3>
            {categoryData.length > 0 ? (
                <div className="w-full h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={categoryData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name as Category] || '#cbd5e1'} />
                                ))}
                            </Pie>
                            <RechartsTooltip formatter={(value: number) => formatCurrency(value)} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <p className="text-slate-400 text-sm">No hay gastos registrados en este periodo.</p>
            )}
        </div>
        
        {/* Quick Tips */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-700 mb-4">Resumen Rápido</h3>
            <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-600">
                        <span className="font-semibold block mb-1 text-slate-800">Gastos Fijos</span>
                        Tus gastos fijos consumen un <span className="font-bold">
                            {((totalProratedFixed / (state.income || 1)) * 100).toFixed(1)}%
                        </span> de tu ingreso quincenal.
                    </p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-600">
                        <span className="font-semibold block mb-1 text-slate-800">Gastos Variables</span>
                        Has gastado <span className="font-bold">{formatCurrency(totalVariable)}</span> en compras únicas esta quincena.
                    </p>
                </div>
                 <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-600">
                        <span className="font-semibold block mb-1 text-slate-800">Proyección</span>
                        Si no realizas más gastos variables, terminarás la quincena con <span className="font-bold text-emerald-600">{formatCurrency(remaining)}</span> a favor.
                    </p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color, textColor }: any) => (
  <div className={`p-4 rounded-xl ${color} flex flex-col justify-between h-24 transition-transform hover:scale-105`}>
    <div className="flex justify-between items-start">
      <span className="text-xs font-medium uppercase tracking-wider opacity-70 text-slate-600">{label}</span>
      {icon}
    </div>
    <div className={`text-xl font-bold ${textColor || 'text-slate-800'}`}>{value}</div>
  </div>
);