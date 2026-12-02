# pikapedia

## Card price API

Set `POKEPRICE_API_KEY` as a Vercel environment variable. The key is used only by
`/api/card-price` and must not be added to client-side code or committed files.

Card values use the daily TCGplayer market price in USD from PokePriceTracker,
matched using the TCGplayer product ID supplied by TCGdex. At most 60 cards are
price-checked in a single browse or price-sort operation. The free API plan
allows 100 card credits per day; an uncached card price costs one credit. Price
responses are cached for 24 hours. Cards without a matching product ID or a
reported price are shown without a value. Check PokePriceTracker's terms: its
free plan is intended for non-commercial use.