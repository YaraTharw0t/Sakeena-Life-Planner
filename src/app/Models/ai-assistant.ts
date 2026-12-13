export type PrayerSlot = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'general';
export type PriorityLevel = 'high' | 'medium' | 'low';
export type BudgetCategory = 'needs' | 'wants';
export type GoalPillarId = 'spiritual' | 'career' | 'health' | 'family';

export interface AiAlarm {
    type: 'reminder' | 'persistent_alarm';
    time: string; // HH:mm بنظام 24 ساعة
}

export interface DailyTaskAction {
    title: string;
    date: string; // YYYY-MM-DD
    prayerSlot: PrayerSlot;
    priority: PriorityLevel;
    alarm?: AiAlarm | null;
    repeat?: { days: string[]; until: string } | null; // days: sun..sat
}

export interface MonthlyEventAction {
    title: string;
    date: string; // YYYY-MM-DD
    note?: string;
    alarm?: AiAlarm | null;
}

export interface ExpenseAction {
    title: string;
    amount: number;
    category: BudgetCategory;
    date: string; // YYYY-MM-DD
}

export interface BudgetUpdateAction {
    totalIncome?: number;
    allocatedSavings?: number;
    monthKey?: string; // YYYY-MM
}

export interface YearlyGoalAction {
    categoryId: GoalPillarId;
    text: string;
}

export interface HabitAction {
    actionType: 'add_habit' | 'check_today' | 'set_weight_start' | 'set_weight_end';
    habitName?: string;
    weightValue?: number;
}

export interface TimerAction {
    command: 'start' | 'pause' | 'reset';
    minutes?: number;
}

export interface AiParsedResponse {
    transcribedText?: string;
    replyMessage: string;
    dailyTasks: DailyTaskAction[];
    monthlyEvents: MonthlyEventAction[];
    expenses: ExpenseAction[];
    budgetUpdates?: BudgetUpdateAction;
    yearlyGoals: YearlyGoalAction[];
    habitActions: HabitAction[];
    timerAction?: TimerAction;
    listenAction?: 'quran' | 'music' | 'stop';
    completeTasks?: { query: string; date: string | null; completed?: boolean }[];
}