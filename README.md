# Levi UI — security-firewall dashboard (Next.js)

The web console for **Levi**, a security firewall for autonomous on-chain agents on Sui. It
**monitors** the firewall (stats, action feed, agent reputation, reasoning) and, with a connected
Sui wallet, **operates** it (register/activate/deactivate agents, manage allow-lists, resolve
escalations) plus a live **Playground** to submit a protected action and watch the verdict.

Sibling of `../levi-relayer` (the off-chain relayer / API) and `../sui-contract` (the Move contract).

## Stack

- **Next.js (App Router)** + TypeScript · **Tailwind v4 + shadcn/ui**
- **@mysten/dapp-kit** + `@mysten/sui` + `@tanstack/react-query` (wallet connect + signing + data)
- **Server proxy** — the browser only calls `/api/relayer/*`; a route handler injects the relayer's
  `x-api-key` server-side, so the key never reaches the client and CORS is moot.

## How writes work (build → sign → execute)

Every on-chain write reuses the relayer's sponsored-transaction flow:
1. a `build-*` endpoint returns unsigned tx bytes (`sender = your wallet`, `gas = relayer`);
2. your wallet signs those exact bytes (`lib/hooks/use-sponsored-flow.ts`);
3. the matching `submit` / `resolve` / `execute` endpoint co-signs gas and broadcasts.

You pay no gas. The relayer only co-signs the exact instructions it built; the contract enforces
ownership (`sender == owner`). The Playground additionally encrypts intent client-side
(`lib/crypto.ts` — x25519 + ChaCha20-Poly1305, mirroring `sui-contract/sdk`).

## Setup

```bash
cd levi-ui
npm install
cp .env.local.example .env.local      # set RELAYER_BASE_URL, RELAYER_API_KEY, NEXT_PUBLIC_SUI_NETWORK
npm run dev                            # http://localhost:3000
```

The relayer (`../levi-relayer`) must be running (`npm run start`) with a matching `RELAYER_API_KEY`.

## Structure

```
app/(dashboard)/      Overview · agents · actions · register · playground (shared shell)
app/api/relayer/      server proxy → relayer (injects x-api-key)
components/           ui (shadcn) · layout · dashboard · agents · actions · playground · common
lib/                  api (client/endpoints/query-keys) · hooks · crypto · sui · format · utils
types/                API response/request types
config/               site + nav
```

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | production build (typecheck included) |
| `npm run lint` | ESLint |
| `npm start` | serve the production build |
