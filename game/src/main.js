// Marrow Bay Soccer — Grand Season: the screens and the flow between them.
// One canvas, five ways to play (quick match, shootout, Grand Cup, league
// season, and the deterministic ?shot= views the screenshots are taken
// from), keyboard and mouse input, and the achievement wall that fills up
// as the season turns.
import { makeRng, pick } from './random.js';
import { TEAMS, startingFive, teamStrength } from './teams.js';
import { STADIUMS, WEATHERS, DIFFICULTIES, MODES, MATCH_SECONDS, BEST_KEY } from './world.js';
import { Match, Shootout, PEN_ZONES } from './engine.js';
import { drawPitch, drawPlayer, drawBall, drawWeather, drawScoreboard, drawBanner } from './render.js';
import { SoundBank } from './sound.js';
import { line, KICKOFF_LINES, GOAL_LINES, SAVE_LINES, MISS_LINES, TACKLE_LINES, HALFTIME_LINES, FULLTIME_LINES, SHOOTOUT_LINES, DERBY_LINES } from './commentary.js';
import { ACHIEVEMENTS, loadUnlocked, unlock } from './achievements.js';
import { blankTable, sortedTable, buildFixtures, simulateRound, simulateMatch, cupDraw, settleCupTie, applyResult } from './season.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const rng = makeRng(seed * 7919 + 13);
const sound = new SoundBank();

const keys = {};
let mouse = { x: 640, y: 360 };
addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; if (e.key === ' ') e.preventDefault(); sound.ensure(); });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('mousemove', (e) => { const r = canvas.getBoundingClientRect(); mouse = { x: (e.clientX - r.left) * (1280 / r.width), y: (e.clientY - r.top) * (720 / r.height) }; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

const store = window.localStorage;
const unlocked = loadUnlocked(store);
const playedStadiums = new Set(JSON.parse(store.getItem('mbgs-stadiums') || '[]'));
const playedWeathers = new Set(JSON.parse(store.getItem('mbgs-weathers') || '[]'));
let cleanSheetsRun = 0;

const game = {
  screen: 'menu', // menu, match, shootout, table, bracket, end
  club: 0,
  mode: 'quick',
  difficulty: 1,
  match: null,
  stadium: STADIUMS[0],
  weather: WEATHERS[0],
  banner: null,
  bannerTime: 0,
  commentary: '',
  crowdExcite: 0,
  maxDeficit: 0,
  season: null,
  cup: null,
  shootout: null,
  penAim: null,
  endInfo: null,
  newBadges: [],
  buttons: [],
};

function rememberGrounds() {
  playedStadiums.add(game.stadium.name);
  playedWeathers.add(game.weather.name);
  store.setItem('mbgs-stadiums', JSON.stringify([...playedStadiums]));
  store.setItem('mbgs-weathers', JSON.stringify([...playedWeathers]));
  if (playedStadiums.size >= 6) award('all-stadiums');
  if (playedWeathers.size >= 8) award('all-weathers');
}

function award(id) {
  const found = unlock(store, unlocked, id);
  if (found) game.newBadges.push(found.name);
}

function startMatch(opponentIdx, modeLabel) {
  game.stadium = STADIUMS[Math.floor(rng() * STADIUMS.length)];
  game.weather = WEATHERS[Math.floor(rng() * WEATHERS.length)];
  rememberGrounds();
  game.maxDeficit = 0;
  game.newBadges = [];
  const m = new Match(TEAMS[game.club], TEAMS[opponentIdx], game.weather, DIFFICULTIES[game.difficulty], rng, onMatchEvent);
  m.modeLabel = modeLabel || '';
  m.opponentIdx = opponentIdx;
  game.match = m;
  game.screen = 'match';
  const isDerby = (game.club === 0 && opponentIdx === 15) || (game.club === 15 && opponentIdx === 0);
  game.commentary = isDerby
    ? line(rng, DERBY_LINES, {})
    : line(rng, KICKOFF_LINES, { stadium: game.stadium.name, team: TEAMS[game.club].name, opp: TEAMS[opponentIdx].name, weather: game.weather.name });
  sound.whistle(false);
}

function onMatchEvent(type, data, m) {
  const names = { stadium: game.stadium.name, team: TEAMS[game.club].name, opp: TEAMS[m.opponentIdx].name, score: `${TEAMS[game.club].short} ${m.score[0]}-${m.score[1]} ${TEAMS[m.opponentIdx].short}` };
  if (type === 'goal') {
    game.crowdExcite = 1;
    sound.goalCheer();
    const scorerName = data.scorer ? data.scorer.row[0] : 'a goalmouth scramble';
    game.banner = { big: 'GOAL!', small: `${scorerName} — ${names.score}` };
    game.bannerTime = 2.0;
    game.commentary = line(rng, GOAL_LINES, { ...names, scorer: scorerName });
    if (data.side === 0) {
      award('first-goal');
      const mine = m.scorers.filter((s) => s.player.team === 0);
      const byPlayer = {};
      for (const s of mine) byPlayer[s.player.row[0]] = (byPlayer[s.player.row[0]] || 0) + 1;
      if (Object.values(byPlayer).some((n) => n >= 2)) award('brace');
      if (Object.values(byPlayer).some((n) => n >= 3)) award('hat-trick');
      if (m.score[0] >= 5) award('rout');
      if (m.time > MATCH_SECONDS - 10 && m.score[0] === m.score[1]) award('last-gasp');
    }
    game.maxDeficit = Math.max(game.maxDeficit, m.score[1] - m.score[0]);
  } else if (type === 'save') {
    game.commentary = line(rng, SAVE_LINES, { ...names, scorer: data.by ? data.by.row[0] : 'the striker' });
    if (data.keeper.team === 0) sound.saveSwell(); else sound.groan();
    if (data.keeper.team === 0 && data.keeper.saves >= 3) award('keeper-scores');
  } else if (type === 'miss') {
    game.commentary = line(rng, MISS_LINES, { ...names, scorer: data.by ? data.by.row[0] : 'the striker' });
  } else if (type === 'tackle') {
    if (rng() < 0.4) game.commentary = line(rng, TACKLE_LINES, names);
  } else if (type === 'woodwork') {
    sound.postClang();
    if (data.by && data.by.team === 0) award('woodwork');
  } else if (type === 'shoot') {
    sound.kick();
  } else if (type === 'pass') {
    sound.pass();
  } else if (type === 'halftime') {
    sound.whistle(false);
    game.commentary = line(rng, HALFTIME_LINES, names);
  } else if (type === 'fulltime') {
    sound.whistle(true);
    game.commentary = line(rng, FULLTIME_LINES, names);
    finishMatch();
  }
}

function finishMatch() {
  const m = game.match;
  const [hg, ag] = m.score;
  const won = hg > ag; const drew = hg === ag;
  if (won && ag === 0) { award('clean-sheet'); cleanSheetsRun++; if (cleanSheetsRun >= 3) award('iron-defence'); }
  else if (ag > 0) cleanSheetsRun = 0;
  if (won && game.maxDeficit >= 2) award('comeback');
  if (won && DIFFICULTIES[game.difficulty].id === 'legend') award('legend-win');
  if (won && hg - ag >= 4) award('amateur-cruise');
  const mine = teamStrength(TEAMS[game.club]); const theirs = teamStrength(TEAMS[m.opponentIdx]);
  if (won && theirs.attack + theirs.defence - mine.attack - mine.defence >= 8) award('giant-killer');
  if (won && ((game.club === 0 && m.opponentIdx === 15) || (game.club === 15 && m.opponentIdx === 0))) award('derby');
  if (won && game.weather.name === 'Storm') award('storm-game');
  if (won && game.weather.name === 'Snow') award('snow-game');
  if (won && game.weather.name === 'Fog') award('fog-game');
  if (won && game.weather.name === 'Wind Gale') award('gale-game');
  if (m.stats[0].passes >= 30) award('pass-master');
  const poss = m.stats[0].possession + m.stats[1].possession;
  if (poss > 0 && m.stats[0].possession / poss >= 0.65) award('possession');
  if (m.stats[0].onTarget >= 10) award('sharpshooter');
  let consequence = '';
  if (game.mode === 'league' && game.season) {
    const s = game.season;
    const round = s.fixtures[s.day];
    simulateRound(rng, s.table, round, game.club, [hg, ag]);
    s.day++;
    if (won) { award('league-win'); s.streak = (s.streak || 0) + 1; if (s.streak >= 5) award('league-streak'); }
    else s.streak = 0;
    const sorted = sortedTable(s.table);
    if (sorted[0].club === game.club) award('top-of-table');
    if (s.day >= 15) {
      award('marathon');
      const pos = sorted.findIndex((r) => r.club === game.club) + 1;
      if (pos === 1) award('champion');
      if (pos <= 4) award('top-four');
      consequence = pos === 1 ? 'CHAMPIONS! The Anchor Trophy comes home to the bay.' : `Season over: you finish ${pos} of 16. The engravers keep the trophy another year.`;
    } else {
      consequence = `Matchday ${s.day} of 15 done. ${sorted[0].club === game.club ? 'You sit top of the pile.' : `${TEAMS[sorted[0].club].name} lead the table.`}`;
    }
    game.endInfo = { title: won ? 'THREE POINTS' : drew ? 'A POINT APIECE' : 'BEATEN', consequence, next: s.day >= 15 ? 'menu' : 'table' };
  } else if (game.mode === 'cup' && game.cup) {
    consequence = advanceCup(won, drew);
    game.endInfo = { title: won ? 'THROUGH!' : 'CUP RESULT', consequence, next: 'bracket' };
  } else {
    consequence = won ? 'The bay sings your name tonight — and the ferry home is free.' : drew ? 'Honours even. The table does not move, but the crowd got its money\'s worth.' : 'The away end sings all the way to the ferry. Your name is mud until Saturday.';
    game.endInfo = { title: won ? 'FULL TIME — YOU WIN' : drew ? 'FULL TIME — DRAWN' : 'FULL TIME — BEATEN', consequence, next: 'menu' };
  }
  const best = Number(store.getItem(BEST_KEY) || 0);
  if (hg - ag > best) store.setItem(BEST_KEY, String(hg - ag));
  game.screen = 'end';
}

function advanceCup(won, drew) {
  const cup = game.cup;
  const stage = cup.userStage;
  let result = drew ? null : won;
  if (drew) result = rng() < 0.5; // drawn cup ties go to a coin-flip shootout off-screen
  if (stage === 'quarter') {
    for (const [h, a] of cup.quarters) if (h !== game.club && a !== game.club) settleCupTie(rng, h, a);
    const winners = cup.quarters.map(([h, a]) => (h === game.club || a === game.club) ? (result ? game.club : (h === game.club ? a : h)) : settleCupTie(rng, h, a).winner);
    cup.semis = [[winners[0], winners[1]], [winners[2], winners[3]]];
    if (result) { cup.userStage = 'semi'; award('cup-quarter'); return 'Into the semi-finals! The draw is on the bracket — one win from the final.'; }
    cup.userStage = 'out';
    return 'Out in the quarter-finals. The cup goes on without you; the bracket shows who took it.';
  }
  if (stage === 'semi') {
    const other = cup.semis.find(([h, a]) => h !== game.club && a !== game.club);
    const otherResult = settleCupTie(rng, other[0], other[1]);
    const myTie = cup.semis.find(([h, a]) => h === game.club || a === game.club);
    const myWinner = result ? game.club : (myTie[0] === game.club ? myTie[1] : myTie[0]);
    cup.final = [myWinner, otherResult.winner];
    cup.bronze = [result ? otherResult.winner : game.club, result ? (myTie[0] === game.club ? myTie[1] : myTie[0]) : otherResult.winner === other[0] ? other[1] : other[0]];
    if (result) { cup.userStage = 'final'; award('cup-final'); return 'THE FINAL! Ninety minutes from the Grand Cup and a gold medal.'; }
    cup.userStage = 'bronze';
    return 'Beaten in the semi — but the bronze match is yours to win.';
  }
  if (stage === 'bronze') {
    if (result) { cup.medals = 'bronze'; award('bronze'); cup.userStage = 'done'; return 'BRONZE! Not the medal you dreamed of, but it hangs in the clubhouse forever.'; }
    cup.userStage = 'done';
    return 'Fourth place. The medals go elsewhere, but the wall remembers the run.';
  }
  if (stage === 'final') {
    if (result) { cup.medals = 'gold'; award('cup-winner'); cup.userStage = 'done'; return 'GRAND CUP WINNERS! Gold medals, the trophy, and your name sung from both piers.'; }
    cup.medals = 'silver'; cup.userStage = 'done';
    return 'Silver. So close the engraver had your name half-cut.';
  }
  return '';
}

function startMode() {
  sound.ensure();
  if (game.mode === 'quick') {
    let opp = Math.floor(rng() * 16);
    if (opp === game.club) opp = (opp + 1) % 16;
    startMatch(opp, 'QUICK MATCH');
  } else if (game.mode === 'shootout') {
    let opp = Math.floor(rng() * 16);
    if (opp === game.club) opp = (opp + 3) % 16;
    game.shootout = new Shootout(TEAMS[game.club], TEAMS[opp], rng);
    game.shootout.opp = opp;
    game.penAim = null;
    game.screen = 'shootout';
    game.commentary = line(rng, SHOOTOUT_LINES, { scorer: game.shootout.takerName(), team: TEAMS[game.club].name });
  } else if (game.mode === 'cup') {
    game.cup = cupDraw(rng, game.club);
    const tie = game.cup.quarters[0];
    startMatch(tie[1], 'GRAND CUP — QUARTER-FINAL');
  } else if (game.mode === 'league') {
    game.season = { table: blankTable(), fixtures: buildFixtures(), day: 0, streak: 0 };
    playLeagueDay();
  }
}

function playLeagueDay() {
  const s = game.season;
  const fixture = s.fixtures[s.day].find(([h, a]) => h === game.club || a === game.club);
  const opp = fixture[0] === game.club ? fixture[1] : fixture[0];
  startMatch(opp, `LEAGUE — MATCHDAY ${s.day + 1} OF 15`);
}

function readInput() {
  const moveX = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
  const moveY = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
  return {
    moveX, moveY,
    sprint: !!keys['shift'],
    passPressed: !!keys['x'],
    shootPressed: !!keys[' '],
    aimX: mouse.x, aimY: mouse.y,
  };
}

canvas.addEventListener('mousedown', (e) => {
  sound.ensure();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (1280 / r.width);
  const y = (e.clientY - r.top) * (720 / r.height);
  if (game.screen === 'match' && game.match) {
    if (e.button === 2) game.match.controlled && game.match.tryPass(game.match.controlled);
    else if (game.match.controlled && game.match.ball.owner === game.match.controlled) game.match.tryShoot(game.match.controlled, x, y);
    return;
  }
  for (const b of game.buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.onClick(); return; }
  }
  if (game.screen === 'shootout') shootoutClick(x, y);
});

function shootoutClick(x, y) {
  const so = game.shootout;
  if (!so || so.over) return;
  const zone = zoneAt(x, y);
  if (zone === null) return;
  const userKicking = so.turn === 0;
  const five = startingFive(TEAMS[userKicking ? game.club : so.opp]);
  const skill = five[(so.round - 1) % five.length][3];
  if (userKicking) {
    const keeperZone = Math.floor(rng() * 6);
    resolveKick(so.kick(zone, keeperZone, skill), true);
  } else {
    const aim = Math.floor(rng() * 6);
    resolveKick(so.kick(aim, zone, skill), false);
  }
}

function resolveKick(outcome, userKicking) {
  const so = game.shootout;
  if (outcome === 'scored') { sound.goalCheer(); if (userKicking) game.crowdExcite = 1; }
  else sound.groan();
  game.banner = { big: outcome === 'scored' ? 'SCORED!' : outcome === 'saved' ? 'SAVED!' : 'MISSED!', small: `${TEAMS[game.club].short} ${so.score[0]} — ${so.score[1]} ${TEAMS[so.opp].short}` };
  game.bannerTime = 1.4;
  if (so.over) {
    if (so.winner === 0) {
      award('pen-hero');
      if (so.kicks[0].every((k) => k === 'scored') && so.kicks[0].length >= 5) award('perfect-pens');
      if (so.round > 5) award('sudden-death');
      game.endInfo = { title: 'SHOOTOUT WON!', consequence: 'The keeper is carried off on shoulders. Your five kicks are retold in the Anchor Arms all winter.', next: 'menu' };
    } else {
      game.endInfo = { title: 'SHOOTOUT LOST', consequence: 'One kick against the post, and the cup of tea goes cold. The spot is a lonely place tonight.', next: 'menu' };
    }
    setTimeout(() => { game.screen = 'end'; }, 900);
  } else {
    game.commentary = line(rng, SHOOTOUT_LINES, { scorer: so.takerName(), team: TEAMS[so.turn === 0 ? game.club : so.opp].name });
  }
}

function zoneAt(x, y) {
  const gx = 340; const gy = 150; const gw = 600; const gh = 330;
  if (x < gx || x > gx + gw || y < gy || y > gy + gh) return null;
  const col = Math.min(2, Math.floor((x - gx) / (gw / 3)));
  const row = Math.min(1, Math.floor((y - gy) / (gh / 2)));
  return row * 3 + col;
}

// ---------- screens ----------
function button(x, y, w, h, label, onClick, opts) {
  const o = opts || {};
  ctx.fillStyle = o.active ? '#ffd23e' : 'rgba(10,20,14,0.85)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = o.active ? '#fff3b0' : 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = o.active ? '#20301f' : '#ffffff';
  ctx.font = `${o.small ? 14 : 17}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  game.buttons.push({ x, y, w, h, onClick });
}

function drawMenu(t) {
  game.buttons = [];
  drawPitch(ctx, STADIUMS[0], WEATHERS[0], t);
  ctx.fillStyle = 'rgba(5,12,8,0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARROW BAY SOCCER', 640, 92);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('GRAND SEASON — 16 CLUBS • 112 NAMED PLAYERS • 6 STADIUMS • 8 WEATHERS • 4 MODES • 36 ACHIEVEMENTS', 640, 128);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8d4';
  ctx.fillText('A full league season of 15 matchdays, an 8-club Grand Cup with medals, shootouts and quick matches — every club fictional, every name its own.', 640, 156);
  // club picker
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  const team = TEAMS[game.club];
  const st = teamStrength(team);
  const fiveForMenu = startingFive(team);
  const menuAttack = Math.round((fiveForMenu[3][3] + fiveForMenu[4][3]) / 2);
  ctx.fillText(`YOUR CLUB: ${team.name}  (attack ${menuAttack} · craft ${st.craft} · defence ${st.defence})`, 640, 204);
  button(330, 218, 130, 34, '◀ PREV CLUB', () => { game.club = (game.club + 15) % 16; }, { small: true });
  button(820, 218, 130, 34, 'NEXT CLUB ▶', () => { game.club = (game.club + 1) % 16; }, { small: true });
  ctx.fillStyle = team.kit;
  ctx.fillRect(600, 216, 80, 36);
  ctx.strokeStyle = team.trim; ctx.strokeRect(600, 216, 80, 36);
  // squad list
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#e8f5e9';
  const five = startingFive(team);
  ctx.fillText('Starting five: ' + five.map((p) => `${p[0]} (${p[1]})`).join('  ·  '), 640, 276);
  ctx.fillText('Full squad of seven named in the programme — substitutes score in the season simulator.', 640, 296);
  // modes
  MODES.forEach((mode, i) => {
    button(340, 322 + i * 52, 600, 42, `${mode.name} — ${mode.blurb}`, () => { game.mode = mode.id; }, { active: game.mode === mode.id, small: true });
  });
  // difficulty
  DIFFICULTIES.forEach((d, i) => {
    button(340 + i * 204, 540, 196, 38, d.name.toUpperCase(), () => { game.difficulty = i; }, { active: game.difficulty === i, small: true });
  });
  button(440, 596, 400, 52, '▶  KICK OFF', () => startMode(), {});
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`Achievement wall: ${unlocked.size} of ${ACHIEVEMENTS.length} earned · Stadiums visited ${playedStadiums.size}/6 · Weathers played ${playedWeathers.size}/8 · Move WASD · Pass X / right-click · Shoot Space / click · Sprint Shift · Mute M`, 640, 682);
}

function drawMatch(t, dt) {
  const m = game.match;
  drawPitch(ctx, game.stadium, game.weather, t);
  for (const p of m.players) drawPlayer(ctx, p, TEAMS[p.team === 0 ? game.club : m.opponentIdx], p === m.controlled, t);
  drawBall(ctx, m.ball, t);
  drawWeather(ctx, game.weather, t, rng);
  const left = MATCH_SECONDS - m.time;
  drawScoreboard(ctx, TEAMS[game.club], TEAMS[m.opponentIdx], m.score, left, m.half, m.modeLabel);
  ctx.fillStyle = 'rgba(8,14,10,0.78)';
  ctx.fillRect(190, 686, 900, 28);
  ctx.fillStyle = '#e8f5e9';
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(game.commentary, 640, 705);
  if (game.banner && game.bannerTime > 0) drawBanner(ctx, game.banner.big, game.banner.small);
  if (m.state === 'countdown') drawBanner(ctx, 'KICK OFF', `${TEAMS[game.club].name} vs ${TEAMS[m.opponentIdx].name} — ${game.stadium.name}, ${game.weather.name}`);
  if (m.state === 'halftime') drawBanner(ctx, 'HALF TIME', `${TEAMS[game.club].short} ${m.score[0]} — ${m.score[1]} ${TEAMS[m.opponentIdx].short}`);
}

function drawShootout(t) {
  const so = game.shootout;
  game.buttons = [];
  drawPitch(ctx, STADIUMS[0], WEATHERS[5], t);
  ctx.fillStyle = 'rgba(5,12,8,0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  // goal frame
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(340, 150, 600, 330);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.strokeRect(340, 150, 600, 330);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
  for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(340 + i * 200, 150); ctx.lineTo(340 + i * 200, 480); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(340, 315); ctx.lineTo(940, 315); ctx.stroke();
  // keeper
  ctx.fillStyle = TEAMS[so.turn === 0 ? so.opp : game.club].kit;
  ctx.beginPath(); ctx.arc(640, 330, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(640, 306, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`PENALTY SHOOTOUT — ${TEAMS[game.club].short} ${so.score[0]} — ${so.score[1]} ${TEAMS[so.opp].short}`, 640, 84);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(so.turn === 0 ? `Your kick — ${so.takerName()} walks up. CLICK a corner of the goal.` : `${so.takerName()} for ${TEAMS[so.opp].name} — CLICK where your keeper dives.`, 640, 118);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#e8f5e9';
  ctx.fillText(game.commentary, 640, 540);
  // kick history
  for (let s = 0; s < 2; s++) {
    for (let i = 0; i < Math.max(5, so.kicks[s].length); i++) {
      const k = so.kicks[s][i];
      ctx.fillStyle = k === 'scored' ? '#7ee787' : k ? '#ff7b72' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(520 + i * 26, 586 + s * 30, 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffffff'; ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(TEAMS[s === 0 ? game.club : so.opp].short, 500, 591 + s * 30);
  }
  if (game.banner && game.bannerTime > 0) drawBanner(ctx, game.banner.big, game.banner.small);
}

function drawTable(t) {
  game.buttons = [];
  drawPitch(ctx, STADIUMS[3], WEATHERS[0], t);
  ctx.fillStyle = 'rgba(5,12,8,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 34px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`MARROW BAY LEAGUE — AFTER MATCHDAY ${game.season.day} OF 15`, 640, 62);
  const sorted = sortedTable(game.season.table);
  ctx.font = '15px system-ui, sans-serif';
  sorted.forEach((row, i) => {
    const y = 104 + i * 33;
    const mine = row.club === game.club;
    if (mine) { ctx.fillStyle = 'rgba(255,210,62,0.22)'; ctx.fillRect(240, y - 19, 800, 28); }
    ctx.fillStyle = mine ? '#ffd23e' : '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(`${String(i + 1).padStart(2)}. ${TEAMS[row.club].name}`, 260, y);
    ctx.textAlign = 'right';
    ctx.fillText(`P${row.played}  W${row.won}  D${row.drawn}  L${row.lost}  ${row.gf}-${row.ga}  ${row.points} pts`, 1020, y);
  });
  button(440, 640, 400, 50, game.season.day >= 15 ? 'SEASON OVER — BACK TO MENU' : '▶  NEXT MATCHDAY', () => {
    if (game.season.day >= 15) game.screen = 'menu'; else playLeagueDay();
  }, {});
}

function drawBracket(t) {
  game.buttons = [];
  drawPitch(ctx, STADIUMS[5], WEATHERS[5], t);
  ctx.fillStyle = 'rgba(5,12,8,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 34px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('THE GRAND CUP — ROAD TO THE FINAL', 640, 64);
  const cup = game.cup;
  const col = (title, ties, x) => {
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(title, x, 120);
    ctx.font = '15px system-ui, sans-serif';
    ties.forEach(([h, a], i) => {
      ctx.fillStyle = h === game.club || a === game.club ? '#ffd23e' : '#cfe8d4';
      ctx.fillText(`${TEAMS[h].short} v ${TEAMS[a].short}`, x, 160 + i * 44);
    });
  };
  col('QUARTER-FINALS', cup.quarters, 250);
  if (cup.semis) col('SEMI-FINALS', cup.semis, 560);
  if (cup.final) col('THE FINAL', [cup.final], 850);
  if (cup.medals) {
    ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(`YOUR MEDAL: ${cup.medals.toUpperCase()}`, 640, 480);
  }
  const stage = cup.userStage;
  const label = stage === 'semi' ? '▶  PLAY SEMI-FINAL' : stage === 'final' ? '▶  PLAY THE FINAL' : stage === 'bronze' ? '▶  PLAY BRONZE MATCH' : 'BACK TO MENU';
  button(440, 560, 400, 50, label, () => {
    if (stage === 'semi') { const tie = cup.semis.find(([h, a]) => h === game.club || a === game.club); startMatch(tie[0] === game.club ? tie[1] : tie[0], 'GRAND CUP — SEMI-FINAL'); }
    else if (stage === 'final') startMatch(cup.final[0] === game.club ? cup.final[1] : cup.final[0], 'GRAND CUP — THE FINAL');
    else if (stage === 'bronze') startMatch(cup.bronze[0] === game.club ? cup.bronze[1] : cup.bronze[0], 'GRAND CUP — BRONZE MATCH');
    else game.screen = 'menu';
  }, {});
}

function drawEnd(t) {
  game.buttons = [];
  const m = game.match;
  drawPitch(ctx, game.stadium, game.weather, t);
  ctx.fillStyle = 'rgba(5,12,8,0.7)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 44px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(game.endInfo.title, 640, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`${TEAMS[game.club].name} ${m.score[0]} — ${m.score[1]} ${TEAMS[m.opponentIdx].name}`, 640, 200);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#e8f5e9';
  const minuteOf = (s) => Math.min(90, Math.floor((s.minute / MATCH_SECONDS) * 90) + 1);
  const homeScorers = m.scorers.filter((s) => s.player.team === 0).map((s) => `${s.player.row[0]} ${minuteOf(s)}'`).join(', ');
  const awayScorers = m.scorers.filter((s) => s.player.team === 1).map((s) => `${s.player.row[0]} ${minuteOf(s)}'`).join(', ');
  ctx.fillText(homeScorers ? `${TEAMS[game.club].short}: ${homeScorers}` : 'No home goals', 640, 232);
  ctx.fillText(awayScorers ? `${TEAMS[m.opponentIdx].short}: ${awayScorers}` : 'No away goals', 640, 256);
  ctx.fillText(`Shots ${m.stats[0].shots}-${m.stats[1].shots} · On target ${m.stats[0].onTarget}-${m.stats[1].onTarget} · Passes ${m.stats[0].passes}-${m.stats[1].passes} · Saves ${m.stats[0].saves}-${m.stats[1].saves}`, 640, 288);
  ctx.fillText(`${game.stadium.name} · ${game.weather.name} — ${game.weather.note}`, 640, 316);
  ctx.font = 'italic 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(game.endInfo.consequence, 640, 348);
  if (game.newBadges.length) {
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = '#7ee787';
    ctx.fillText(`New on the achievement wall: ${game.newBadges.join(' · ')}  (${unlocked.size}/${ACHIEVEMENTS.length})`, 640, 392);
  }
  const nextLabel = game.endInfo.next === 'table' ? '▶  SEE THE TABLE' : game.endInfo.next === 'bracket' ? '▶  SEE THE BRACKET' : '▶  BACK TO MENU';
  button(440, 450, 400, 52, nextLabel, () => { game.screen = game.endInfo.next === 'menu' ? 'menu' : game.endInfo.next; }, {});
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText(`Achievement wall: ${unlocked.size} of ${ACHIEVEMENTS.length} — hat-tricks, clean sheets, cup medals, storm wins and the rest are all still out there.`, 640, 560);
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const t = now / 1000;
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.bannerTime = Math.max(0, game.bannerTime - dt);
  game.crowdExcite = Math.max(0, game.crowdExcite - dt * 0.4);
  if (keys['m']) { keys['m'] = false; sound.toggleMute(); }
  if (keys['p'] && game.screen === 'match') { keys['p'] = false; game.paused = !game.paused; }
  if (game.screen === 'menu') drawMenu(t);
  else if (game.screen === 'match' && game.match) {
    const input = readInput();
    const steps = Math.max(1, Math.round(dt / (1 / 60)));
    if (!game.paused) for (let i = 0; i < steps; i++) game.match.update(1 / 60, input);
    drawMatch(t, dt);
    if (game.paused) drawBanner(ctx, 'PAUSED', 'Press P to play on');
  } else if (game.screen === 'shootout') drawShootout(t);
  else if (game.screen === 'table') drawTable(t);
  else if (game.screen === 'bracket') drawBracket(t);
  else if (game.screen === 'end') drawEnd(t);
  requestAnimationFrame(frame);
}

// ---------- deterministic screenshot views ----------
function demoInput(m) {
  const c = m.controlled;
  if (!c) return {};
  const ball = m.ball;
  if (ball.owner === c) {
    const gx = m.attackDir(0) === 1 ? 1230 : 50;
    return { moveX: Math.sign(gx - c.x), moveY: Math.sign(360 - c.y) * 0.4, sprint: true,
      shootPressed: Math.abs(gx - c.x) < 260, passPressed: rng() < 0.02, aimX: gx, aimY: 360 };
  }
  return { moveX: Math.sign(ball.x - c.x), moveY: Math.sign(ball.y - c.y), sprint: true };
}

function shotSetup() {
  const shot = params.get('shot');
  if (!shot) return;
  if (shot === 'start') { game.screen = 'menu'; return; }
  if (shot === 'play' || shot === 'end') {
    startMatch(7, shot === 'play' ? 'LEAGUE — MATCHDAY 6 OF 15' : 'GRAND CUP — THE FINAL');
    const m = game.match;
    // a clear evening at the Arena for the stills, whatever the draw said
    game.stadium = STADIUMS[0];
    game.weather = WEATHERS[0];
    m.weather = WEATHERS[0];
    if (shot === 'play') {
      for (let i = 0; i < 47 * 60 && m.state !== 'fulltime'; i++) m.update(1 / 60, demoInput(m));
      let guard = 0;
      while (m.state !== 'play' && guard++ < 3000) m.update(1 / 60, demoInput(m));
      for (let i = 0; i < 45; i++) m.update(1 / 60, demoInput(m));
      game.bannerTime = 0;
      game.crowdExcite = 0;
      game.screen = 'match';
    } else {
      let guard = 0;
      while (m.state !== 'fulltime' && guard++ < 60 * 600) m.update(1 / 60, demoInput(m));
      // the fulltime event has already moved us to the end screen
    }
    return;
  }
  if (shot === 'shootout') {
    game.shootout = new Shootout(TEAMS[0], TEAMS[7], rng);
    game.shootout.opp = 7;
    const so = game.shootout;
    for (let i = 0; i < 6 && !so.over; i++) so.kick(Math.floor(rng() * 6), Math.floor(rng() * 6), 80);
    game.commentary = line(rng, SHOOTOUT_LINES, { scorer: so.takerName(), team: TEAMS[game.club].name });
    game.screen = 'shootout';
    return;
  }
  if (shot === 'league') {
    game.season = { table: blankTable(), fixtures: buildFixtures(), day: 0, streak: 0 };
    for (let d = 0; d < 5; d++) { simulateRound(rng, game.season.table, game.season.fixtures[d], null, null); game.season.day++; }
    game.screen = 'table';
    return;
  }
  game.screen = 'menu';
}

shotSetup();
requestAnimationFrame(frame);
