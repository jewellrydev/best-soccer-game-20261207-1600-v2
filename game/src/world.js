// The world around the pitch: six stadiums with their own grass and crowd,
// eight weather conditions that genuinely change how the ball travels, three
// difficulty levels that change the opposition, and the pitch geometry every
// module agrees on.
export const STEP = 1 / 60;
export const MATCH_SECONDS = 120;
export const HALF_SECONDS = MATCH_SECONDS / 2;
export const BEST_KEY = 'marrow-bay-grand-season-best';

export const PITCH = {
  width: 1180,
  height: 660,
  marginX: 50,
  marginY: 30,
  goalDepth: 34,
  goalHalf: 78,
  centreCircle: 92,
  penaltyDepth: 150,
  penaltyHalf: 190,
  sixYardDepth: 52,
  sixYardHalf: 96,
  spotFromGoal: 104,
};

export const STADIUMS = [
  { name: 'Marrow Bay Arena', town: 'Marrow Bay', grass: '#3da35d', stripe: '#359452', crowd: ['#e4572e', '#ffd23e', '#f2f6f8', '#1e7fbf'], note: 'Harbour-side, 21,400 seats, gulls on the roof' },
  { name: 'Ember Dome', town: 'Emberfield', grass: '#2f8f4e', stripe: '#2a7f45', crowd: ['#ff8a65', '#ffe082', '#ffffff', '#ef5350'], note: 'A glass roof and the loudest drum in the league' },
  { name: 'Highland Bowl', town: 'High Brae', grass: '#4caf50', stripe: '#43a047', crowd: ['#ce93d8', '#fff176', '#e1bee7', '#ffffff'], note: 'Cut into the hill; the wind picks a side at kickoff' },
  { name: 'The Quarry Pit', town: 'Quarry Town', grass: '#558b2f', stripe: '#4c7c29', crowd: ['#ffb74d', '#4e342e', '#ffe0b2', '#8d6e63'], note: 'Stone terraces, dust on dry days, echoes for free' },
  { name: 'Lantern Pier Bowl', town: 'Lantern Pier', grass: '#388e3c', stripe: '#317d34', crowd: ['#ffb300', '#37474f', '#fff8e1', '#ff7043'], note: 'Lamplighters ring the stand; ferries toot at goals' },
  { name: 'Anchor Bay Colosseum', town: 'Anchor Bay', grass: '#43a047', stripe: '#3b8c3e', crowd: ['#37474f', '#ffab40', '#eceff1', '#1565c0'], note: 'The biggest bowl in the bay: 38,900 and a ship bell' },
];

// friction: how fast a rolling ball dies (per second). skid: extra slide on
// a pass. gust: sideways push. murk: how much fog/snow dims the far touchline.
export const WEATHERS = [
  { name: 'Clear', rain: 0, snow: 0, fog: 0, night: false, friction: 0.62, skid: 1.0, gust: 0, note: 'A kind evening. The ball does what it is told.' },
  { name: 'Rain', rain: 1, snow: 0, fog: 0.12, night: false, friction: 0.38, skid: 1.35, gust: 0, note: 'Through balls skid on. Keepers spill the greasy ones.' },
  { name: 'Storm', rain: 2, snow: 0, fog: 0.2, night: true, friction: 0.34, skid: 1.5, gust: 26, note: 'Sheets of rain and a crosswind that bends long balls.' },
  { name: 'Fog', rain: 0, snow: 0, fog: 0.6, night: false, friction: 0.6, skid: 1.0, gust: 0, note: 'The far goal is a rumour until you are on top of it.' },
  { name: 'Snow', rain: 0, snow: 1, fog: 0.25, night: false, friction: 0.85, skid: 0.8, gust: 6, note: 'The ball checks up dead in the drifts. Short passes only.' },
  { name: 'Night Floodlights', rain: 0, snow: 0, fog: 0.08, night: true, friction: 0.62, skid: 1.0, gust: 0, note: 'Under the lamps, with the moths and the harbour mist.' },
  { name: 'Heatwave', rain: 0, snow: 0, fog: 0, night: false, friction: 0.66, skid: 0.95, gust: 0, note: 'Stamina drains a third faster. Substitutes earn their keep.' },
  { name: 'Wind Gale', rain: 0, snow: 0, fog: 0.05, night: false, friction: 0.6, skid: 1.05, gust: 44, note: 'Goal kicks hold up in the air; driven shots swerve late.' },
];

export const DIFFICULTIES = [
  { id: 'amateur', name: 'Amateur', aiSpeed: 0.88, aiBrain: 0.8, aiShot: 0.82, note: 'The opposition jogs, and thinks about it first.' },
  { id: 'pro', name: 'Professional', aiSpeed: 1.0, aiBrain: 1.0, aiShot: 1.0, note: 'An honest league side: presses, passes, punishes.' },
  { id: 'legend', name: 'Legend', aiSpeed: 1.1, aiBrain: 1.18, aiShot: 1.12, note: 'They read the pass before you play it. Good luck.' },
];

export const MODES = [
  { id: 'quick', name: 'Quick Match', blurb: 'One 2-minute match against any of the 16 clubs.' },
  { id: 'shootout', name: 'Penalty Shootout', blurb: 'Five kicks each from the spot, then sudden death.' },
  { id: 'cup', name: 'Grand Cup', blurb: 'An 8-club knockout: quarter-final, semi-final, final, medals.' },
  { id: 'league', name: 'League Season', blurb: 'All 16 clubs, 15 matchdays, a full table — lift the Anchor Trophy.' },
];

export function stadiumByName(name) {
  return STADIUMS.find((s) => s.name === name) || STADIUMS[0];
}
