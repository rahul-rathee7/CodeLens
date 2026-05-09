export interface User {
  id: string;
  name: string;
  email: string;
}

export interface ReviewFeedback {
  bugs: string[];
  security: string[];
  performance: string[];
  bestPractices: string[];
  summary: string;
  score: number;
}

export interface Review {
  _id: string;
  userId: string;
  code?: string;
  language: string;
  feedback: ReviewFeedback;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export type Language =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'go'
  | 'rust'
  | 'cpp'
  | 'csharp'
  | 'php'
  | 'ruby';

export const LANGUAGE_LABELS: Record<Language, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  java: 'Java',
  go: 'Go',
  rust: 'Rust',
  cpp: 'C++',
  csharp: 'C#',
  php: 'PHP',
  ruby: 'Ruby',
};
