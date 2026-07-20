import { Pejabat, Document, Agenda } from './types';

// Initial Pejabat empty array (loaded exclusively from XAMPP MySQL Database)
export const initialPejabat: Pejabat[] = [];

// Initial Documents empty array (loaded exclusively from XAMPP MySQL Database)
export const initialDocuments: Document[] = [];

// Helper to generate dynamic time string
export function getRelativeTime(offsetMinutes: number): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() + offsetMinutes);
  const hrs = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${hrs}:${mins}`;
}

// Initial Agendas empty array (loaded exclusively from XAMPP MySQL Database)
export const getInitialAgendas = (): Agenda[] => {
  return [];
};
