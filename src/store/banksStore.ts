import { create } from 'zustand';

export type LinkedAccount = {
  id: string;
  institution: string;
  mask: string;
  subtype: string;
  balance: number;
};

type BanksState = {
  accounts: LinkedAccount[];
  addAccount: (a: LinkedAccount) => void;
  remove: (id: string) => void;
};

export const useBanksStore = create<BanksState>((set) => ({
  accounts: [],
  addAccount: (a) => set((s) => ({ accounts: [a, ...s.accounts.filter((x) => x.id !== a.id)] })),
  remove: (id) => set((s) => ({ accounts: s.accounts.filter((a) => a.id !== id) })),
}));
