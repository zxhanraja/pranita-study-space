

export enum Page {
  Dashboard = 'Dashboard',
  ToDoList = 'To-Do List',
  StudyPlanner = 'Study Planner',
  SubjectNotes = 'Subject Notes',
  ResourceHub = 'Resource Hub',
  ExamTracker = 'Exam Tracker',
  PranitasTimer = "Pranita's Timer",
  DoubtSolver = 'Doubt Solver',
}

export interface Subject {
  id: string;
  name: string;
  color: string;
}

export enum TaskStatus {
  ToDo = 'To Do',
  InProgress = 'In Progress',
  Done = 'Done',
}

export interface Task {
  id: string;
  text: string;
  subjectId: string;
  status: TaskStatus;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  isCompleted: boolean;
  reminderSet?: boolean;
}

export interface Note {
  id:string;
  title: string;
  content: string;
  subjectId: string;
  createdAt?: string;
}

export interface Resource {
  id: string;
  title: string;
  subjectId: string;
  fileUrl: string;
  filePath: string; // To keep track for deletion
}

export interface Exam {
  id: string;
  subjectId: string;
  title: string;
  date: string;
}

// Types for Daily Challenge
export interface DailyChallengeQuestion {
    question: string;
    options: {
        a: string;
        b: string;
        c: string;
        d: string;
    };
    correct_option: 'a' | 'b' | 'c' | 'd';
    explanation: string;
}

// Types for Gamification
export interface GamificationStats {
    tasksCompleted: number;
    avatar_url?: string;
    name?: string;
}

export type Collection = 'subjects' | 'tasks' | 'notes' | 'resources' | 'exams';

export type Document = Subject | Task | Note | Resource | Exam;

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

// Types for Study Planner
export interface StudyTask {
  id: string;
  time: string;
  subject: string;
  topic: string;
}

export interface StudyPlan {
  weeklyFocus: string;
  schedule: {
    day: string;
    tasks: StudyTask[];
  }[];
}

// FIX: Add missing types for PYQBank, MockTests, PerformanceAnalysis, and FormulaLibrary
export type SubjectName = 'Physics' | 'Chemistry' | 'Mathematics';
export type OptionKey = 'a' | 'b' | 'c' | 'd';

// Types for PYQ Bank
export interface PYQ {
  id: string;
  year: number;
  examType: string;
  subject: SubjectName;
  chapter: string;
  questionText: string;
  options: { key: OptionKey; text: string }[];
  correctOption: OptionKey;
  solutionText: string;
}

// Types for Mock Tests and Performance Analysis
export interface MockQuestion {
  id: string;
  questionText: string;
  options: { key: OptionKey; text: string }[];
  correctOption: OptionKey;
}

export interface MockTest {
  id: string;
  title: string;
  subject: SubjectName | 'Full Syllabus';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  durationMinutes: number;
  questions: MockQuestion[];
}

export interface TestResult {
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  timeTakenSeconds: number;
  answers: { [key: string]: string };
}

export interface StoredTestResult {
  testId: string;
  testTitle: string;
  testSubject: SubjectName | 'Full Syllabus';
  result: TestResult;
  completedAt: string;
}

// Types for Formula Library
export interface Formula {
  id: string;
  formula: string;
  explanation: string;
  subject: SubjectName;
}

export interface Video {
  id: string;
  url: string;
  title: string;
  channel: string;
  chapter: string;
  subject: SubjectName;
}
