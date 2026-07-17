export enum Frequency {
  STARTUP = 'Arranque',
  MONTHLY = 'Mensal',
  ANNUAL = 'Anual'
}

export interface CostItem {
  id: string;
  designation: string;
  amount: number;
  frequency: Frequency;
  category: string; // e.g., "Legal", "Infraestrutura", "Pessoal"
}

export interface FinancialSummary {
  totalStartup: number;
  totalMonthly: number;
  totalAnnual: number;
  firstYearProjection: number;
}
