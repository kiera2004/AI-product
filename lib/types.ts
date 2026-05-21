export interface FallacyItem {
  quote: string;
  fallacy_type: string;
  explanation: string;
  severity: string;
}

export interface FallacyResult {
  detected?: FallacyItem[];
  summary?: string;
  error?: string;
}

export interface FactClaim {
  statement: string;
  verdict: string;
  correct_info?: string;
  confidence: string;
}

export interface FactCheckResult {
  claims?: FactClaim[];
  error?: string;
}

export interface SideAnalysis {
  fallacy?: FallacyResult;
  fact_check?: FactCheckResult;
}

export interface SideScores {
  logic: number;
  accuracy: number;
  relevance: number;
  civility: number;
  total?: number;
}

export interface DebateScores {
  logic: number;
  accuracy: number;
  relevance: number;
  civility: number;
}

export interface DebateReportResult {
  scores?: DebateScores;
  pros_strongest?: string;
  cons_strongest?: string;
  pros_weakest?: string;
  cons_weakest?: string;
  unresolved_points?: string[];
  suggestion_pro?: string;
  suggestion_con?: string;
  winner?: string;
  error?: string;
}

export interface CompetitiveReportResult {
  topic?: string;
  pro_analysis?: SideAnalysis;
  con_analysis?: SideAnalysis;
  scores?: {
    pro: SideScores;
    con: SideScores;
  };
  pros_strongest?: string;
  cons_strongest?: string;
  pros_weakest?: string;
  cons_weakest?: string;
  unresolved_points?: string[];
  suggestion_pro?: string;
  suggestion_con?: string;
  winner?: string;
  summary?: string;
  error?: string;
}

export interface PracticeAnalyzeResult {
  fallacy?: FallacyResult;
  fact_check?: FactCheckResult;
  feedback?: string;
  error?: string;
}
