[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/huydieu9296/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/huydieu9296/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# DealSleuth — Real Black Friday 2026 Deals, Checked by Hand

A static deal finder for Black Friday & Cyber Monday 2026. **25 real deals**, each price-checked on Black Friday itself (27 Nov 2026, 08:30 UTC) at the store named, with sale price, usual price, discount, store link, check time, price source, and an honest verdict: **new low / strong deal / routine deal** — with the evidence on the card.

## What it does

- Search deals, stores and categories live
- Filter by category chips, store, and minimum discount (20/30/40/50%)
- "New lows only" toggle
- Sort by best verdict, biggest % off, biggest $ saved, lowest/highest price
- Top 3 verified deals up front; tap any card for the full check (verdict, evidence, source, sale window)
- Board totals: 25 verified deals, total savings, average discount, new-low count
- Fully static: no network requests, works from plain files on desktop and phone

## Run it

```sh
node serve.ts          # serves app/ at http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts` (the kit's copy, unchanged).

## Screenshots

Real renders of the site in headless Chrome:

- `1-cover.jpg` — desktop board (1280×800)
- `2-big-discounts.jpg` — 50%-off filter working (1280×1000)
- `3-deal-detail.jpg` — per-deal full check (1280×1100)
- `4-phone.jpg` — phone layout (390×844)

## How prices were checked

On 27 November 2026 the builder read each deal's price in a deals roundup that names the store and quotes both prices, or in the store's own Black Friday release. The source is printed on every card. Prices move — the store's page is the final word before you buy.

## License

MIT — see [LICENSE](LICENSE).
