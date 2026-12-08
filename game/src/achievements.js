// Thirty-six achievements the Grand Season keeps on the clubhouse wall.
// Each has a plain test the match and season engines report against, so the
// wall fills up only with things that actually happened on the pitch.
export const ACHIEVEMENTS = [
  { id: 'first-goal', name: 'First Coat of Paint', test: 'Score your first goal' },
  { id: 'hat-trick', name: 'Hat-Trick Hero', test: 'One player scores three in a match' },
  { id: 'brace', name: 'Double Trouble', test: 'One player scores twice in a match' },
  { id: 'clean-sheet', name: 'Harbour Wall', test: 'Win without conceding' },
  { id: 'comeback', name: 'Tide Turner', test: 'Win after trailing by two' },
  { id: 'rout', name: 'Five-Star Rout', test: 'Score five in one match' },
  { id: 'last-gasp', name: 'Ninety-Second Heartbreak', test: 'Score the winner in the last 10 seconds' },
  { id: 'keeper-scores', name: 'Keeper Up For It', test: 'Your goalkeeper makes three saves in a match' },
  { id: 'woodwork', name: 'Off The Paintwork', test: 'Hit the post or bar' },
  { id: 'perfect-pens', name: 'Five From Five', test: 'Score all five shootout kicks' },
  { id: 'pen-hero', name: 'Spot-Kick Wall', test: 'Your keeper saves two shootout kicks' },
  { id: 'sudden-death', name: 'Sudden Death Survivor', test: 'Win a shootout in sudden death' },
  { id: 'cup-quarter', name: 'Cup Quarter-Finalist', test: 'Reach the Grand Cup semi-finals' },
  { id: 'cup-final', name: 'Cup Finalist', test: 'Reach the Grand Cup final' },
  { id: 'cup-winner', name: 'Grand Cup Winner', test: 'Lift the Grand Cup' },
  { id: 'bronze', name: 'Bronze In The Bay', test: 'Win the Grand Cup bronze match' },
  { id: 'league-win', name: 'First Three Points', test: 'Win a league match' },
  { id: 'league-streak', name: 'Five On The Bounce', test: 'Win five league matches in a row' },
  { id: 'top-of-table', name: 'Top Of The Pile', test: 'Sit first in the league table' },
  { id: 'champion', name: 'Anchor Trophy Champion', test: 'Finish the season first of sixteen' },
  { id: 'top-four', name: 'Harbour Lights Finish', test: 'Finish the season in the top four' },
  { id: 'giant-killer', name: 'Giant Killer', test: 'Beat a club rated 8+ stronger' },
  { id: 'derby', name: 'Bay Derby Winner', test: 'Beat Anchor Bay Athletic with Marrow Bay, or the reverse' },
  { id: 'storm-game', name: 'Storm Chaser', test: 'Win a match in Storm weather' },
  { id: 'snow-game', name: 'Snow Boots', test: 'Win a match in Snow' },
  { id: 'fog-game', name: 'Fog Navigator', test: 'Win a match in Fog' },
  { id: 'gale-game', name: 'Against The Gale', test: 'Win a match in Wind Gale' },
  { id: 'all-stadiums', name: 'Six Grounds Tour', test: 'Play at all six stadiums' },
  { id: 'all-weathers', name: 'Weatherman', test: 'Play in all eight weather conditions' },
  { id: 'legend-win', name: 'Legend Slayer', test: 'Win a match on Legend difficulty' },
  { id: 'amateur-cruise', name: 'Sunday Stroll', test: 'Win by four or more on any difficulty' },
  { id: 'pass-master', name: 'Thirty Passes', test: 'Complete thirty passes in one match' },
  { id: 'possession', name: 'Keep Ball', test: 'Hold 65% possession in a match' },
  { id: 'iron-defence', name: 'Three Sheets', test: 'Three clean sheets in one season or cup run' },
  { id: 'marathon', name: 'Full Season Ticket', test: 'Play all fifteen league matchdays' },
  { id: 'sharpshooter', name: 'Ten On Target', test: 'Put ten shots on target in one match' },
];

export const ACHIEVEMENT_KEY = 'marrow-bay-grand-season-achievements';

export function loadUnlocked(storage) {
  try {
    const raw = storage.getItem(ACHIEVEMENT_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(list) ? list : []);
  } catch {
    return new Set();
  }
}

export function unlock(storage, unlocked, id) {
  if (unlocked.has(id)) return null;
  const found = ACHIEVEMENTS.find((a) => a.id === id);
  if (!found) return null;
  unlocked.add(id);
  try { storage.setItem(ACHIEVEMENT_KEY, JSON.stringify([...unlocked])); } catch { /* private mode */ }
  return found;
}

export function wallProgress(unlocked) {
  return `${unlocked.size} of ${ACHIEVEMENTS.length} achievements on the clubhouse wall`;
}
