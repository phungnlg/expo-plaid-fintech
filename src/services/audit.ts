// Append-only audit log on the device, mirrored to the backend on flush.
// Fintech compliance demands every state change be reconstructable.

import { useAuditStore } from '@/store/auditStore';

export type AuditEvent = {
  kind: string;
  payload: Record<string, unknown>;
};

export function logEvent(evt: AuditEvent): void {
  useAuditStore.getState().append({
    id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    at: Date.now(),
    ...evt,
  });
}
