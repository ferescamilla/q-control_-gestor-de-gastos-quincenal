import { GoogleGenAI } from "@google/genai";
import { Expense, Frequency } from "../types";

const getClient = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("VITE_GEMINI_API_KEY not found in environment variables");
    return null;
  }
  return new GoogleGenAI(apiKey);
};

export const analyzeFinances = async (
  income: number,
  expenses: Expense[],
  proratedTotal: number,
  currentPeriodLabel: string
): Promise<string> => {
  const ai = getClient();
  if (!ai) return "Por favor configura tu API Key para recibir consejos.";

  // Prepare data summary for the AI
  const recurring = expenses.filter(e => e.isRecurring);
  const variable = expenses.filter(e => !e.isRecurring);

  const summary = `
    Ingreso Quincenal: $${income}
    Gastos Fijos (Prorrateados a la quincena actual): $${recurring.reduce((acc, curr) => {
    let impact = curr.amount;
    if (curr.frequency === Frequency.Mensual) impact /= 2;
    if (curr.frequency === Frequency.Bimestral) impact /= 4;
    if (curr.frequency === Frequency.Anual) impact /= 24;
    return acc + impact;
  }, 0).toFixed(2)}
    Gastos Variables (En esta quincena): $${variable.reduce((acc, curr) => acc + curr.amount, 0)}
    Total Gastado/Comprometido: $${proratedTotal}
    Periodo Actual: ${currentPeriodLabel}
    
    Lista de Gastos Recurrentes Importantes:
    ${recurring.map(e => `- ${e.description}: $${e.amount} (${e.frequency})`).join('\n')}
    
    Lista de Gastos Variables Recientes:
    ${variable.slice(0, 10).map(e => `- ${e.description}: $${e.amount}`).join('\n')}
  `;

  const prompt = `
    Actúa como un asesor financiero experto y amigable. Analiza mi presupuesto quincenal actual.
    
    Datos:
    ${summary}
    
    Por favor provee:
    1. Un breve análisis de mi salud financiera actual (¿Estoy gastando más de lo que gano?).
    2. Tres consejos prácticos y específicos para optimizar mis gastos basados en las categorías que ves.
    3. Si detectas algún gasto fijo que parece alto para una persona promedio, señálalo.
    
    Mantén la respuesta concisa, motivadora y usa formato Markdown (negritas, listas) para facilitar la lectura. No uses encabezados H1 (#).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });
    return response.text || "No se pudo generar un consejo en este momento.";
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return "Hubo un error al conectar con el asistente financiero. Inténtalo más tarde.";
  }
};