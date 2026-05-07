// Plaid Link wiring. Production:
//   1. App calls our backend `/plaid/link/token/create` -> returns link_token
//   2. App opens react-native-plaid-link-sdk with that token
//   3. On success Link returns public_token + metadata
//   4. App posts public_token to `/plaid/item/public_token/exchange`
//   5. Backend stores the access_token, NEVER returned to the device
//
// The POC short-circuits steps 1 and 4 with deterministic mocks so the UI
// can be exercised without backend infrastructure.

import type { LinkedAccount } from '@/store/banksStore';

const BACKEND = process.env.EXPO_PUBLIC_API ?? '';

export async function fetchLinkToken(): Promise<string> {
  if (!BACKEND) return 'link-sandbox-mock-token';
  const res = await fetch(`${BACKEND}/plaid/link/token/create`, { method: 'POST' });
  const json = await res.json();
  return json.link_token as string;
}

export async function openPlaidLink(linkToken: string): Promise<{ outcome: 'success' | 'cancel'; account?: LinkedAccount }> {
  try {
    // Dynamic import keeps the SDK out of Expo Go's bundle.
    const { create, open } = await import('react-native-plaid-link-sdk').catch(() => ({ create: null, open: null }) as any);
    if (!create || !open) return mockSuccess();

    create({ token: linkToken });
    return await new Promise((resolve) => {
      open({
        onSuccess: (success: { publicToken: string; metadata: { institution: { name: string }; accounts: Array<{ id: string; mask: string; subtype: string }> } }) => {
          // POST publicToken to backend for exchange. Mocked here.
          const meta = success.metadata.accounts[0];
          resolve({
            outcome: 'success',
            account: {
              id: meta.id,
              institution: success.metadata.institution.name,
              mask: meta.mask,
              subtype: meta.subtype,
              balance: 12500,
            },
          });
        },
        onExit: () => resolve({ outcome: 'cancel' }),
      });
    });
  } catch {
    return mockSuccess();
  }
}

function mockSuccess(): { outcome: 'success'; account: LinkedAccount } {
  return {
    outcome: 'success',
    account: {
      id: `acc_${Date.now()}`,
      institution: 'Chase',
      mask: '4321',
      subtype: 'checking',
      balance: 12500,
    },
  };
}
