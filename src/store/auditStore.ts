import { create } from 'zustand';

export type StoredEvent = {
  id: string;
  at: number;
  kind: string;
  payload: Record<string, unknown>;
};

type AuditState = {
  events: StoredEvent[];
  append: (e: StoredEvent) => void;
};

export const useAuditStore = create<AuditState>((set) => ({
  events: [],
  append: (e) => set((s) => ({ events: [e, ...s.events] })),
}));
