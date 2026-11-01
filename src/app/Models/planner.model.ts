export type HabitCategory = 'spiritual' | 'study' | 'gym' | 'home'


export interface HabitItem {
    id: string;
    title: string;
    category: HabitCategory;
    completed: boolean;
}

export interface PrayerStation {
    id: string;
    name: string;
    timeNotes: string;
    habits: HabitItem[];



}