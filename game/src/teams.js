// The sixteen fictional clubs of the Marrow Bay Grand Season. Every club has
// a named seven-player squad: a keeper, two defenders, two midfielders and
// two forwards, each rated for pace, shooting, passing, tackling and stamina.
// Ratings are honest numbers the engine reads — a strong squad really is
// quicker to the ball and surer in front of goal than a weak one.
// Player row: [name, role, pace, shot, pass, tackle, stamina], ratings 40-99.
export const ROLE_ORDER = ['GK', 'DF', 'DF', 'MF', 'MF', 'FW', 'FW'];

export const TEAMS = [
  { name: 'Marrow Bay Mariners', short: 'MAR', kit: '#1e7fbf', shorts: '#0d3a5c', trim: '#ffd23e', players: [
    ['Tomasz Rydel', 'GK', 44, 12, 58, 61, 70], ['Branko Illic', 'DF', 58, 30, 55, 84, 78], ['Casper Vane', 'DF', 61, 34, 60, 81, 74],
    ['Yusuf Adeyemi', 'MF', 74, 62, 86, 55, 82], ['Lorenzo Pica', 'MF', 79, 71, 82, 48, 77], ['Stellan Roos', 'FW', 88, 90, 70, 30, 80],
    ['Mateo Quispe', 'FW', 84, 85, 74, 26, 72] ] },
  { name: 'Ember Foxes', short: 'EMB', kit: '#e4572e', shorts: '#571f0c', trim: '#2b2b2b', players: [
    ['Ondrej Kral', 'GK', 42, 10, 52, 58, 68], ['Felix Marchetti', 'DF', 63, 28, 52, 79, 80], ['Dario Fuentes', 'DF', 57, 31, 57, 83, 76],
    ['Kenji Watanabe', 'MF', 81, 66, 84, 50, 85], ['Ruben Salas', 'MF', 76, 74, 78, 44, 74], ['Ilya Sorokin', 'FW', 91, 87, 66, 24, 78],
    ['Tobias Lindqvist', 'FW', 83, 82, 71, 28, 75] ] },
  { name: 'Harbor Gulls', short: 'HAR', kit: '#f4f4f4', shorts: '#274156', trim: '#e4572e', players: [
    ['Piotr Wozniak', 'GK', 46, 14, 60, 64, 72], ['Hamish Croll', 'DF', 55, 26, 50, 80, 82], ['Viktor Petrov', 'DF', 60, 29, 54, 85, 79],
    ['Sander Vos', 'MF', 72, 58, 80, 58, 80], ['Emeka Obi', 'MF', 78, 68, 76, 52, 83], ['Callum Reyes', 'FW', 85, 83, 68, 27, 76],
    ['Joris van Dam', 'FW', 80, 79, 72, 31, 71] ] },
  { name: 'Ironwood Owls', short: 'IRO', kit: '#5b4a8a', shorts: '#241a3f', trim: '#c9a227', players: [
    ['Andras Nagy', 'GK', 43, 11, 55, 60, 69], ['Silas Thorne', 'DF', 59, 33, 58, 86, 77], ['Gregor Hale', 'DF', 56, 27, 51, 82, 84],
    ['Nikolai Brandt', 'MF', 70, 60, 83, 56, 79], ['Owain Pritchard', 'MF', 75, 70, 79, 47, 76], ['Dmitri Kovalenko', 'FW', 86, 88, 64, 25, 73],
    ['Finn Okafor', 'FW', 82, 80, 69, 29, 78] ] },
  { name: 'Copper City Comets', short: 'COP', kit: '#b87333', shorts: '#4a2c10', trim: '#f1fa8c', players: [
    ['Radoslav Matic', 'GK', 45, 13, 57, 62, 71], ['Hugo Almeida', 'DF', 62, 32, 56, 78, 75], ['Stefan Radu', 'DF', 58, 30, 53, 84, 81],
    ['Alvaro Quintana', 'MF', 77, 64, 85, 51, 81], ['Marcus Bell', 'MF', 73, 72, 77, 49, 75], ['Zoran Petric', 'FW', 89, 86, 67, 23, 79],
    ['Elias Brandt', 'FW', 84, 81, 73, 27, 74] ] },
  { name: 'Juniper Wolves', short: 'JUN', kit: '#2e7d32', shorts: '#123d16', trim: '#ffca28', players: [
    ['Wojciech Zielinski', 'GK', 41, 10, 50, 57, 67], ['Barnaby Cole', 'DF', 57, 25, 49, 81, 83], ['Tomasz Krol', 'DF', 61, 35, 59, 79, 76],
    ['Idris Kamara', 'MF', 80, 63, 81, 54, 84], ['Pavel Novak', 'MF', 74, 69, 80, 46, 78], ['Henrik Dahl', 'FW', 87, 84, 65, 26, 77],
    ['Samuel Adeleke', 'FW', 83, 82, 70, 30, 73] ] },
  { name: 'Saltwater Sharks', short: 'SAL', kit: '#0d47a1', shorts: '#062650', trim: '#ff7043', players: [
    ['Kristof Werner', 'GK', 47, 15, 61, 65, 73], ['Rodrigo Paz', 'DF', 60, 31, 55, 83, 78], ['Antoine Mercier', 'DF', 58, 28, 52, 80, 80],
    ['Dario Bellini', 'MF', 76, 65, 84, 50, 82], ['Kofi Mensah', 'MF', 79, 71, 78, 45, 79], ['Vlad Tepes', 'FW', 90, 89, 68, 22, 76],
    ['Rasmus Holm', 'FW', 82, 83, 72, 28, 75] ] },
  { name: 'Highland Falcons', short: 'HIG', kit: '#8e24aa', shorts: '#3c0f49', trim: '#ffd54f', players: [
    ['Lazar Jovanovic', 'GK', 44, 12, 54, 59, 70], ['Dougal Fraser', 'DF', 56, 29, 54, 82, 81], ['Milan Horvat', 'DF', 59, 33, 57, 81, 77],
    ['Teodoro Lima', 'MF', 73, 61, 82, 53, 80], ['Bartosz Lis', 'MF', 77, 73, 76, 48, 76], ['Angus McRae', 'FW', 85, 85, 66, 26, 78],
    ['Ciro Benassi', 'FW', 84, 80, 71, 29, 74] ] },
  { name: 'Lantern Pier Athletic', short: 'LAN', kit: '#ffb300', shorts: '#5c3d00', trim: '#37474f', players: [
    ['Stefan Kovac', 'GK', 43, 11, 53, 58, 69], ['Percy Aldous', 'DF', 58, 27, 51, 80, 79], ['Ignacio Vidal', 'DF', 60, 30, 56, 78, 75],
    ['Rory Delaney', 'MF', 75, 62, 79, 52, 81], ['Casimir Rutkowski', 'MF', 72, 67, 77, 50, 77], ['Otto Lindgren', 'FW', 86, 82, 64, 25, 76],
    ['Basil Thornton', 'FW', 81, 78, 70, 28, 72] ] },
  { name: 'Gull Rock Rovers', short: 'ROC', kit: '#00838f', shorts: '#00363b', trim: '#ffecb3', players: [
    ['Damian Krol', 'GK', 45, 13, 56, 61, 70], ['Wilfred Boone', 'DF', 57, 26, 50, 79, 82], ['Tariq Aziz', 'DF', 61, 34, 58, 82, 76],
    ['Leandro Braga', 'MF', 78, 64, 83, 49, 80], ['Nils Bergstrom', 'MF', 74, 70, 75, 47, 78], ['Gideon Marsh', 'FW', 88, 84, 66, 24, 77],
    ['Emil Kovac', 'FW', 83, 79, 69, 27, 74] ] },
  { name: 'Tidewater United', short: 'TID', kit: '#c62828', shorts: '#5e0f0f', trim: '#ffffff', players: [
    ['Bogdan Iliescu', 'GK', 46, 14, 59, 63, 72], ['Reginald Pye', 'DF', 59, 30, 53, 81, 78], ['Osman Demir', 'DF', 57, 28, 52, 84, 80],
    ['Ferdinand Kraus', 'MF', 76, 63, 85, 51, 83], ['Amara Diallo', 'MF', 80, 72, 79, 46, 79], ['Cornelius Voss', 'FW', 87, 88, 67, 25, 75],
    ['Leopold Grimm', 'FW', 82, 81, 71, 29, 73] ] },
  { name: 'Quarry Town Miners', short: 'QUA', kit: '#4e342e', shorts: '#211512', trim: '#ffb74d', players: [
    ['Stanislaw Piotrowski', 'GK', 42, 10, 51, 58, 74], ['Ambrose Flint', 'DF', 56, 32, 48, 87, 85], ['Bruno Carvalho', 'DF', 58, 29, 50, 85, 83],
    ['Kazimir Nowak', 'MF', 71, 57, 76, 57, 82], ['Terrence Boyle', 'MF', 73, 66, 74, 52, 80], ['Silvester Kane', 'FW', 84, 83, 62, 28, 76],
    ['Horace Pemberton', 'FW', 79, 76, 68, 31, 72] ] },
  { name: 'Beacon Hill Wanderers', short: 'BEA', kit: '#f9a825', shorts: '#6d4c00', trim: '#1a237e', players: [
    ['Aurel Popescu', 'GK', 44, 12, 55, 60, 71], ['Nathaniel Crowe', 'DF', 58, 28, 52, 80, 77], ['Vasil Dimitrov', 'DF', 60, 31, 55, 79, 79],
    ['Sebastian Moreau', 'MF', 77, 65, 84, 50, 81], ['Jeremiah Holt', 'MF', 75, 71, 78, 48, 77], ['Maximilian Roth', 'FW', 88, 86, 65, 26, 78],
    ['Thaddeus Crane', 'FW', 83, 80, 70, 28, 75] ] },
  { name: 'Stormbreak Sailors', short: 'STO', kit: '#1565c0', shorts: '#0a2f59', trim: '#80d8ff', players: [
    ['Gunnar Solberg', 'GK', 45, 13, 57, 62, 70], ['Bartholomew Reed', 'DF', 59, 29, 54, 82, 78], ['Cyprian Zawadzki', 'DF', 57, 27, 51, 81, 81],
    ['Alistair Fenwick', 'MF', 74, 62, 81, 53, 80], ['Renato Silva', 'MF', 78, 69, 77, 47, 79], ['Sigurd Haugen', 'FW', 86, 85, 66, 25, 77],
    ['Benedict Marsh', 'FW', 84, 82, 69, 27, 74] ] },
  { name: 'Kelp Forest Rangers', short: 'KEL', kit: '#00695c', shorts: '#002b25', trim: '#a7ffeb', players: [
    ['Ebenezer Moss', 'GK', 43, 11, 52, 59, 69], ['Fergus McAllister', 'DF', 58, 30, 53, 81, 80], ['Octavio Herrera', 'DF', 60, 33, 57, 80, 76],
    ['Wilhelm Brandt', 'MF', 75, 63, 82, 51, 82], ['Desmond Oyelaran', 'MF', 77, 70, 76, 49, 78], ['Augustus Vale', 'FW', 87, 84, 65, 26, 76],
    ['Percival Quinn', 'FW', 82, 79, 71, 28, 73] ] },
  { name: 'Anchor Bay Athletic', short: 'ANC', kit: '#37474f', shorts: '#141c20', trim: '#ffab40', players: [
    ['Lech Walczak', 'GK', 44, 12, 54, 60, 70], ['Montgomery Hale', 'DF', 57, 28, 51, 82, 79], ['Dragan Stojanovic', 'DF', 61, 32, 56, 83, 77],
    ['Cornell Whitaker', 'MF', 76, 64, 83, 50, 81], ['Anselmo Ribeiro', 'MF', 74, 68, 77, 48, 78], ['Bartholomew Kane', 'FW', 88, 87, 66, 24, 77],
    ['Reginald Vane', 'FW', 83, 81, 70, 29, 74] ] },
];

// The five who start: keeper, both defenders, the first midfielder, the
// first forward. The other two are named substitutes the season simulator
// credits with goals when a starter tires.
export function startingFive(team) {
  const byRole = { GK: [], DF: [], MF: [], FW: [] };
  for (const row of team.players) byRole[row[1]].push(row);
  return [byRole.GK[0], byRole.DF[0], byRole.DF[1], byRole.MF[0], byRole.FW[0]];
}

export function teamStrength(team) {
  const five = startingFive(team);
  const mean = (idx) => five.reduce((sum, row) => sum + row[idx], 0) / five.length;
  return { attack: Math.round(mean(3)), craft: Math.round(mean(4)), defence: Math.round(mean(5)) };
}

export function clubIndexByShort(short) {
  return TEAMS.findIndex((team) => team.short === short);
}
