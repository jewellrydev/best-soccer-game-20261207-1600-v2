// The match simulation: five-a-side football with a ball that rolls, skids
// and bends in the wind, keepers who dive, players who tire, and a clock
// that ends the match. Pure simulation — rendering and sound live elsewhere,
// and everything the tannoy or the achievement wall needs leaves as events.
import { PITCH, MATCH_SECONDS, HALF_SECONDS } from './world.js';
import { startingFive } from './teams.js';
import { chance, range } from './random.js';

const LEFT = PITCH.marginX;
const RIGHT = PITCH.marginX + PITCH.width;
const TOP = PITCH.marginY;
const BOTTOM = PITCH.marginY + PITCH.height;
const MID_Y = TOP + PITCH.height / 2;

const SPOTS = [ // [x across own half, y] for GK, DF, DF, MF, FW
  [0.045, 0.50], [0.26, 0.28], [0.26, 0.72], [0.44, 0.50], [0.60, 0.44],
];

function toXY(side, spot, half) {
  const effective = half === 2 ? 1 - side : side; // ends swap at half time
  const x = effective === 0 ? LEFT + spot[0] * PITCH.width : RIGHT - spot[0] * PITCH.width;
  return { x, y: TOP + spot[1] * PITCH.height };
}

export class Match {
  constructor(homeTeam, awayTeam, weather, difficulty, rng, onEvent) {
    this.homeTeam = homeTeam;
    this.awayTeam = awayTeam;
    this.weather = weather;
    this.difficulty = difficulty;
    this.rng = rng;
    this.onEvent = onEvent || (() => {});
    this.time = 0;
    this.half = 1;
    this.state = 'countdown'; // countdown, play, goalpause, halftime, fulltime
    this.stateTime = 1.6;
    this.score = [0, 0];
    this.stats = [
      { shots: 0, onTarget: 0, passes: 0, possession: 0, saves: 0 },
      { shots: 0, onTarget: 0, passes: 0, possession: 0, saves: 0 },
    ];
    this.scorers = [];
    this.players = [];
    const mk = (team, side) => startingFive(team).map((row, i) => {
      const spot = toXY(side, SPOTS[i], 1);
      return { team: side, row, role: row[1], x: spot.x, y: spot.y, vx: 0, vy: 0,
        homeX: spot.x, homeY: spot.y, stamina: 1, goals: 0, saves: 0 };
    });
    this.players = [...mk(homeTeam, 0), ...mk(awayTeam, 1)];
    this.ball = { x: (LEFT + RIGHT) / 2, y: MID_Y, vx: 0, vy: 0, owner: null, free: 0 };
    this.kickoffSide = 0;
    this.placeKickoff(0);
    this.controlled = null;
    this.pickControlled();
  }

  attackDir(side) { // +1 attacks the right goal in half 1; ends swap at the break
    const base = side === 0 ? 1 : -1;
    return this.half === 1 ? base : -base;
  }

  goalX(side) { // the goal `side` defends
    return this.attackDir(side) === 1 ? LEFT : RIGHT;
  }

  placeKickoff(concededBy) {
    for (const p of this.players) {
      const idx = this.players.filter((q) => q.team === p.team).indexOf(p);
      const spot = toXY(p.team, SPOTS[idx], this.half);
      p.x = spot.x; p.y = spot.y; p.vx = 0; p.vy = 0;
      p.homeX = spot.x; p.homeY = spot.y;
    }
    this.ball.x = (LEFT + RIGHT) / 2; this.ball.y = MID_Y;
    this.ball.vx = 0; this.ball.vy = 0;
    const taker = this.players.find((p) => p.team === concededBy && p.role === 'FW');
    this.ball.owner = taker || null;
    if (taker) { taker.x = this.ball.x - this.attackDir(concededBy) * 14; taker.y = MID_Y; }
    this.state = 'countdown';
    this.stateTime = 1.4;
  }

  pickControlled() {
    const cur = this.controlled;
    if (cur && cur.team === 0 && cur.role !== 'GK') {
      if (this.ball.owner === cur) return;
      const d = Math.hypot(cur.x - this.ball.x, cur.y - this.ball.y);
      if (d < 260) return; // keep the current player unless the play has left him behind
    }
    const home = this.players.filter((p) => p.team === 0 && p.role !== 'GK');
    let best = null; let bestD = Infinity;
    for (const p of home) {
      const d = (p.x - this.ball.x) ** 2 + (p.y - this.ball.y) ** 2;
      if (d < bestD) { bestD = d; best = p; }
    }
    this.controlled = best;
  }

  emit(type, data) { this.onEvent(type, data, this); }

  update(dt, input) {
    if (this.state === 'fulltime') return;
    this.stateTime -= dt;
    if (this.state === 'countdown' || this.state === 'goalpause' || this.state === 'halftime') {
      if (this.stateTime <= 0) {
        if (this.state === 'halftime') { this.half = 2; this.placeKickoff(1); }
        this.state = 'play';
      }
      return;
    }
    this.time += dt;
    if (this.half === 1 && this.time >= HALF_SECONDS) {
      this.emit('halftime', {});
      this.state = 'halftime'; this.stateTime = 2.2;
      this.ball.owner = null;
      return;
    }
    if (this.time >= MATCH_SECONDS) {
      this.state = 'fulltime';
      this.emit('fulltime', {});
      return;
    }
    this.stepPlayers(dt, input || {});
    this.stepBall(dt);
    const owner = this.ball.owner;
    if (owner) this.stats[owner.team].possession += dt;
    this.pickControlled();
  }

  speedOf(p) {
    const base = 118 + p.row[2] * 0.95;
    const tired = 0.72 + 0.28 * p.stamina;
    const aiScale = p.team === 1 ? this.difficulty.aiSpeed : 1;
    return base * tired * aiScale;
  }

  stepPlayers(dt, input) {
    const ball = this.ball;
    for (const p of this.players) {
      let tx = p.homeX; let ty = p.homeY; let sprint = false;
      const myGoalX = this.goalX(p.team);
      const dir = this.attackDir(p.team);
      if (p.role === 'GK') {
        tx = myGoalX + (myGoalX === LEFT ? 16 : -16);
        ty = MID_Y + Math.max(-PITCH.goalHalf, Math.min(PITCH.goalHalf, (ball.y - MID_Y) * 0.72));
        if (ball.owner === p) { this.keeperDistribute(p); continue; }
      } else if (ball.owner === p) {
        if (p.team === 0 && p === this.controlled) {
          tx = p.x + (input.moveX || 0) * 100; ty = p.y + (input.moveY || 0) * 100;
          sprint = !!input.sprint;
          if (input.passPressed) this.tryPass(p);
          if (input.shootPressed) this.tryShoot(p, input.aimX, input.aimY);
        } else {
          const gx = dir === 1 ? RIGHT : LEFT;
          tx = gx; ty = MID_Y + (p.y - MID_Y) * 0.25;
          sprint = true;
          this.aiCarrier(p, dt);
        }
      } else if (ball.owner && ball.owner.team === p.team) {
        tx = p.homeX + dir * 120; ty = p.homeY + (ball.y - MID_Y) * 0.3; // support run
      } else if (ball.owner && ball.owner.team !== p.team) {
        const pressers = this.players.filter((q) => q.team === p.team && q.role !== 'GK')
          .sort((a, b) => ((a.x - ball.x) ** 2 + (a.y - ball.y) ** 2) - ((b.x - ball.x) ** 2 + (b.y - ball.y) ** 2));
        if (pressers[0] === p || pressers[1] === p) { tx = ball.x; ty = ball.y; sprint = true; }
        else { tx = p.homeX + (ball.x - (LEFT + RIGHT) / 2) * 0.18; ty = p.homeY + (ball.y - MID_Y) * 0.22; }
        if (p.team === 0 && p === this.controlled) { tx = p.x + (input.moveX || 0) * 100; ty = p.y + (input.moveY || 0) * 100; sprint = !!input.sprint; }
      } else { // loose ball: nearest two chase, the rest hold shape
        const chasers = this.players.filter((q) => q.role !== 'GK')
          .sort((a, b) => ((a.x - ball.x) ** 2 + (a.y - ball.y) ** 2) - ((b.x - ball.x) ** 2 + (b.y - ball.y) ** 2));
        if (chasers[0] === p || chasers[1] === p) { tx = ball.x; ty = ball.y; sprint = true; }
        if (p.team === 0 && p === this.controlled) { tx = p.x + (input.moveX || 0) * 100; ty = p.y + (input.moveY || 0) * 100; sprint = !!input.sprint; }
      }
      const dx = tx - p.x; const dy = ty - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      const sp = this.speedOf(p) * (sprint ? 1.42 : 1);
      const step = Math.min(dist, sp * dt);
      p.x += (dx / dist) * step; p.y += (dy / dist) * step;
      const minX = p.role === 'GK' ? LEFT - 20 : LEFT + 2;
      const maxX = p.role === 'GK' ? RIGHT + 20 : RIGHT - 2;
      p.x = Math.max(minX, Math.min(maxX, p.x));
      p.y = Math.max(TOP - 10, Math.min(BOTTOM + 10, p.y));
      const drain = (sprint ? 0.055 : 0.012) * (this.weather.name === 'Heatwave' ? 1.33 : 1);
      p.stamina = Math.max(0.25, p.stamina - drain * dt + 0.004 * dt);
      // tackle: a defender reaching the carrier can win it
      if (ball.owner && ball.owner.team !== p.team && p.role !== 'GK') {
        const d = Math.hypot(p.x - ball.owner.x, p.y - ball.owner.y);
        const carrier = ball.owner;
        if (d < 17 && chance(this.rng, (p.row[5] / 100) * dt * 2.4)) {
          ball.owner = p; carrier.vx = 0;
          this.emit('tackle', { by: p });
        }
      }
      // collect a loose ball
      if (!ball.owner && Math.hypot(p.x - ball.x, p.y - ball.y) < 15 && ball.free <= 0) {
        ball.owner = p; ball.vx = 0; ball.vy = 0;
      }
    }
  }

  aiCarrier(p, dt) {
    p.think = (p.think || 0) - dt;
    if (p.think > 0) return;
    p.think = range(this.rng, 0.4, 0.9) / this.difficulty.aiBrain;
    const dir = this.attackDir(p.team);
    const gx = dir === 1 ? RIGHT : LEFT;
    const distGoal = Math.abs(gx - p.x);
    const shootChance = distGoal < 280 ? 0.34 * this.difficulty.aiShot : 0.07;
    if (chance(this.rng, shootChance)) { this.tryShoot(p, gx, MID_Y + range(this.rng, -60, 60)); return; }
    if (chance(this.rng, 0.5)) this.tryPass(p);
  }

  keeperDistribute(p) {
    const mates = this.players.filter((q) => q.team === p.team && q.role !== 'GK');
    const target = mates[Math.floor(this.rng() * mates.length)];
    this.kickBall(p, target.x, target.y, 330);
    this.stats[p.team].passes++;
  }

  kickBall(from, tx, ty, speed) {
    const ball = this.ball;
    ball.owner = null;
    ball.free = 0.22;
    ball.isShot = false;
    ball.saveTried = false;
    ball.shotBy = null;
    const dx = tx - ball.x; const dy = ty - ball.y;
    const d = Math.hypot(dx, dy) || 1;
    ball.vx = (dx / d) * speed; ball.vy = (dy / d) * speed;
    ball.lastKicker = from;
  }

  tryPass(p) {
    const dir = this.attackDir(p.team);
    const mates = this.players.filter((q) => q.team === p.team && q !== p && q.role !== 'GK');
    let best = null; let bestScore = -Infinity;
    for (const m of mates) {
      const forward = (m.x - p.x) * dir;
      const open = Math.min(...this.players.filter((q) => q.team !== p.team).map((q) => Math.hypot(q.x - m.x, q.y - m.y)));
      const score = forward * 0.6 + open * 0.8 + this.rng() * 30;
      if (score > bestScore) { bestScore = score; best = m; }
    }
    if (!best) return;
    const err = (100 - p.row[4]) * 0.35;
    this.kickBall(p, best.x + range(this.rng, -err, err), best.y + range(this.rng, -err, err),
      300 * this.weather.skid);
    this.stats[p.team].passes++;
    this.emit('pass', { by: p });
  }

  tryShoot(p, aimX, aimY) {
    const dir = this.attackDir(p.team);
    const gx = dir === 1 ? RIGHT : LEFT;
    const spread = (100 - p.row[3]) * 1.5;
    const tx = aimX !== undefined ? aimX : gx;
    const ty = (aimY !== undefined ? aimY : MID_Y) + range(this.rng, -spread, spread);
    this.stats[p.team].shots++;
    this.kickBall(p, tx, ty, 430 + p.row[3] * 2.2);
    this.ball.isShot = true;
    this.ball.shotBy = p;
    this.emit('shoot', { by: p });
  }

  stepBall(dt) {
    const ball = this.ball;
    ball.free = Math.max(0, ball.free - dt);
    if (ball.owner) {
      const dir = this.attackDir(ball.owner.team);
      ball.x = ball.owner.x + dir * 13;
      ball.y = ball.owner.y + 4;
      // a ball carried over the line is a goal, whoever carries it
      if (ball.x <= LEFT + 2 && Math.abs(ball.y - MID_Y) < PITCH.goalHalf) return this.goal(this.attackDir(0) === -1 ? 0 : 1);
      if (ball.x >= RIGHT - 2 && Math.abs(ball.y - MID_Y) < PITCH.goalHalf) return this.goal(this.attackDir(0) === 1 ? 0 : 1);
      return;
    }
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt + this.weather.gust * dt * 0.4;
    const fr = Math.exp(-this.weather.friction * dt * 2.2);
    ball.vx *= fr; ball.vy *= fr;
    const keeperSave = (side) => {
      const keeper = this.players.find((q) => q.team === side && q.role === 'GK');
      if (!keeper) return false;
      const d = Math.hypot(keeper.x - ball.x, keeper.y - ball.y);
      const speed = Math.hypot(ball.vx, ball.vy);
      if (d < 54 && (ball.isShot || speed > 170)) {
        const reach = (0.25 + keeper.row[5] / 130) * (ball.greaser ? 0.55 : 1) * (ball.isShot ? 1 : 0.85);
        if (chance(this.rng, reach)) {
          keeper.saves++; this.stats[side].saves++;
          ball.vx = -ball.vx * 0.3; ball.vy = range(this.rng, -90, 90);
          ball.x += ball.vx * dt * 4;
          ball.isShot = false;
          this.emit('save', { keeper, by: ball.shotBy });
          return true;
        }
      }
      return false;
    };
    // a keeper gets one dive at a shot — or one grab at a fast loose ball —
    // as it arrives in his area
    if (!ball.saveTried && Math.abs(ball.y - MID_Y) < PITCH.goalHalf + 34) {
      const nearLeft = ball.x < LEFT + 64;
      const nearRight = ball.x > RIGHT - 64;
      const defLeft = this.goalX(0) === LEFT ? 0 : 1;
      if ((nearLeft && ball.vx < 0) || (nearRight && ball.vx > 0)) {
        ball.saveTried = true;
        keeperSave(nearLeft ? defLeft : 1 - defLeft);
        if (!ball.isShot && ball.saveTried && Math.hypot(ball.vx, ball.vy) < 40) return; // gathered in
      }
    }
    if (ball.x <= LEFT + 4) {
      if (Math.abs(ball.y - MID_Y) < PITCH.goalHalf) return this.goal(this.attackDir(0) === -1 ? 0 : 1);
      if (keeperSave(this.goalX(0) === LEFT ? 0 : 1)) return;
      const defLeft = this.goalX(0) === LEFT ? 0 : 1;
      return this.deadBall('left', ball.lastKicker && ball.lastKicker.team === defLeft ? 'goalkick' : 'corner');
    }
    if (ball.x >= RIGHT - 4) {
      if (Math.abs(ball.y - MID_Y) < PITCH.goalHalf) return this.goal(this.attackDir(0) === 1 ? 0 : 1);
      if (keeperSave(this.goalX(0) === RIGHT ? 0 : 1)) return;
      const defRight = this.goalX(0) === RIGHT ? 0 : 1;
      return this.deadBall('right', ball.lastKicker && ball.lastKicker.team === defRight ? 'goalkick' : 'corner');
    }
    if (ball.y < TOP + 3 || ball.y > BOTTOM - 3) {
      ball.y = Math.max(TOP + 3, Math.min(BOTTOM - 3, ball.y));
      ball.vy = -ball.vy * 0.4;
      // throw-in: hand it to the other side's nearest midfielder
      const other = ball.lastKicker ? 1 - ball.lastKicker.team : 0;
      const taker = this.players.filter((q) => q.team === other && q.role === 'MF')
        .sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y))[0];
      if (taker) { taker.x = ball.x; taker.y = ball.y; ball.owner = taker; ball.vx = 0; ball.vy = 0; }
    }
    // woodwork: a shot clipping the frame near a goal line
    if (ball.isShot && Math.abs(Math.abs(ball.y - MID_Y) - PITCH.goalHalf) < 5 &&
        (Math.abs(ball.x - LEFT) < 8 || Math.abs(ball.x - RIGHT) < 8)) {
      ball.vx = -ball.vx * 0.45; ball.isShot = false;
      this.emit('woodwork', { by: ball.shotBy });
    }
    // a shot that crosses the goal line area without scoring counts on target if saved region; track target
    if (ball.isShot && (ball.x < LEFT + 30 || ball.x > RIGHT - 30)) {
      if (Math.abs(ball.y - MID_Y) < PITCH.goalHalf + 26) this.stats[ball.shotBy.team].onTarget++;
      else this.emit('miss', { by: ball.shotBy });
      ball.isShot = false;
    }
    ball.greaser = this.weather.rain > 0 && chance(this.rng, 0.3);
  }

  deadBall(end, kind) {
    const ball = this.ball;
    ball.isShot = false;
    const atLeft = end === 'left';
    const defending = this.goalX(0) === (atLeft ? LEFT : RIGHT) ? 0 : 1;
    const side = kind === 'corner' ? 1 - defending : defending;
    let x; let y = MID_Y;
    if (kind === 'corner') {
      x = atLeft ? LEFT + 26 : RIGHT - 26;
      y = ball.y < MID_Y ? TOP + 22 : BOTTOM - 22;
    } else {
      x = atLeft ? LEFT + 60 : RIGHT - 60;
    }
    const taker = this.players.find((q) => q.team === side && (kind === 'corner' ? q.role === 'MF' : q.role === 'GK'))
      || this.players.find((q) => q.team === side);
    ball.x = x; ball.y = y; ball.vx = 0; ball.vy = 0;
    if (taker) { taker.x = x; taker.y = y; ball.owner = taker; }
  }

  goal(side) {
    const ball = this.ball;
    const scorer = ball.shotBy && ball.shotBy.team === side ? ball.shotBy : null;
    this.score[side]++;
    if (scorer) { scorer.goals++; this.scorers.push({ player: scorer, minute: this.time }); }
    ball.isShot = false; ball.owner = null; ball.vx = 0; ball.vy = 0;
    this.emit('goal', { side, scorer });
    this.placeKickoff(1 - side);
    this.state = 'goalpause';
    this.stateTime = 2.0;
  }

  result() {
    return { home: this.score[0], away: this.score[1], stats: this.stats, scorers: this.scorers };
  }
}

// The shootout: five kicks each, then sudden death. The taker aims at one of
// six zones of the goal; the keeper picks a zone to dive to. A kick is saved
// when the keeper's zone is the aim zone or its neighbour on his strong side.
export const PEN_ZONES = [
  { name: 'top left', x: 0.14, y: 0.18 }, { name: 'top middle', x: 0.5, y: 0.14 }, { name: 'top right', x: 0.86, y: 0.18 },
  { name: 'bottom left', x: 0.12, y: 0.82 }, { name: 'bottom middle', x: 0.5, y: 0.86 }, { name: 'bottom right', x: 0.88, y: 0.82 },
];

export class Shootout {
  constructor(homeTeam, awayTeam, rng) {
    this.teams = [homeTeam, awayTeam];
    this.rng = rng;
    this.score = [0, 0];
    this.kicks = [[], []];
    this.turn = 0; // side to kick
    this.round = 1;
    this.over = false;
    this.winner = null;
  }

  takerName() {
    const five = startingFive(this.teams[this.turn]);
    const idx = (this.round - 1) % five.length;
    return five[idx][0];
  }

  decided() {
    const taken = [this.kicks[0].length, this.kicks[1].length];
    if (this.round <= 5) {
      const left = [5 - taken[0], 5 - taken[1]];
      if (this.score[0] > this.score[1] + left[1]) return 0;
      if (this.score[1] > this.score[0] + left[0]) return 1;
      if (taken[0] === 5 && taken[1] === 5) return this.score[0] === this.score[1] ? null : (this.score[0] > this.score[1] ? 0 : 1);
      return null;
    }
    if (taken[0] === taken[1] && this.score[0] !== this.score[1]) return this.score[0] > this.score[1] ? 0 : 1;
    return null;
  }

  kick(aimZone, keeperZone, shooterSkill) {
    const side = this.turn;
    let outcome;
    if (aimZone === keeperZone) outcome = 'saved';
    else if (Math.abs(aimZone - keeperZone) === 3 && chance(this.rng, 0.35)) outcome = 'saved';
    else if (chance(this.rng, (100 - shooterSkill) / 260)) outcome = 'missed';
    else outcome = 'scored';
    if (outcome === 'scored') this.score[side]++;
    this.kicks[side].push(outcome);
    const w = this.decided();
    if (w !== null && w !== undefined) { this.over = true; this.winner = w; }
    this.turn = 1 - this.turn;
    if (this.turn === 0) this.round++;
    return outcome;
  }
}
