# Contract: Curated JSON Data Format

All files live in `src/data/` and are imported statically at build time.

---

## encounters.json

```json
[
  {
    "areaId": "route-1",
    "areaName": "Route 1",
    "segmentId": "badge-0",
    "pokemonIds": [16, 19, 43, 261, 263]
  }
]
```

---

## romhack.json

```json
[
  {
    "pokemonId": 16,
    "types": ["normal", "flying"],
    "abilitySlot1": "Keen Eye",
    "abilitySlot2": "Tangled Feet",
    "hiddenAbility": "Big Pecks",
    "statDeltas": {},
    "noteableChanges": ["Learns Roost at level 18"],
    "role": "utility",
    "strategyTip": "Pidgey evolves quickly and Pidgeot is a solid Normal/Flying pivot for Normal mode. Its early Roost gives it longevity that most early-game picks lack. In a Nuzlocke, prioritise Speed EVs — it outspeeds most threats in the Brock-to-Misty stretch.",
    "noChanges": false
  },
  {
    "pokemonId": 19,
    "noChanges": true,
    "role": "utility",
    "strategyTip": "Rattata is unchanged from vanilla and is a low-investment pick. Useful if team slots are already covered — Normal STAB does little in early gyms. Prioritise replacing it before Misty."
  }
]
```

---

## bosses.json

```json
[
  {
    "id": "brock",
    "name": "Brock",
    "title": "Pewter City Gym Leader",
    "segmentId": "badge-0",
    "levelCap": 16,
    "teamSize": 3,
    "types": ["rock", "ground"],
    "isCriticalStory": true,
    "team": [
      { "pokemonId": 74, "name": "Geodude", "level": 12, "types": ["rock", "ground"] },
      { "pokemonId": 75, "name": "Graveler", "level": 14, "types": ["rock", "ground"] },
      { "pokemonId": 76, "name": "Golem", "level": 16, "types": ["rock", "ground"] }
    ]
  }
]
```

---

## items.json

```json
[
  {
    "id": "tm-rock-tomb",
    "name": "TM Rock Tomb",
    "segmentId": "badge-0",
    "tag": "TM",
    "locationDescription": "Reward for defeating Brock"
  },
  {
    "id": "old-amber",
    "name": "Old Amber",
    "segmentId": "badge-0",
    "tag": "key-item",
    "locationDescription": "Given by scientist in Museum of Science, Pewter City"
  }
]
```

---

## checklist.json

```json
[
  {
    "id": "rival-route-22",
    "name": "Rival — Route 22",
    "segmentId": "badge-0",
    "group": "story-critical",
    "bossCardId": null
  },
  {
    "id": "brock",
    "name": "Brock — Pewter City Gym",
    "segmentId": "badge-0",
    "group": "story-critical",
    "bossCardId": "brock"
  }
]
```
