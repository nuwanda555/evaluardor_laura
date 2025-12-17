export interface CriterioEvaluacion {
  id: string;
  description: string;
}

export interface ResultadoAprendizaje {
  id: number;
  title: string;
  criterios: CriterioEvaluacion[];
}

export interface EvaluationConfig {
  teacherWordCount: 'short' | 'medium' | 'long';
  studentWordCount: 'short' | 'medium' | 'long';
}

export interface RubricRow {
  criterion: string;
  levels: [string, string, string, string]; // [Insuficiente, Suficiente, Notable, Sobresaliente]
  selectedLevel: number; // 0, 1, 2, or 3
}

export interface EvaluationResponse {
  grade: number;
  reasoning: string;
  rubric: RubricRow[];
  teacherSection: {
    highlights: string[];
    improvements: string[];
  };
  studentFeedback: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface EvaluationRecord extends EvaluationResponse {
  id: string;
  timestamp: number;
  fileName: string;
}

export interface Module {
  grupo_id: string;
  modulo_id: string;
  ciclo_id: string;
}

export interface ModuleDetails {
  ras: ResultadoAprendizaje[];
}
