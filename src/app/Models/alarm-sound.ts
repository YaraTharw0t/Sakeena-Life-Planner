export type ToneId = 'classic' | 'digital' | 'bell' | 'siren' | 'gentle' | 'custom';

export interface ToneOption {
    id: Exclude<ToneId, 'custom'>;
    label: string;
}