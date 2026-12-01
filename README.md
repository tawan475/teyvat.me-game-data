# teyvat.me-game-data (`@gdt/game-data`)

Genshin Impact game data with typed loaders: character and weapon costs, materials and where
they are farmed, domains, achievements, anecdotes, collections, the endgame modes (Spiral Abyss,
Imaginarium Theater, Stygian Onslaught), enemies, the character panel's stat formula, planner
math and the name of every game image the data refers to. Game text comes in all 15 languages
the game ships. This is the data [teyvat.me](https://teyvat.me) is built on.

This repository is a published copy: every commit is a release of the data, made by the
maintainer's own tooling. Endgame seasons and other dated rows appear here once they have
opened on the first server.

## Install

Pin a tag (pnpm, npm and yarn all read git dependencies):

```json
{
  "dependencies": {
    "@gdt/game-data": "github:tawan475/teyvat.me-game-data#v7.2.10-s1"
  }
}
```

```ts
import { loadEndgame, loadEndgameText } from '@gdt/game-data/endgame'

const endgame = await loadEndgame()
const text = await loadEndgameText('en')
console.log(text.get(`abyss.${endgame.abyss[0]!.id}.name`))
```

`dist/` holds the loaders (ES modules with `.d.ts` types), `data/` the JSON they load;
`data/meta.json` says the game version, the package version and when this copy was built.

## Tags

Tags follow the data's releases (`v7.2.8` is release 8 of game version 7.2). When an endgame
season opens with no new release, the newest release is published again with the season in it
as `v7.2.8-s1`, `-s2`, …

## Licence

The code is MIT ([LICENSE](LICENSE)). Game names, text and art belong to HoYoverse and are not
covered by the licence. This is an unofficial fan project, not affiliated with or endorsed by
HoYoverse.

## Questions

Issues and pull requests are off here. Questions, reports and data work happen on the Discord:
https://discord.gg/W6GUY3UtAx
