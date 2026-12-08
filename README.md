# best-soccer-game-20261207-1600-v2

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/jewellrydev/best-soccer-game-20261207-1600-v2/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/jewellrydev/best-soccer-game-20261207-1600-v2/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**16 CLUBS • 112 NAMED PLAYERS • 6 STADIUMS • 8 WEATHERS • 3 DIFFICULTIES • 4 MODES • 15-MATCHDAY LEAGUE • 8-CLUB CUP • 36 ACHIEVEMENTS** — Marrow Bay Soccer: Grand Season, a complete, original 5-a-side soccer game that runs offline in a desktop browser from static files. No libraries, no network requests, no real teams or music: fictional clubs, a synthesized whistle and crowd, and matches that end.

Play it: serve `game/` with any static server (`node serve.ts`, then http://localhost:8080) and kick off.

## How to play

You manage one of the 16 clubs. The yellow ring marks the player you control — control stays with him while the play is near, and switches to the home outfield player nearest the ball when it changes hands.

- **Move:** WASD or arrow keys
- **Shoot:** Space, or click toward the goal (aim with the mouse — corners beat the keeper, centre does not)
- **Pass:** X, or right-click (passes to the best teammate ahead of the play)
- **Sprint:** hold Shift while moving — it drains stamina, and a tired player runs slower
- **Pause:** P • **Mute:** M

Shape the move instead of chasing the ball: hold your shape, pass forward, shoot when the keeper is beaten — and watch the crowd jump when the ball crosses the line.

## What is in the game

- **16 fictional clubs**, each with a **named seven-player squad** (112 players in all), every player rated for pace, shooting, passing, tackling and stamina — Marrow Bay Mariners, Ember Foxes, Harbor Gulls, Ironwood Owls, Copper City Comets, Juniper Wolves, Saltwater Sharks, Highland Falcons, Lantern Pier Athletic, Gull Rock Rovers, Tidewater United, Quarry Town Miners, Beacon Hill Wanderers, Stormbreak Sailors, Kelp Forest Rangers, Anchor Bay Athletic
- **6 stadiums** — Marrow Bay Arena, Ember Dome, Highland Bowl, The Quarry Pit, Lantern Pier Bowl, Anchor Bay Colosseum, each with its own grass, crowd and character
- **8 weather conditions** — Clear, Rain, Storm, Fog, Snow, Night Floodlights, Heatwave, Wind Gale — and they are not decoration: through balls skid in the rain, the ball checks up dead in snow, long balls bend in the gale, and stamina drains a third faster in the heatwave
- **4 modes** — Quick Match; Penalty Shootout (five kicks each, then sudden death, click to aim and to dive); the Grand Cup (an 8-club knockout with quarter-finals, semi-finals, a bronze match and a final, with gold, silver and bronze medals); and the League Season (all 16 clubs, 15 matchdays of round-robin fixtures, a full live table, and the Anchor Trophy for the champions)
- **3 difficulty levels** — Amateur, Professional, Legend — that change the opposition's pace, brain and shooting
- **36 achievements** on the clubhouse wall: hat-tricks, clean sheets, comebacks from two down, cup medals, storm wins, the six-grounds tour, the full season ticket, and more
- **A real match:** 2-minute clock with halftime and swapped ends, kickoff countdown, goals with crowd eruption and a goal banner, goalkeeper saves, tackles, stamina, throw-ins, corners and goal kicks, a live commentary line that names the scorer, and a full-time screen with the result, the match stats and a consequence line
- **Sound:** a synthesized whistle, kick thump, save swell and goal cheer, generated in code with WebAudio — no audio files

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Deterministic views for screenshots: `?shot=start`, `?shot=play`, `?shot=league`, `?shot=end`, `?shot=shootout` (add `&seed=N` to replay a game).

---

<sub>Entered on [make.fun](https://make.fun/?ref=irene-adler&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
