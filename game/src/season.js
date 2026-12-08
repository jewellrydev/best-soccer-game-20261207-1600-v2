// Season and cup bookkeeping: a sixteen-club league table over fifteen
// matchdays, simulated results for the fourteen clubs you are not watching,
// and an eight-club knockout bracket for the Grand Cup.
import { TEAMS, teamStrength } from './teams.js';
import { range } from './random.js';

export function blankTable() {
  return TEAMS.map((team, i) => ({ club: i, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0 }));
}

export function applyResult(table, home, away, homeGoals, awayGoals) {
  const h = table[home]; const a = table[away];
  h.played++; a.played++;
  h.gf += homeGoals; h.ga += awayGoals;
  a.gf += awayGoals; a.ga += homeGoals;
  if (homeGoals > awayGoals) { h.won++; a.lost++; h.points += 3; }
  else if (homeGoals < awayGoals) { a.won++; h.lost++; a.points += 3; }
  else { h.drawn++; a.drawn++; h.points++; a.points++; }
}

export function sortedTable(table) {
  return table.slice().sort((x, y) =>
    y.points - x.points || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf || x.club - y.club);
}

// Fixtures: the classic rotation — fix club 0, rotate the other fifteen
// around it; fifteen rounds, eight matches a round, every pair meeting once.
export function buildFixtures() {
  const n = TEAMS.length;
  let ring = TEAMS.map((_, i) => i);
  const rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const round = [];
    for (let i = 0; i < n / 2; i++) round.push([ring[i], ring[n - 1 - i]]);
    rounds.push(round);
    ring = [ring[0], ring[n - 1], ...ring.slice(1, n - 1)];
  }
  return rounds;
}

// A plausible scoreline between two clubs, weighted by their real ratings.
export function simulateMatch(rng, home, away) {
  const hs = teamStrength(TEAMS[home]);
  const as = teamStrength(TEAMS[away]);
  const homeGoals = Math.max(0, Math.round(range(rng, -0.6, 2.2) + (hs.attack - as.defence) / 22));
  const awayGoals = Math.max(0, Math.round(range(rng, -0.7, 1.9) + (as.attack - hs.defence) / 22));
  return [homeGoals, awayGoals];
}

export function simulateRound(rng, table, fixtures, exceptClub, userResult) {
  for (const [h, a] of fixtures) {
    if (exceptClub !== null && (h === exceptClub || a === exceptClub)) {
      if (userResult && ((h === exceptClub) || (a === exceptClub))) {
        applyResult(table, h, a, userResult[h === exceptClub ? 0 : 1], userResult[h === exceptClub ? 1 : 0]);
      }
      continue;
    }
    const [hg, ag] = simulateMatch(rng, h, a);
    applyResult(table, h, a, hg, ag);
  }
}

// The Grand Cup: eight clubs drawn into quarter-finals. The user's path is
// played live; the other ties are settled by the simulator (and a shootout
// coin when level).
export function cupDraw(rng, userClub) {
  const others = TEAMS.map((_, i) => i).filter((i) => i !== userClub);
  const drawn = [];
  const pool = others.slice();
  for (let i = 0; i < 7; i++) drawn.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  const clubs = [userClub, ...drawn];
  return {
    clubs,
    quarters: [[clubs[0], clubs[1]], [clubs[2], clubs[3]], [clubs[4], clubs[5]], [clubs[6], clubs[7]]],
    semis: null, final: null, bronze: null,
    userStage: 'quarter', // quarter, semi, bronze, final, out, won
    medals: null,
  };
}

export function settleCupTie(rng, home, away) {
  const [hg, ag] = simulateMatch(rng, home, away);
  if (hg !== ag) return { home, away, hg, ag, winner: hg > ag ? home : away, pens: null };
  const winner = rng() < 0.5 ? home : away;
  return { home, away, hg, ag, winner, pens: winner === home ? '4-2' : '2-4' };
}
