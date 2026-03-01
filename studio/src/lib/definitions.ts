export type SubTask = {
  id: string;
  text: string;
  completed: boolean;
};

export type Task = {
  id:string;
  name: string;
  description: string;
  time: string; // e.g., "09:00"
  repetition: 'daily' | 'weekly' | 'one-time';
  priority: 'low' | 'medium' | 'high';
  difficulty: 'easy' | 'medium' | 'hard';
  subtasks?: SubTask[];
};

export type HistoryLog = {
  id: string;
  taskId: string;
  taskName: string; // denormalized for easier display
  date: string; // ISO date string of completion
  status: 'completed' | 'missed'; // 'missed' can be used for future tracking
};

// This is a view model used for displaying tasks on the main page
export type TaskViewModel = Task & {
  isCompletedToday: boolean;
};

// New types for progress tracking
export type ChartDataPoint = {
  date: string;
  completed: number;
};

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: any; // Using `any` because LucideIcon is a React type
  unlocked: boolean;
  requiredStreak?: number;
  requiredTotal?: number;
};

export type CompletionStats = {
  totalCompleted: number;
  totalAvailable: number;
  completionRate: number;
  streak: number;
  chartData: ChartDataPoint[];
  badges: Badge[];
};
