import { create } from 'zustand';

export type Position = {
  id: string;
  property: string;
  invested: number;
  irr: number;
  status: 'committed' | 'funded' | 'paying';
};

type PortfolioState = {
  positions: Position[];
  totalValue: number;
  hydrate: () => void;
};

const SEED: Position[] = [
  { id: 'p1', property: 'Maple Ridge SFR Fund II', invested: 25000, irr: 11.4, status: 'paying' },
  { id: 'p2', property: 'Hudson Industrial', invested: 50000, irr: 14.2, status: 'paying' },
  { id: 'p3', property: 'Coastal Multifamily 12', invested: 15000, irr: 9.8, status: 'committed' },
];

export const usePortfolioStore = create<PortfolioState>((set) => ({
  positions: [],
  totalValue: 0,
  hydrate: () => {
    const total = SEED.reduce((acc, p) => acc + p.invested, 0);
    set({ positions: SEED, totalValue: total });
  },
}));
