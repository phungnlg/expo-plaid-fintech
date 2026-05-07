# expo-plaid-fintech

Production-shape POC for a real-estate / regulated-investment platform: Plaid Link for bank linking, Plaid IDV for KYC, Plaid Income + manual review for accreditation, Dwolla for ACH money movement, biometric confirmations, append-only audit trail.

## Stack

- React Native + Expo (Expo Router, TS strict, New Architecture)
- `react-native-plaid-link-sdk` for Plaid Link (dynamic import - falls back to mock in Expo Go)
- Plaid IDV + Plaid Income (server-driven session flow)
- Dwolla ACH with `Idempotency-Key` per attempt
- `expo-local-authentication` for transfer confirmation
- `expo-secure-store` for token cache
- Zustand stores for portfolio / banks / KYC / audit

## Token flow (production)

```
app                       backend                  plaid
 |--------- request --------->|                       |
 |                            |---- /link/token ----->|
 |                            |<---- link_token ------|
 |<------- link_token --------|
 |---- open Link SDK ---------------------------------->|
 |<---- public_token (Link callback) -------------------|
 |--- exchange public_token ->|                       |
 |                            |--- /item/public/exchange ->|
 |                            |<--- access_token (kept) ---|
 |<------ ok ----------------|                       |
```

The mobile client never sees `access_token`. All Plaid + Dwolla credentials live behind the backend.

## Why this exists

POC for senior RN fintech jobs that explicitly require Plaid / Dwolla / accreditation flows. Pairs with `expo-fintech-kyc-savings` (EU Powens / DSP2 cousin) and `expo-crypto-wallet`.
