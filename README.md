[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/pergijauheg/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/pergijauheg/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

Built for the [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01) competition on make.fun.

# BargainHound — Black Friday Deal Finder 2026

A static deal-finder site of 24 real Black Friday and Cyber Monday 2026
deals, each checked by hand on 28 November 2026 in its store or in a deals
source that names the store. Every deal shows the product, store, store link,
sale price, usual price, discount, check time, source, and an honest
"is it really a deal" verdict.

## Run it

```sh
node serve.ts          # serves app/ on http://localhost:8080
```

No build step, no network request at runtime: open `app/index.html` in any
browser, desktop or phone.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## Features

- Search across product, store and category
- Filters by category, store and minimum discount (25/40/50/60%+)
- Sort by biggest discount, most dollars saved, lowest or highest price
- A verdict band per deal (Deep cut / Strong deal / Solid saving / Modest
  saving / Small saving) with the reasoning shown on the deal page
- A detail page per deal with the source and check time
- Filter state lives in the URL hash, so a filtered view is shareable
- Phone layout under 640px

## How the deals were checked

Prices were read on 28 Nov 2026 from The Shortcut, TradingView/Benzinga,
FINCHANNEL, This Is Our Bliss, TopSave, Kohl's own product page and Target's
own gift guide. Each deal page names its source. Nothing is guessed: a deal
whose price could not be read in a source was left out.

## License

MIT — see LICENSE.
