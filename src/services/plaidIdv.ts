// Plaid Identity Verification + Plaid Income (accreditation evidence).
// Production: backend creates an idv_session, app opens plaid-link-idv flow,
// webhook updates the user's status. POC simulates a 1.2s success path.

export type IdvResult = { outcome: 'success' | 'failed' | 'cancelled'; userId: string };
export type AccreditationResult = { eligible: boolean; reason?: string };

export async function runIdv(): Promise<IdvResult> {
  await wait(1200);
  return { outcome: 'success', userId: 'usr_mock' };
}

export async function runAccreditation(_userId: string): Promise<AccreditationResult> {
  await wait(900);
  return { eligible: true };
}

function wait(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
