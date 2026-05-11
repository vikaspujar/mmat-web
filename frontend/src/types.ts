export interface QuestionOption {
  answer: string;
  score: number | string | null;
}

export interface Question {
  category: string;
  question_number: string;
  question: string;
  options: string[];
  scoring: Record<string, number | string | null>;
  default_weightage: string;
}

export interface ProjectQuestion {
  category: string;
  question_number: string;
  question: string;
}

export interface TabData {
  tab_id: string;
  tab_name: string;
  questions: Question[];
}

export interface MaturityLevel {
  min: number;
  max: number;
  level: string;
  color: string;
}

export interface QuestionsData {
  sdlc: TabData;
  infrastructure: TabData;
  tools: TabData;
  applications: TabData;
  data: TabData;
  roadmap: TabData;
  project: { tab_id: string; tab_name: string; questions: ProjectQuestion[] };
  maturity_levels: MaturityLevel[];
}

export interface AnswerEntry {
  response: string;
  comment: string;
  weightage: string;
}

// answers[tab_id][question_number] = AnswerEntry
export type Answers = Record<string, Record<string, AnswerEntry>>;

export interface TabScore {
  score: number;
  maturity_level: string;
  accuracy: number;
  answered: number;
  total: number;
}

export interface Assessment {
  id: number;
  name: string;
  client_name: string;
  project_name: string;
  created_at: string;
  updated_at: string;
  answers: Answers;
  scores: Record<string, TabScore>;
  status: string;
}

export interface AssessmentSummary {
  id: number;
  name: string;
  client_name: string;
  project_name: string;
  created_at: string;
  updated_at: string;
  status: string;
  scores: Record<string, TabScore>;
}
