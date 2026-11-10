export interface GoalItem {
    id: string;
    title: string;
    completed: boolean;
}

export interface HabitItem {
    id: string;
    name: string;
    daysCompleted: boolean[]; // طولها 30 أو 31 حسب الشهر
}

export interface MonthlyPillarGoals {
    religious: GoalItem[];
    healthFitness: GoalItem[];
    learningCareer: GoalItem[];
    personalMindset: GoalItem[];
}

export interface MonthlyReviewQuestions {
    gainedSkills: string;
    achievements: string;
    uncompleted: string;
    obstacles: string;
    feelingsAndReflection: string;
}

export interface MonthlyGoalData {
    monthKey: string;          // مثل "2026-11"
    weightStart?: number;
    weightEnd?: number;
    pillars: MonthlyPillarGoals;
    habits: HabitItem[];       // العادات اليومية
    review: MonthlyReviewQuestions;
}