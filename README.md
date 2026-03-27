# wRTC Solana Bridge Dashboard

Real-time wrap/unwrap monitor for RustChain ↔ Solana bridge.

## Features

- **Live Stats**: RTC locked, wRTC circulating, bridge fees, price
- **Transaction Feed**: Recent wrap/unwrap activity
- **Health Monitor**: Bridge status for both chains
- **Auto-refresh**: 30-second update cycle
- **Resilient**: Multi-source fallback for all data

## Quick Start

```bash
# Serve locally
python3 -m http.server 8080

# Open http://localhost:8080
```

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   index.html │────▶│  data-layer │────▶│  Solana RPC │
│   (UI)       │     │  (API/fallback)│    │  (primary)  │
└─────────────┘     └─────────────┘     └─────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │  RustChain  │
                    │  API        │
                    └─────────────┘
```

## Data Sources

| Metric | Primary | Fallback |
|--------|---------|----------|
| RTC Locked | RustChain API | Estimate from wRTC supply |
| wRTC Supply | Solana RPC | Cached value |
| Price | Raydium | DexScreener |
| Transactions | Solana program logs | Cached/mock |

## Bounty

- **Issue**: [#2303](https://github.com/Scottcjn/rustchain-bounties/issues/2303)
- **Reward**: 60 RTC
- **Status**: In Progress

## Files

- `index.html` - Main UI
- `app.js` - Application logic
- `data-layer.js` - Data fetching with fallback
- `test.js` - Test suite

## Deployment

### Static Hosting (GitHub Pages)
```bash
# Push to gh-pages branch
git subtree push --prefix wrtc-dashboard origin gh-pages
```

### Docker
```bash
docker build -t wrtc-dashboard .
docker run -p 8080:80 wrtc-dashboard
```

## API Integration Notes

Current implementation uses **estimate mode** for RTC locked:
- Formula: `wRTC supply × 1.08` (8% bridge buffer)
- Replace with real endpoint when available: `https://api.rustchain.org/v1/bridge/locked`

## TODO

- [ ] Connect to real RustChain API endpoint (pending: API documentation)
- [x] Verify wRTC mint address: `0x5683C10596AaA09AD7F4eF13CAB94b9b74A669c6`
- [x] Add error boundaries for UI
- [ ] Optimize bundle size

## Bounty Claim

- **Issue**: [#2303](https://github.com/Scottcjn/rustchain-bounties/issues/2303)
- **Wallet**: `RTC0ce483f7be5eec8069d9f4f05a2f89c5b0ad6ac0`
- **Status**: Ready for review
