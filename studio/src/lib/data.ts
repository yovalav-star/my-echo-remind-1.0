import { Task, HistoryLog, TaskViewModel, CompletionStats, ChartDataPoint, SubTask, Badge } from './definitions';
import { isToday, isThisWeek, startOfToday, subDays, eachDayOfInterval, format, isSameDay, differenceInCalendarDays, parseISO } from 'date-fns';
import { Flame, Star, Shield, Trophy } from 'lucide-react';

// In-memory store to simulate a database
let tasks: Task[] = [
  {
    id: '1',
    name: 'Do Daily Exercise',
    description: '10 minutes of daily exercise.',
    time: '09:00',
    repetition: 'daily',
    priority: 'medium',
    difficulty: 'easy',
    subtasks: [
      { id: 'sub1-1', text: '5 minute warm-up', completed: true },
      { id: 'sub1-2', text: 'Main workout', completed: false },
      { id: 'sub1-3', text: '5 minute cool-down', completed: false },
    ]
  },
  {
    id: '2',
    name: 'Weekly Review',
    description: 'Review the past week and plan the next.',
    time: '18:00',
    repetition: 'weekly',
    priority: 'high',
    difficulty: 'medium',
  },
  {
    id: '3',
    name: 'Call Mom',
    description: 'Check in with Mom.',
    time: '20:00',
    repetition: 'one-time',
    priority: 'low',
    difficulty: 'easy',
  },
];

let history: HistoryLog[] = [
    { id: 'h1', taskId: '1', taskName: 'Do Daily Exercise', date: new Date(Date.now() - 86400000 * 2).toISOString(), status: 'completed' },
    { id: 'h2', taskId: '1', taskName: 'Do Daily Exercise', date: new Date(Date.now() - 86400000).toISOString(), status: 'completed' },
    { id: 'h3', taskId: '2', taskName: 'Weekly Review', date: new Date(Date.now() - 86400000 * 8).toISOString(), status: 'completed' },
];

const ALL_BADGES: Omit<Badge, 'unlocked'>[] = [
    { id: 'streak-7', name: 'Weekly Warrior', description: 'Complete tasks for 7 days in a row.', icon: Star, requiredStreak: 7 },
    { id: 'streak-30', name: 'Monthly Master', description: 'Complete tasks for 30 days in a row.', icon: Trophy, requiredStreak: 30 },
    { id: 'completed-10', name: 'Task Tackler', description: 'Complete 10 tasks in total.', icon: Shield, requiredTotal: 10 },
    { id: 'completed-50', name: 'Productivity Pro', description: 'Complete 50 tasks in total.', icon: Flame, requiredTotal: 50 },
];

// Helper to check if a task is relevant for today
const isTaskForToday = (task: Task): boolean => {
  if (task.repetition === 'daily') {
    return true;
  }
  
  if (task.repetition === 'weekly') {
    // In a real app, this would check the day of the week. For this demo, we assume it's always relevant.
    const completedThisWeek = history.some(h => h.taskId === task.id && isThisWeek(new Date(h.date), { weekStartsOn: 1 }));
    return !completedThisWeek;
  }
  
  if (task.repetition === 'one-time') {
    const hasBeenCompleted = history.some(h => h.taskId === task.id);
    return !hasBeenCompleted;
  }
  return false;
};

// Helper to check if a task was completed today
const isTaskCompletedToday = (taskId: string): boolean => {
    return history.some(h => h.taskId === taskId && isToday(new Date(h.date)));
}

export async function getTasksForToday(): Promise<TaskViewModel[]> {
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate network delay
    
    const todayTasks = tasks.filter(isTaskForToday);

    // Make sure subtasks are correctly carried over
    const viewModels = todayTasks.map(task => {
        const liveTask = tasks.find(t => t.id === task.id);
        return {
            ...task,
            isCompletedToday: isTaskCompletedToday(task.id),
            subtasks: liveTask?.subtasks,
        }
    });

    return viewModels;
}

export async function getTaskById(id: string): Promise<Task | undefined> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return tasks.find(t => t.id === id);
}

export async function getHistoryLogs(): Promise<HistoryLog[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    // Return a sorted copy
    return [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function addTask(taskData: Omit<Task, 'id' | 'subtasks'> & { subtasks?: string[] }): Promise<Task> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const newSubtasks: SubTask[] = (taskData.subtasks || [])
        .filter(text => text.trim() !== '')
        .map((text, index) => ({
            id: `sub-${Date.now()}-${index}`,
            text,
            completed: false,
        }));

    const newTask: Task = {
        name: taskData.name,
        description: taskData.description,
        time: taskData.time,
        repetition: taskData.repetition,
        priority: taskData.priority,
        difficulty: taskData.difficulty,
        id: (Date.now() + Math.random()).toString(36),
        subtasks: newSubtasks.length > 0 ? newSubtasks : undefined,
    };
    tasks.push(newTask);
    return newTask;
}


export async function completeTask(taskId: string): Promise<HistoryLog> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const task = tasks.find(t => t.id === taskId);
    if (!task) {
        throw new Error('Task not found');
    }

    if (isTaskCompletedToday(taskId)) {
        // Prevent duplicate history logs for the same day
        const existingLog = history.find(h => h.taskId === taskId && isToday(new Date(h.date)));
        if (existingLog) return existingLog;
    }

    const newLog: HistoryLog = {
        id: (Date.now() + Math.random()).toString(36),
        taskId,
        taskName: task.name,
        date: new Date().toISOString(),
        status: 'completed',
    };
    history.push(newLog);
    
    return newLog;
}

export async function deleteTask(taskId: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) {
        console.warn(`Task with id ${taskId} not found for deletion.`);
        return;
    }

    // Remove task
    tasks.splice(taskIndex, 1);

    // Remove associated history logs
    history = history.filter(h => h.taskId !== taskId);
}

export async function uncompleteTask(taskId: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const todayLogIndex = history.findIndex(h => h.taskId === taskId && isToday(new Date(h.date)));

    if (todayLogIndex > -1) {
        history.splice(todayLogIndex, 1);
    }
}

export async function updateSubtask(taskId: string, subtaskId: string, completed: boolean): Promise<Task | undefined> {
    await new Promise(resolve => setTimeout(resolve, 50));
    const task = tasks.find(t => t.id === taskId);
    if (task && task.subtasks) {
        const subtask = task.subtasks.find(st => st.id === subtaskId);
        if (subtask) {
            subtask.completed = completed;
            // If it's a daily task, un-complete the history log if we uncheck a subtask
            if (task.repetition === 'daily' && !completed) {
                const todayLogIndex = history.findIndex(h => h.taskId === taskId && isToday(new Date(h.date)));
                if (todayLogIndex > -1) {
                    history.splice(todayLogIndex, 1);
                }
            }
        }
    }
    return task;
}


export async function getCompletionStats(): Promise<CompletionStats> {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate delay

    const endDate = startOfToday();
    const startDate = subDays(endDate, 29); // Last 30 days

    const dateRange = eachDayOfInterval({ start: startDate, end: endDate });

    const completionsByDate = dateRange.map(day => {
        const completions = history.filter(log => isSameDay(parseISO(log.date), day)).length;
        return {
            date: format(day, 'MMM d'),
            completed: completions,
        };
    });
    
    const totalCompletedInHistory = history.length;

    const recentHistory = history.filter(log => {
        const logDate = parseISO(log.date);
        return logDate >= startDate && logDate <= endDate;
    });

    const totalCompleted = recentHistory.length;
    
    // Calculate streak
    let currentStreak = 0;
    const completedDates = [...new Set(history.map(log => format(parseISO(log.date), 'yyyy-MM-dd')))]
        .map(dateStr => new Date(dateStr))
        .sort((a,b) => b.getTime() - a.getTime());

    if (completedDates.length > 0) {
        const today = startOfToday();
        const firstDate = completedDates[0];

        if (isSameDay(firstDate, today) || isSameDay(firstDate, subDays(today, 1))) {
            currentStreak = 1;
            for (let i = 0; i < completedDates.length - 1; i++) {
                const day1 = completedDates[i];
                const day2 = completedDates[i+1];
                if (differenceInCalendarDays(day1, day2) === 1) {
                    currentStreak++;
                } else {
                    break;
                }
            }
        }
    }

    // Calculate Badges
    const earnedBadges: Badge[] = ALL_BADGES.map(badge => {
        let unlocked = false;
        if (badge.requiredStreak) {
            unlocked = currentStreak >= badge.requiredStreak;
        } else if (badge.requiredTotal) {
            unlocked = totalCompletedInHistory >= badge.requiredTotal;
        }
        return { ...badge, unlocked };
    });

    return {
        totalCompleted: totalCompleted,
        // These are harder to calculate, so I'll return placeholders
        totalAvailable: 0, 
        completionRate: 0,
        streak: currentStreak,
        chartData: completionsByDate,
        badges: earnedBadges,
    };
}
