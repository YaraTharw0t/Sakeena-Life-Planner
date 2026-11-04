export interface GoalItem {
    id: string;
    text: string;
    completed: boolean;
}

export interface GoalCategory {
    id: string;
    title: string;
    icon: string;
    color: string;
    placeholder: string; // نص الإرشاد الخاص بكل ركن
    goals: GoalItem[];
}