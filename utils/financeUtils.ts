import { Expense, Frequency, Period } from "../types";

export const getCurrentQuincena = (): Period => {
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth();
  const year = now.getFullYear();

  let startDate: Date;
  let endDate: Date;
  let label: string;

  const monthNames = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  if (day <= 15) {
    startDate = new Date(year, month, 1);
    endDate = new Date(year, month, 15);
    label = `1ª Quincena de ${monthNames[month]}`;
  } else {
    startDate = new Date(year, month, 16);
    // Get last day of month
    endDate = new Date(year, month + 1, 0);
    label = `2ª Quincena de ${monthNames[month]}`;
  }
  
  // Set times to boundary
  startDate.setHours(0, 0, 0, 0);
  endDate.setHours(23, 59, 59, 999);

  return { startDate, endDate, label };
};

export const isDateInPeriod = (dateStr: string, period: Period): boolean => {
  const d = new Date(dateStr);
  // Normalize time for fair comparison if string comes without time
  d.setHours(12, 0, 0, 0); 
  return d >= period.startDate && d <= period.endDate;
};

export const getDaysUntilDue = (dateStr: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr);
  // Fix potential timezone issues by creating date from parts if needed, 
  // but standard ISO usually handles okay. Setting hours to 0 to compare dates only.
  // Ideally parse yyyy-mm-dd explicitly to avoid timezone offset shifts on 'new Date(string)'
  const [y, m, d] = dateStr.split('-').map(Number);
  due.setFullYear(y, m - 1, d);
  due.setHours(0, 0, 0, 0);

  const diffTime = due.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const calculateProratedAmount = (expense: Expense): number => {
  if (!expense.isRecurring) return expense.amount;

  switch (expense.frequency) {
    case Frequency.Quincenal:
      return expense.amount;
    case Frequency.Mensual:
      return expense.amount / 2;
    case Frequency.Bimestral:
      return expense.amount / 4; // 2 months = 4 quincenas
    case Frequency.Anual:
      return expense.amount / 24; // 12 months * 2 = 24 quincenas
    default:
      return expense.amount;
  }
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
};