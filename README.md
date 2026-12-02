# Roll Five

A five-dice scoring game in the classic dice-poker genre: roll up to three times per turn, hold dice, and fill all 13 rows of the score card. It's one self-contained HTML page with no dependencies.

## Run
```
npm run build        # writes dist/index.html
# open dist/index.html in a browser
```

## Test
```
npm test             # same command CI runs
```

## Deployed
- Live: not deployed yet
- Day snapshot: `snapshots/2026-12-01 - Roll Five.html` (frozen; never edited)

## Ship a sprint day
Set `project` in `sprint.config.json`, then freeze the day's page:
```
npm run build
node scripts/snapshot.mjs dist/index.html            # private
node scripts/snapshot.mjs dist/index.html --public   # opts in to the public sprint site
```
Commit `snapshots/` to `main` (via PR). The index's nightly refresh logs the day automatically; public pages still have to pass its UAT and secret scan.
