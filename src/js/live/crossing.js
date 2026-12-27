// A painted ship at sea that moves. Imagined, and nobody is shown.
// While the words are read, one evening passes slowly into night and the view drifts a little closer.
// It also answers to the hand: windows warm near it, water ripples, the sun and moon can be pulled, the funnel sounds.
// The paintings: sky and sea, and the ship cut out, each at sunset and at night.
import bgDusk from './crossing/bg-dusk.webp';
import bgNight from './crossing/bg-night.webp';
import shipDusk from './crossing/ship-dusk.webp';
import shipNight from './crossing/ship-night.webp';
import puffSheet from './puffs.webp';
import { COMMON, VP, clamp, ease, feed, picture, program, texture } from './gl.js';
import { hush, whistle } from './whistle.js';

// Where things are on the painting, from the bottom left, 0 to 1
const FUNNEL = [0.6159, 0.507], HORIZON = 0.3525, SUN = 0.432, MOON = 0.4307, PIVOT = [0.67, 0.34];

// the sheet: sky, sun, moon, stars, sea
const BG=COMMON+`varying vec2 uv;uniform sampler2D A,B;uniform vec4 rip[10];const float H=${HORIZON};
vec3 sheet(vec2 q){return mix(texture2D(A,q).rgb,pow(texture2D(B,q).rgb,vec3(1.30,1.24,1.14))*vec3(.92,.94,.98),smoothstep(0.,1.,t));}
void main(){vec2 p=uv;float boil=floor(T*7.);vec2 wob=(vec2(ns(p*vec2(150.,90.)+boil*3.7),ns(p*vec2(140.,95.)-boil*5.1))-.5)*.0016;vec3 c;
 if(p.y>H+.0008){vec2 q=p+look*.006+wob;float up=p.y-H;q.x+=(fb(vec2(p.x*3.+T*.012,p.y*8.))-.5)*.022*smoothstep(0.,.25,up);q.x=fract(q.x*.5)*2.;q.x=q.x>1.?2.-q.x:q.x;
  c=sheet(vec2(q.x,max(q.y,H+.003)));vec2 a=vec2(1.6,1.);
  // sun goes down, moon comes up
  vec2 s=vec2(.432,H+.075-t*.24)-look*.006;float d=length((p-s)*a+wob*2.);float day=1.-smoothstep(.1,.75,t);c+=vec3(1.,.46,.16)*(exp(-d*9.)*.55+exp(-d*28.)*.5)*(1.-smoothstep(.1,.6,t));c=mix(c,vec3(1.,.93,.74),smoothstep(.0365,.0335,d));
  vec2 m=vec2(.4307,mix(H-.12,.9,smoothstep(.25,1.,t)))-look*.006;d=length((p-m)*a+wob*2.);vec2 z=(p-m)*a;c+=vec3(.62,.70,.82)*(exp(-d*13.)*.34+exp(-d*40.)*.35)*smoothstep(.3,.8,t);
  float ma=smoothstep(.42,.62,fb(z*42.+3.));vec3 mo=mix(vec3(1.,.96,.85),vec3(.80,.77,.70),ma*.85)*(1.-.22*smoothstep(-.02,.03,z.x-z.y*.4));c=mix(c,mo,smoothstep(.0305,.0282,d));
  vec2 g=q*vec2(96.,60.),i=floor(g);float r=h1(i);vec2 o=vec2(h1(i+3.),h1(i+9.))*.7+.15;float st=step(.90,r)*smoothstep(.13*(r-.6)*3.,.02,length(fract(g)-o));c+=vec3(1.,.95,.85)*st*(.5+.4*sin(T*(1.+r*2.)+r*90.)+1.6*hand.z*exp(-dot((p-hand.xy)*a,(p-hand.xy)*a)*70.))*smoothstep(.55,1.,t)*smoothstep(.02,.3,up)*(1.-smoothstep(.42,.62,dot(c,vec3(.33))))*step(.04,d);
 }else{float z=1./(H-p.y+.018),n=clamp((H-p.y)/H,0.,1.);vec2 w=vec2(p.x*z*.9,z);vec2 dp=vec2(fb(w*vec2(1.3,1.)+vec2(T*.10,T*.55))-.47,fb(w*vec2(1.1,1.7)+vec2(-T*.08,T*.8))-.47)*vec2(.020,.030)*(.12+n);
  float glint=0.;for(int k=0;k<10;k++){vec4 r=rip[k];if(r.w<=0.)continue;float age=T-r.z;vec2 v=(p-r.xy)*vec2(1.6,1.6*(1.15/(.16+(H-r.y)*2.2)));float sc=.35+(H-r.y)*2.6,e=length(v)/sc,f=age*.13;float a=exp(-pow((e-f)*24.,2.))+.55*exp(-pow((e-f*.62)*30.,2.));a*=exp(-age*.75)*r.w;dp+=normalize(v+1e-4)*sin((e-f)*95.)*a*.012*sc;glint+=a*max(0.,sin((e-f)*95.+.6));}
  vec2 q=p+look*vec2(.006+.03*n,.004)+dp+wob;q.y=min(q.y,H-.002);q.x=clamp(q.x,.002,.998);c=sheet(q);float b=dot(c,vec3(.33));
  float lane=exp(-pow((p.x-.432+look.x*.006)/(.035+.10*n),2.));vec3 sunl=vec3(1.,.60,.27);float tw=smoothstep(.60,.80,ns(vec2(p.x*z*4.,z*4.6+T*1.5))*.55+ns(vec2(p.x*z*9.-T*.6,z*9.+T*2.1))*.5);c+=sunl*lane*tw*.55*(1.-smoothstep(.05,.55,t));
  c+=(c*1.6+.05)*glint*.5+b*b*.35*(ns(w*4.+T)-.4);}
 gl_FragColor=vec4(c,1.);}`;
const SH=COMMON+`varying vec2 uv;uniform sampler2D A,B;uniform float flash;void main(){float boil=floor(T*7.);vec2 q=uv+(vec2(ns(uv*vec2(150.,90.)+boil*3.7),ns(uv*vec2(140.,95.)-boil*5.1))-.5)*.0011;
 vec4 a=texture2D(A,q),b=texture2D(B,q);float r=h1(floor(q*vec2(112.,1.)+floor(q.y*42.)*7.));float lit=smoothstep(.28+r*.42,.34+r*.42,t);float lum=smoothstep(.35,.62,b.r);vec3 n=mix(b.rgb,a.rgb*.42,lum*(1.-lit));n*=1.+lum*lit*(.10*sin(T*(1.5+r*3.)+r*60.)+flash*.3);
 float near=hand.z*exp(-dot((q-hand.xy)*vec2(1.6,1.),(q-hand.xy)*vec2(1.6,1.))*110.);lit=max(lit,smoothstep(.12,.4,near));n=mix(b.rgb*mix(.80,1.06,lum),a.rgb*.42,lum*(1.-lit))*(1.+lum*lit*(.10*sin(T*(1.5+r*3.)+r*60.)+flash*.3+near*.5));vec3 c=mix(a.rgb,n,max(smoothstep(0.,1.,t),lum*lit));float al=mix(a.a,b.a,step(.5,t));if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)al=0.;gl_FragColor=vec4(c*al,al);}`;
const PU=COMMON+`varying vec2 uv;varying vec3 v;uniform sampler2D A;void main(){vec4 a=texture2D(A,uv);vec3 day=mix(vec3(.36,.24,.25),vec3(.98,.68,.52),a.r),ni=mix(vec3(.075,.10,.17),vec3(.40,.44,.54),a.r);vec3 c=mix(mix(day,ni,smoothstep(0.,1.,t)),vec3(mix(.95,.70,t))*mix(vec3(.75,.74,.78),vec3(1.),a.r),v.y);float al=a.a*v.x;gl_FragColor=vec4(c*al,al);}`;
const VS=`attribute vec2 a;varying vec2 uv;uniform vec4 box;uniform vec3 rot;void main(){uv=a;vec2 p=a;if(rot.z>0.){vec2 o=vec2(.67,.34);vec2 d=(p-o)*vec2(1.6,1.);float s=sin(rot.x),c=cos(rot.x);p=o+vec2(d.x*c-d.y*s,d.x*s+d.y*c)/vec2(1.6,1.)+vec2(rot.z-1.,rot.y);}gl_Position=vec4(p*box.xy+box.zw,0,1);}`;

// Where the eye rests, at sunset and by night: [x, y, closeness], in a wide window and on a phone
const EYE = { wide: [[0.5, 0.5, 1.04], [0.54, 0.46, 1.2]], tall: [[0.655, 0.45, 1.0], [0.655, 0.43, 1.06]] };
const EVENING = 45, HOLD = 3; // seconds from sunset to night, and before it begins

export async function crossing(host, { still }) {
  const cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'A painting of a steamship on the open sea.');
  const gl = cv.getContext('webgl', { alpha: false });
  if (!gl) throw new Error('No WebGL');
  const images = (await Promise.all([bgDusk, bgNight, shipDusk, shipNight, puffSheet].map(picture))).map((i) => texture(gl, i));
  const P = program(gl, VS, BG), Q = program(gl, VS, SH), R = program(gl, VP, PU), quad = gl.createBuffer(), dyn = gl.createBuffer();
  gl.bindBuffer(34962, quad); gl.bufferData(34962, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 35044); gl.enable(3042); gl.blendFunc(1, 771);

  let W = 0, H = 0, box = [2, 2, -1, -1], sharp = 2, slow = 0, raf = 0, prev = 0, now = 0;
  let evening = 0, wait = HOLD, time = 0, view = 0, flash = 0, spawn = 0, look = [0, 0], to = [0, 0], hand = [0.6, 0.4, 0], handTo = 0, ship = [0, 0, 1], puffs = [], rips = [];
  let press = null, held = null, grab = null, last = null;

  function size() { const d = Math.min(devicePixelRatio || 1, sharp); W = host.clientWidth; H = host.clientHeight; cv.width = Math.max(1, W * d); cv.height = Math.max(1, H * d); gl.viewport(0, 0, cv.width, cv.height); }
  function aim() {
    const tall = W <= 760, eye = tall ? EYE.tall : EYE.wide, [ex, ey, ez] = eye[0].map((v, i) => v + (eye[1][i] - v) * view), z = Math.max(W / 1920, H / 1200) * ez * 1.03, w = 1920 * z, h = 1200 * z;
    const x = clamp(W * (tall ? 0.5 : 0.64) - ex * w - look[0] * (tall ? W * 0.3 : w * 0.012), W - w, 0), y = clamp(H * (tall ? 0.46 : 0.52) - ey * h, H - h, 0);
    box = [w / W * 2, h / H * 2, x / W * 2 - 1, y / H * 2 - 1];
  }
  const at = (e) => [((e.offsetX / W * 2 - 1) - box[2]) / box[0], ((1 - e.offsetY / H * 2) - box[3]) / box[1]];

  // ---------- what can be touched ----------
  const funnel = () => { const dx = (FUNNEL[0] - PIVOT[0]) * 1.6, dy = FUNNEL[1] - PIVOT[1], a = Math.sin(ship[0]), c = Math.cos(ship[0]); return [PIVOT[0] + (dx * c - dy * a) / 1.6 + ship[2] - 1, PIVOT[1] + dx * a + dy * c + ship[1]]; };
  const onFunnel = (p) => { const f = funnel(); return Math.abs(p[0] - f[0] + 0.004) < 0.035 && p[1] < f[1] + 0.05 && p[1] > f[1] - 0.13; };
  const sunAt = () => [SUN, HORIZON + 0.075 - time * 0.24], moonAt = () => [MOON, HORIZON - 0.12 + (1.02 - HORIZON) * ease(clamp((time - 0.25) / 0.75, 0, 1))];
  const near = (p, q) => Math.hypot((p[0] - q[0]) * 1.6, p[1] - q[1]) < 0.07;
  const inSky = (p) => (p[1] < HORIZON - 0.01 ? null : time < 0.3 && near(p, sunAt()) ? 'sun' : time > 0.4 && near(p, moonAt()) ? 'moon' : null);
  const drop = (p, w) => { if (p[1] > HORIZON - 0.004) return; rips.unshift([p[0], p[1], now, w]); rips.length = Math.min(rips.length, 10); };
  function puff(steam = 0) {
    const f = funnel(), r = Math.random;
    puffs.push({ x: f[0] - 0.003, y: f[1] + 0.004, b: now, r: steam ? 0.014 : 0.01, i: r() * 4 | 0, a: r() * 6.3, s: steam, vx: -(0.03 + r() * 0.012) * (steam ? 0.5 : 1), vy: steam ? 0.075 + r() * 0.03 : 0.028 + r() * 0.01, life: steam ? 3.2 : 11 });
  }
  function sound() {
    flash = 1;
    if (!still()) for (let i = 0; i < 14; i += 1) setTimeout(() => puff(1), i * 70);
    whistle([[110, 0.5], [138.6, 0.35], [164.8, 0.3], [220.7, 0.12]], { tone: 620, long: 2.5 });
  }
  cv.addEventListener('pointermove', (e) => {
    const p = at(e), mouse = e.pointerType === 'mouse'; hand[0] = p[0]; hand[1] = p[1]; handTo = 1;
    if (held) { const y = p[1] - held[1]; evening = clamp(held[0] === 'sun' ? (HORIZON + 0.075 - y) / 0.24 : 0.25 + 0.75 * (y - HORIZON + 0.12) / (1.02 - HORIZON), 0, 1); return; }
    if (mouse) { to = [clamp(e.offsetX / W * 2 - 1, -1, 1), clamp(1 - e.offsetY / H * 2, -1, 1)]; cv.dataset.over = onFunnel(p) ? 'funnel' : inSky(p) ?? ''; }
    else if (grab) to = [clamp(grab[1] - (e.offsetX - grab[0]) / W * 1.4, -1, 1), 0];
    if ((e.buttons || mouse) && (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.035)) { last = p; drop(p, e.buttons ? 0.8 : 0.32); }
  });
  cv.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    const p = at(e), o = inSky(p); hand[0] = p[0]; hand[1] = p[1]; handTo = 1; cv.setPointerCapture(e.pointerId);
    press = onFunnel(p) ? [e.offsetX, e.offsetY] : null;
    // Holding the sun is not a swipe
    if (o && !press) { held = [o, p[1] - (o === 'sun' ? sunAt() : moonAt())[1]]; cv.dataset.held = ''; e.stopPropagation(); } else { grab = [e.offsetX, to[0]]; last = p; if (!press) drop(p, 1.2); }
  });
  ['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, (e) => {
    if (press && n === 'pointerup' && Math.hypot(e.offsetX - press[0], e.offsetY - press[1]) < 12) sound();
    if (held) wait = HOLD;
    press = held = grab = last = null; delete cv.dataset.held; if (e.pointerType !== 'mouse') handTo = 0;
  }));
  cv.addEventListener('pointerleave', () => { handTo = 0; });

  // ---------- painting it ----------
  function bind(p, a, b) {
    gl.useProgram(p.p); gl.uniform1f(p.u('T'), now % 600); gl.uniform1f(p.u('t'), time); gl.uniform3fv(p.u('hand'), hand); gl.uniform2fv(p.u('look'), look); gl.uniform4fv(p.u('box'), box);
    [a, b].forEach((n, i) => { if (n == null) return; gl.activeTexture(33984 + i); gl.bindTexture(3553, images[n]); gl.uniform1i(p.u('AB'[i]), i); });
  }
  const sheet = (p) => { feed(gl, p, quad, [['a', 2, 0]], 0); gl.drawArrays(5, 0, 4); };
  function smoke() {
    const d = [];
    puffs.forEach((p) => {
      const g = now - p.b, u = g / p.life, x = p.x + p.vx * g * (1 + u * 0.5) - look[0] * 0.004 * u, y = p.y + (p.s ? p.vy * (1 - Math.exp(-g * 1.6)) / 1.1 : p.vy * g * (1 - 0.4 * u));
      const r = p.r + (p.s ? 0.055 * (1 - Math.exp(-g)) : 0.0098 * g), a = p.a + g * 0.12, alpha = Math.min(1, g * 5) * (1 - u) ** 1.3 * (p.s ? 0.55 : 0.42), c = Math.cos(a) * r, n = Math.sin(a) * r;
      const corner = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (i * c - j * n) / 1.6, y + i * n + j * c, (p.i + (i + 1) / 2) / 4, (j + 1) / 2, alpha, p.s]);
      [0, 1, 2, 0, 2, 3].forEach((k) => d.push(...corner[k]));
    });
    if (!d.length) return;
    bind(R, 4); gl.bindBuffer(34962, dyn); gl.bufferData(34962, new Float32Array(d), 35048); feed(gl, R, dyn, [['a', 4, 0], ['b', 2, 16]], 24); gl.drawArrays(4, 0, d.length / 6);
  }
  function frame(ms) {
    const real = (ms - prev) / 1000 || 0, dt = Math.min(0.05, real), beat = Math.min(0.3, real), calm = still(); prev = ms;
    // A device that struggles gets a softer picture, not a slower one
    slow = slow * 0.95 + (real > 0.027 && real < 0.5 ? 0.05 : 0);
    if (slow > 0.6 && sharp > 0.8) { sharp = Math.max(0.75, Math.min(devicePixelRatio || 1, sharp) * 0.75); slow = 0; size(); }
    if (!calm) now += dt;
    const near1 = 1 - Math.exp(-dt * 3.2); look = calm ? [0, 0] : look.map((v, i) => v + (to[i] - v) * near1);
    if (calm) evening = time = view = 1;
    else {
      if (!held) { if (wait > 0) wait -= beat; else evening = Math.min(1, evening + beat / EVENING); }
      time += (evening - time) * (1 - Math.exp(-beat * (held ? 14 : 4))); view += (ease(time) - view) * (1 - Math.exp(-beat * 0.6));
    }
    flash *= Math.exp(-dt * 1.2); hand[2] += (handTo - hand[2]) * (1 - Math.exp(-dt * (handTo ? 6 : 0.9)));
    ship = calm ? [0, 0, 1] : [0.006 * Math.sin(now * 0.5) + 0.0025 * Math.sin(now * 1.13 + 1) + look[0] * 0.002, 0.0025 * Math.sin(now * 0.6 + 0.6), 1 + 0.0015 * Math.sin(now * 0.31) - look[0] * 0.014];
    if (!calm) { spawn -= dt; if (spawn < 0) { puff(); spawn = 0.1; } }
    puffs = puffs.filter((p) => now - p.b < p.life);
    aim();
    const r = new Float32Array(40); rips.forEach((x, i) => r.set(x, i * 4));
    bind(P, 0, 1); gl.uniform4fv(P.u('rip'), r); gl.uniform3f(P.u('rot'), 0, 0, 0); sheet(P);
    smoke();
    bind(Q, 2, 3); gl.uniform3fv(Q.u('rot'), ship); gl.uniform1f(Q.u('flash'), flash); sheet(Q);
    raf = requestAnimationFrame(frame);
  }
  for (let i = 0; i < 110; i += 1) { now += 0.1; puff(); } // smoke already trailing when the scene opens

  return {
    canvas: cv, resize: size,
    // Begins at sunset each time the scene is opened
    start() { evening = time = view = 0; wait = HOLD; if (!raf) { size(); prev = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { cancelAnimationFrame(raf); raf = 0; handTo = 0; hush(); },
  };
}
