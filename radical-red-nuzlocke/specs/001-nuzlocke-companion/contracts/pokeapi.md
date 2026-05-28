# Contract: PokeAPI Usage

Base URL: `https://pokeapi.co/api/v2`

## Endpoints Used

| Endpoint | Purpose | Cache Strategy |
|---|---|---|
| `GET /pokemon/{id}` | Base stats, vanilla types, name | NetworkFirst, 7-day TTL, `pokeapi-json-v1` |
| Sprite URL from response: `sprites.front_default` | Display sprite on cards | CacheFirst, 30-day TTL, `pokeapi-sprites-v1` |

## Fields Consumed from `/pokemon/{id}`

```json
{
  "id": 16,
  "name": "pidgey",
  "types": [{ "type": { "name": "normal" } }, { "type": { "name": "flying" } }],
  "stats": [
    { "stat": { "name": "hp" }, "base_stat": 40 },
    { "stat": { "name": "attack" }, "base_stat": 45 },
    { "stat": { "name": "defense" }, "base_stat": 40 },
    { "stat": { "name": "special-attack" }, "base_stat": 35 },
    { "stat": { "name": "special-defense" }, "base_stat": 35 },
    { "stat": { "name": "speed" }, "base_stat": 56 }
  ],
  "sprites": {
    "front_default": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/16.png"
  }
}
```

## Notes

- All Badge 1 encounter Pokémon are fetched on first segment load and cached
- Pokémon not in the national dex (romhack custom forms) use a placeholder sprite bundled with the app
- No auth required; rate limit is 100 req/min — Badge 1 has ~50 unique Pokémon, well within limits
