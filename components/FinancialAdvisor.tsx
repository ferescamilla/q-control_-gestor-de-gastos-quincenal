import React, { useState } from 'react';
import { analyzeFinances } from '../services/geminiService';
import { BudgetState } from '../types';
import { calculateProratedAmount, getCurrentQuincena } from '../utils/financeUtils';
import { Bot, Sparkles, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface FinancialAdvisorProps {
  state: BudgetState;
}

export const FinancialAdvisor: React.FC<FinancialAdvisorProps> = ({ state }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGetAdvice = async () => {
    setLoading(true);
    const currentPeriod = getCurrentQuincena();
    
    // Calculate current totals for context
    const proratedTotal = state.expenses.reduce((acc, exp) => {
        // Only include prorated recurring or active one-time
        if (exp.isRecurring) return acc + calculateProratedAmount(exp);
        // Simple logic: include variable expense if recent (last 15 days) for context, 
        // though the service function will re-process this for display.
        // We pass raw data mostly.
        return acc + (exp.frequency === 'Único' ? exp.amount : 0); 
    }, 0);

    const result = await analyzeFinances(
      state.income,
      state.expenses,
      proratedTotal,
      currentPeriod.label
    );
    setAdvice(result);
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl shadow-lg p-6 text-white overflow-hidden relative">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
      <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-32 h-32 bg-indigo-500/30 rounded-full blur-3xl"></div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md">
                <Bot className="w-6 h-6 text-indigo-100" />
            </div>
            <h2 className="text-xl font-bold">Asistente Inteligente Gemini</h2>
        </div>

        {!advice ? (
          <div className="space-y-4">
            <p className="text-indigo-100 text-sm leading-relaxed">
              ¿No estás seguro de cómo optimizar tus finanzas esta quincena?
              Deja que nuestra IA analice tus patrones de gasto y te dé consejos personalizados.
            </p>
            <button
              onClick={handleGetAdvice}
              disabled={loading}
              className="w-full py-3 px-4 bg-white text-indigo-700 font-semibold rounded-xl hover:bg-indigo-50 transition-colors shadow-lg shadow-indigo-900/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analizando...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Analizar mis Finanzas
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="animate-fade-in space-y-4">
             <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 max-h-96 overflow-y-auto custom-scrollbar text-sm leading-relaxed">
                <ReactMarkdown 
                    components={{
                        strong: ({node, ...props}) => <span className="font-bold text-yellow-300" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc pl-4 space-y-2 mt-2" {...props} />,
                        li: ({node, ...props}) => <li className="text-indigo-50" {...props} />,
                        p: ({node, ...props}) => <p className="mb-3 last:mb-0" {...props} />
                    }}
                >
                    {advice}
                </ReactMarkdown>
             </div>
             <button
              onClick={() => setAdvice(null)}
              className="text-xs text-indigo-200 hover:text-white underline decoration-indigo-400/50 underline-offset-2 transition-colors"
            >
              Cerrar análisis
            </button>
          </div>
        )}
      </div>
    </div>
  );
};