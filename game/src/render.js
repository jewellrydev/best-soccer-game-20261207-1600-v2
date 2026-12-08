// Everything the player sees: the striped pitch with its markings, both
// goals, twenty-two boots' worth of five-a-side players in readable kits,
// a ball with a shadow, weather you can see, a crowd that jumps when the
// ball crosses the line, and the scoreboard with the clock.
import { PITCH } from './world.js';

const W = 1280;
const H = 720;
const LEFT = PITCH.marginX;
const RIGHT = PITCH.marginX + PITCH.width;
const TOP = PITCH.marginY;
const BOTTOM = PITCH.marginY + PITCH.height;
const MID_Y = TOP + PITCH.height / 2;
const MID_X = (LEFT + RIGHT) / 2;

export function drawPitch(ctx, stadium, weather, t) {
  ctx.fillStyle = '#20301f';
  ctx.fillRect(0, 0, W, H);
  drawCrowd(ctx, stadium, t, 0);
  // striped grass
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? stadium.grass : stadium.stripe;
    ctx.fillRect(LEFT + (PITCH.width / 12) * i, TOP, PITCH.width / 12, PITCH.height);
  }
  if (weather.snow) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(LEFT, TOP, PITCH.width, PITCH.height); }
  if (weather.night) { ctx.fillStyle = 'rgba(6,10,40,0.18)'; ctx.fillRect(0, 0, W, H); }
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(LEFT, TOP, PITCH.width, PITCH.height);
  ctx.beginPath(); ctx.moveTo(MID_X, TOP); ctx.lineTo(MID_X, BOTTOM); ctx.stroke();
  ctx.beginPath(); ctx.arc(MID_X, MID_Y, PITCH.centreCircle, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(MID_X, MID_Y, 4, 0, Math.PI * 2); ctx.fill();
  for (const dir of [-1, 1]) {
    const gx = dir < 0 ? LEFT : RIGHT;
    const bx = dir < 0 ? LEFT : RIGHT - PITCH.penaltyDepth;
    ctx.strokeRect(bx, MID_Y - PITCH.penaltyHalf, PITCH.penaltyDepth, PITCH.penaltyHalf * 2);
    const sx = dir < 0 ? LEFT : RIGHT - PITCH.sixYardDepth;
    ctx.strokeRect(sx, MID_Y - PITCH.sixYardHalf, PITCH.sixYardDepth, PITCH.sixYardHalf * 2);
    const spotX = dir < 0 ? LEFT + PITCH.spotFromGoal : RIGHT - PITCH.spotFromGoal;
    ctx.beginPath(); ctx.arc(spotX, MID_Y, 4, 0, Math.PI * 2); ctx.fill();
    // the goal itself
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    const goalX = dir < 0 ? LEFT - PITCH.goalDepth : RIGHT;
    ctx.fillRect(goalX, MID_Y - PITCH.goalHalf, PITCH.goalDepth, PITCH.goalHalf * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    ctx.strokeRect(goalX, MID_Y - PITCH.goalHalf, PITCH.goalDepth, PITCH.goalHalf * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3;
  }
}

export function drawCrowd(ctx, stadium, t, excitement) {
  // two banks of dots above and below the pitch that bounce when excited
  let n = 0;
  for (let x = 14; x < W - 10; x += 13) {
    for (let row = 0; row < 2; row++) {
      for (const yBase of [6, H - 22]) {
        const bounce = excitement > 0 ? Math.abs(Math.sin(t * 9 + n)) * 5 * excitement : Math.sin(t * 1.4 + n) * 0.8;
        ctx.fillStyle = stadium.crowd[n % stadium.crowd.length];
        ctx.beginPath();
        ctx.arc(x, yBase + row * 11 - bounce, 3.4, 0, Math.PI * 2);
        ctx.fill();
        n++;
      }
    }
  }
}

export function drawPlayer(ctx, p, team, isControlled, t) {
  const bob = Math.sin(t * 10 + p.x * 0.05) * 1.2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 13, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  if (isControlled) {
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y + bob, 17, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = team.kit;
  ctx.beginPath(); ctx.arc(p.x, p.y + bob, 11.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = team.shorts;
  ctx.fillRect(p.x - 11.5, p.y + bob + 3, 23, 6);
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(p.x, p.y + bob - 4, 5.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = team.trim;
  ctx.fillRect(p.x - 11.5, p.y + bob - 1, 23, 3);
  // stamina sliver under outfield players
  if (p.role !== 'GK') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(p.x - 11, p.y + 18, 22, 3);
    ctx.fillStyle = p.stamina > 0.4 ? '#7ee787' : '#ff7b72';
    ctx.fillRect(p.x - 11, p.y + 18, 22 * p.stamina, 3);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 8px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.role, p.x, p.y + bob + 3);
}

export function drawBall(ctx, ball, t) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(ball.x, ball.y + 7, 8, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  const spin = t * 6 + ball.x * 0.02;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ball.x, ball.y, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(ball.x + Math.cos(spin) * 3.4, ball.y + Math.sin(spin) * 3.4, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ball.x - Math.cos(spin) * 3.4, ball.y - Math.sin(spin) * 3.4, 2.6, 0, Math.PI * 2); ctx.fill();
}

export function drawWeather(ctx, weather, t, rng) {
  if (weather.rain) {
    ctx.strokeStyle = 'rgba(190,220,255,0.5)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 90 * weather.rain; i++) {
      const x = ((i * 173 + t * 620) % W);
      const y = ((i * 311 + t * 880) % H);
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 13);
    }
    ctx.stroke();
  }
  if (weather.snow) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 130; i++) {
      const x = (i * 149 + Math.sin(t + i) * 22 + W) % W;
      const y = (i * 271 + t * 46) % H;
      ctx.beginPath(); ctx.arc(x, y, 2.1, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (weather.fog > 0.15) {
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, `rgba(226,232,238,${weather.fog * 0.5})`);
    g.addColorStop(0.5, 'rgba(226,232,238,0)');
    g.addColorStop(1, `rgba(226,232,238,${weather.fog * 0.5})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (weather.night) {
    for (const fx of [LEFT + 60, RIGHT - 60]) {
      for (const fy of [TOP + 26, BOTTOM - 26]) {
        const glow = ctx.createRadialGradient(fx, fy, 4, fx, fy, 190);
        glow.addColorStop(0, 'rgba(255,246,190,0.35)');
        glow.addColorStop(1, 'rgba(255,246,190,0)');
        ctx.fillStyle = glow; ctx.fillRect(fx - 190, fy - 190, 380, 380);
      }
    }
  }
}

export function drawScoreboard(ctx, home, away, score, secondsLeft, half, modeLine) {
  ctx.fillStyle = 'rgba(8,14,10,0.82)';
  ctx.fillRect(MID_X - 340, 2, 680, 34);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
  ctx.strokeRect(MID_X - 340, 2, 680, 34);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const mm = Math.floor(Math.max(0, secondsLeft) / 60);
  const ss = Math.floor(Math.max(0, secondsLeft) % 60);
  const clock = `${mm}:${ss.toString().padStart(2, '0')}`;
  ctx.fillStyle = home.kit === '#f4f4f4' ? '#ffffff' : home.kit;
  ctx.fillText(home.short, MID_X - 258, 27);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${score[0]}  -  ${score[1]}`, MID_X - 168, 27);
  ctx.fillStyle = away.kit === '#f4f4f4' ? '#ffffff' : away.kit;
  ctx.fillText(away.short, MID_X - 78, 27);
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(clock, MID_X + 12, 27);
  ctx.fillStyle = '#cfe8d4';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(half === 1 ? '1ST HALF' : '2ND HALF', MID_X + 92, 27);
  if (modeLine) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(modeLine, MID_X + 138, 27);
  }
}

export function drawBanner(ctx, big, small) {
  ctx.fillStyle = 'rgba(5,10,8,0.72)';
  ctx.fillRect(0, H / 2 - 78, W, 156);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(big, W / 2, H / 2 - 6);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(small || '', W / 2, H / 2 + 38);
}
