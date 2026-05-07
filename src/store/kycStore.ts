import { create } from 'zustand';

export type KycStatus = 'unverified' | 'in_review' | 'verified' | 'rejected';

type KycState = {
  status: KycStatus;
  setStatus: (s: KycStatus) => void;
};

export const useKycStore = create<KycState>((set) => ({
  status: 'unverified',
  setStatus: (s) => set({ status: s }),
}));
