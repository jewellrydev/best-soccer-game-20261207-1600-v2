// The voice of the Marrow Bay tannoy: banks of commentary lines the engine
// draws from as the match turns. {scorer}, {team}, {opp}, {minute} and
// {score} are filled in by the caller, so a line always names the player who
// actually did the thing.
export const KICKOFF_LINES = [
  'And we are under way at {stadium} — {team} against {opp}, {weather} overhead.',
  'The whistle goes at {stadium}. {team} in their colours, {opp} facing them.',
  '{team} kick off against {opp}. Fifteen other clubs are watching this one.',
];

export const GOAL_LINES = [
  'GOAL! {scorer} buries it for {team}! The {stadium} crowd comes off its seats!',
  'IT IS IN! {scorer} finds the corner — {team} score, and the away end goes quiet.',
  '{scorer} SCORES for {team}! A finish worth the ferry fare alone!',
  'GOAL TO {team}! {scorer} wheels away, shirt over his head, into the noise!',
];

export const SAVE_LINES = [
  'SAVED! The keeper gets a strong hand to the {scorer} effort!',
  'Turned away! {scorer} cannot believe the keeper reached that.',
  'Off the keeper\'s gloves and behind — {team} keep knocking.',
];

export const MISS_LINES = [
  '{scorer} drags it wide — the crowd groans as one.',
  'Over the bar from {scorer}! The keeper had it covered, mostly.',
  '{scorer} side-foots it past the post. A let-off for {opp}.',
];

export const TACKLE_LINES = [
  'A crunching tackle stops {team} in their tracks!',
  'Won back cleanly — {opp} were building something there.',
  'The ball is nicked away at the last moment. Fine defending.',
];

export const HALFTIME_LINES = [
  'Half time at {stadium}: {score}. Fifteen minutes to change a season.',
  'The whistle for the break: {score}. The managers earn their money now.',
];

export const FULLTIME_LINES = [
  'FULL TIME at {stadium}: {score}. Handshakes, songs, and the table updated.',
  'That is the last kick: {score}. The {stadium} crowd applauds both sides off.',
];

export const SHOOTOUT_LINES = [
  '{scorer} steps up for {team}…',
  'Twelve yards, one keeper, and {scorer} with the walk.',
  'The crowd holds its breath for {scorer} of {team}.',
];

export const CROWD_NOISE = ['ooh', 'aah', 'sing', 'clap', 'drum', 'chant'];

export const DERBY_LINES = [
  'It is the Bay Derby — Mariners against Anchor Bay — and the harbour is split down the middle.',
  'Derby day. The ferry crews have painted their boats for this one.',
];

export function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (whole, key) => (values[key] !== undefined ? String(values[key]) : whole));
}

export function line(rng, bank, values) {
  return fill(bank[Math.floor(rng() * bank.length)], values);
}
