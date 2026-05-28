# Contract: localStorage Schema

**Key**: `rr-nuzlocke-v1`

## Schema

```json
{
  "schemaVersion": 1,
  "badgeCount": 0,
  "areas": {
    "route-1": { "pokemonId": 16, "status": "claimed" },
    "viridian-forest": { "pokemonId": null, "status": "pending" }
  },
  "checklist": {
    "brock": false,
    "rival-route-22": true
  },
  "bossPrepped": {
    "brock": true,
    "misty": false
  }
}
```

## Rules

- `schemaVersion` must be `1`; if missing or different, discard and reinitialise
- `badgeCount` is `0–8`; values outside range are clamped on read
- `areas` keys are area IDs as defined in `encounters.json`
- `checklist` keys are trainer IDs as defined in `checklist.json`
- `bossPrepped` is session-persistent but not critical — loss on tab close is acceptable
- Max expected payload size: ~5KB (well within localStorage 5MB limit)
