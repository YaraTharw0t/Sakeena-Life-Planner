// vision-board.model.ts
export interface VisionItem {
    id: number;
    imageUrl: string;
    category: string;
    note?: string;
}