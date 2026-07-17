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
  category: string;
}

export interface FinancialSummary {
  totalStartup: number;
  totalMonthly: number;
  totalAnnual: number;
  firstYearProjection: number;
}

export interface UserProfile {
  id: string;
  email: string;
  created_at: string;
  mfa_enabled: boolean;
}