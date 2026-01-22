
export enum AppView {
  CHAT = 'CHAT',
  QUIZ = 'QUIZ',
  HUB = 'HUB',
  ENGLISH_TEACHER = 'ENGLISH_TEACHER',
  BUDDY = 'BUDDY'
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface StudyHubContent {
  summary: string;
  importantPoints: string[];
  importantQuestions: string[];
}

export type Language = 
  | 'English' 
  | 'Hindi' 
  | 'Hinglish' 
  | 'Urdu' 
  | 'Telugu' 
  | 'Gujarati' 
  | 'Marathi' 
  | 'Sanskrit' 
  | 'Chinese' 
  | 'Bengali' 
  | 'Punjabi' 
  | 'Bhojpuri';

export const SUPPORTED_LANGUAGES: Language[] = [
  'English', 'Hindi', 'Hinglish', 'Urdu', 'Telugu', 'Gujarati', 
  'Marathi', 'Sanskrit', 'Chinese', 'Bengali', 'Punjabi', 'Bhojpuri'
];
