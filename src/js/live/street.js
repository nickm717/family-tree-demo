// A painted street whose windows can be lit one at a time, while an evening passes slowly behind the words.
// Three paintings of the same view: at dusk, at night with every window dark, and at night with every window lit.
// The windows warm near the hand and stay as they are left; smoke leans away from it; rain rings where it is touched.
import { tilt } from '../tilt.js';
import puffSheet from './puffs.webp';
import { COMMON, VP, clamp, ease, feed, picture, program, texture } from './gl.js';

const MAX = 28;
const VS = 'attribute vec2 a;varying vec2 uv;uniform vec4 box;void main(){uv=a;gl_Position=vec4(a*box.xy+box.zw,0,1);}';
// How much of the lamplight falls where, drawn small: each spot belongs to the windows nearest to it
const LAMPS = `precision highp float;varying vec2 uv;uniform vec4 win[${MAX}];uniform float lit[${MAX}];uniform vec3 road;
void main(){float s=0.,w=1e-5,k0=smoothstep(.0,.03,road.x+road.y*uv.x-uv.y)*road.z;for(int i=0;i<${MAX};i++){vec4 q=win[i];if(q.z<=0.)continue;vec2 d=max(abs(uv-q.xy)-q.zw,0.)/(q.zw+.004);d.y*=1.-k0*.97;float k=1./(1e-4+pow(dot(d,d)+.0006,2.));s+=k*lit[i];w+=k;}gl_FragColor=vec4(s/w,0,0,1);}`;
const STREET = COMMON + `varying vec2 uv;uniform sampler2D A,B,C,D;uniform vec4 rip[10],leaf[2];uniform vec3 road,moon;uniform float wet;
float drops(vec2 p,float n,float v){p.x+=p.y*.05;vec2 g=vec2(p.x*n,p.y*n*.10+T*v),i=floor(g);float r=h1(i);vec2 f=fract(g);return step(.80,r)*smoothstep(.07,.0,abs(f.x-.2-.6*h1(i+4.)))*smoothstep(.0,.25,f.y)*smoothstep(.62,.25,f.y);}
void main(){vec2 p=uv;float boil=floor(T*7.);vec2 a=vec2(1.6,1.),q=p+look*.004+(vec2(ns(p*vec2(150.,90.)+boil*3.7),ns(p*vec2(140.,95.)-boil*5.1))-.5)*.0013;
 for(int k=0;k<2;k++){vec4 l=leaf[k];if(l.z<=0.)continue;float m=smoothstep(1.,.55,length((p-l.xy)/l.zw)),g=fb(p*7.+vec2(T*.35,0.));q+=m*(vec2(fb(p*26.+T*.5),fb(p*26.-T*.43+9.))-.47)*.013*(.35+g)+m*vec2(sin(T*.6+p.y*9.)*.0022*g,0.);}
 float ground=smoothstep(.0,.02,road.x+road.y*p.x-p.y)*road.z,glint=0.;
 if(ground>0.){q+=ground*vec2(fb(vec2(p.x*60.,p.y*90.+T*1.1))-.47,fb(vec2(p.x*50.,p.y*80.-T*.9))-.47)*.0045;
  for(int k=0;k<10;k++){vec4 r=rip[k];if(r.w<=0.)continue;float age=T-r.z,sc=.10+max(0.,road.x-r.y)*.75;vec2 v=(p-r.xy)*vec2(1.6,4.2);float e=length(v)/sc,f=age*.42,w=exp(-pow((e-f)*11.,2.))*exp(-age*1.5)*r.w;q+=normalize(v+1e-4)*sin((e-f)*40.)*w*.006*ground;glint+=w*max(0.,sin((e-f)*40.+.6))*ground;}}
 q=clamp(q,.002,.998);float n=smoothstep(0.,1.,t),L=texture2D(D,q).r;vec3 day=texture2D(A,q).rgb,dark=pow(texture2D(B,q).rgb,vec3(1.12)),lamp=max(pow(texture2D(C,q).rgb,vec3(1.06))-dark,0.);
 vec3 c=mix(day,dark,n);float sky=dot(day,vec3(.33));c+=lamp*L*mix(.55,1.,n)*(1.+.035*sin(T*2.3+p.x*40.)*sin(T*1.1+p.y*31.));
 if(moon.z>0.&&p.y>.62){vec2 g=p*vec2(96.,60.),i=floor(g);float r=h1(i);vec2 o=vec2(h1(i+3.),h1(i+9.))*.7+.15;float open=smoothstep(.20,.12,abs(dark.b-dark.r-.22))*step(dark.g,dark.b*.86);c+=vec3(1.,.95,.85)*step(.88,r)*smoothstep(.13*(r-.6)*3.,.02,length(fract(g)-o))*(.45+.35*sin(T*(1.+r*2.)+r*90.)+hand.z*exp(-dot((p-hand.xy)*a,(p-hand.xy)*a)*60.))*smoothstep(.6,1.,t)*open;}
 c+=(c*1.4+.03)*glint;
 if(wet>0.){float d=drops(p,150.,2.2)*.5+drops(p+.37,95.,2.7)*.7;c+=(vec3(.42,.46,.54)*(1.-n*.55)+lamp*.5)*d*wet;}
 gl_FragColor=vec4(c,1.);}`;
const SMOKE = COMMON + 'varying vec2 uv;varying vec3 v;uniform sampler2D A;void main(){vec4 a=texture2D(A,uv);vec3 c=mix(mix(vec3(.40,.33,.33),vec3(.86,.68,.60),a.r),mix(vec3(.07,.085,.14),vec3(.26,.28,.36),a.r),smoothstep(0.,1.,t));c=mix(c,vec3(1.,.42,.16)*(.35+a.r*.75),max(0.,v.y)*mix(.3,.75,t));if(v.y<0.)c=mix(mix(vec3(.62,.55,.55),vec3(1.,.90,.82),a.r),mix(vec3(.20,.22,.30),vec3(.62,.60,.64),a.r),smoothstep(0.,1.,t));float al=a.a*v.x;gl_FragColor=vec4(c*al,al);}';

/** `spec`: label, images [dusk, night, lit], windows [[name, corners]], smoke [{at, hot, big}], eye, evening (seconds),
 *  light(name, evening) → 0 to 1, and optionally road [height at the left, slope], rain, leaves, stars;
 *  or its own way of painting: paint (a shader), extra (more pictures for it), water (the horizon, for rings),
 *  step and uniforms (each frame), over and press (something else to touch). */
export async function street(host, { still }, spec) {
  const cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', spec.label);
  const gl = cv.getContext('webgl', { alpha: false });
  if (!gl) throw new Error('No WebGL');
  const sources = [...spec.images, puffSheet, ...(spec.extra ?? [])], made = Object.fromEntries(await Promise.all([...new Set(sources)].map(async (x) => [x, texture(gl, await picture(x))]))), images = sources.map((x) => made[x]);
  const P = program(gl, VS, spec.paint ?? STREET), Q = program(gl, VS, LAMPS), R = program(gl, VP, SMOKE), quad = gl.createBuffer(), dyn = gl.createBuffer();
  gl.bindBuffer(34962, quad); gl.bufferData(34962, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 35044); gl.enable(3042); gl.blendFunc(1, 771);
  const LW = 640, LH = 400, small = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(3553, small); gl.texImage2D(3553, 0, 6408, LW, LH, 0, 6408, 5121, null);
  [[10242, 33071], [10243, 33071], [10241, 9729], [10240, 9729]].forEach(([k, v]) => gl.texParameteri(3553, k, v)); gl.bindFramebuffer(36160, fb); gl.framebufferTexture2D(36160, 36064, 3553, small, 0); gl.bindFramebuffer(36160, null);

  const wins = spec.windows.slice(0, MAX).map(([name, c]) => { const x = c.map((p) => p[0]), y = c.map((p) => p[1]), a = Math.min(...x), b = Math.max(...x), l = (y[0] + y[1]) / 2, h = (y[2] + y[3]) / 2; return { name, x: (a + b) / 2, y: (l + h) / 2, w: (b - a) / 2, h: (h - l) / 2, lit: 0, set: null }; });
  const rects = new Float32Array(MAX * 4), lights = new Float32Array(MAX); wins.forEach((w, i) => rects.set([w.x, w.y, w.w, w.h], i * 4));
  const road = spec.road ? [...spec.road, 1] : [0, 0, 0], leaves = new Float32Array(8); (spec.leaves ?? []).forEach((l, i) => leaves.set(l, i * 4));
  let W = 0, H = 0, box = [2, 2, -1, -1], sharp = 2, slow = 0, raf = 0, prev = 0, now = 0, evening = 0, view = 0, rain = 0, since = 0;
  let look = [0, 0], to = [0, 0], hand = [0.6, 0.4, 0], handTo = 0, puffs = [], rips = [], press = null, grab = null, last = null, hold = false;

  function size() { const d = Math.min(devicePixelRatio || 1, sharp); W = host.clientWidth; H = host.clientHeight; cv.width = Math.max(1, W * d); cv.height = Math.max(1, H * d); }
  function aim() {
    const tall = W <= 760, eye = tall ? spec.eye.tall : spec.eye.wide, [ex, ey, ez] = eye[0].map((v, i) => v + (eye[1][i] - v) * view), z = Math.max(W / 1920, H / 1200) * ez, w = 1920 * z, h = 1200 * z;
    const x = clamp(W * (tall ? 0.5 : 0.66) - ex * w - look[0] * (tall ? W * 0.25 : w * 0.01), W - w, 0), y = clamp(H * (tall ? 0.46 : 0.5) - ey * h, H - h, 0);
    box = [w / W * 2, h / H * 2, x / W * 2 - 1, y / H * 2 - 1];
  }
  const at = (e) => [((e.offsetX / W * 2 - 1) - box[2]) / box[0], ((1 - e.offsetY / H * 2) - box[3]) / box[1]];
  const windowAt = (p) => wins.find((w) => Math.abs(p[0] - w.x) < w.w + 0.006 && Math.abs(p[1] - w.y) < w.h + 0.01);
  const drop = (p, w) => { if (p[1] > (spec.water ?? (spec.road ? road[0] + road[1] * p[0] : 0))) return; rips.unshift([p[0], p[1], now % 600, w]); rips.length = Math.min(rips.length, 10); };
  cv.addEventListener('pointermove', (e) => {
    const p = at(e), mouse = e.pointerType === 'mouse'; hand[0] = p[0]; hand[1] = p[1]; handTo = 1;
    if (mouse) { to = [clamp(e.offsetX / W * 2 - 1, -1, 1), clamp(1 - e.offsetY / H * 2, -1, 1)]; cv.dataset.over = windowAt(p) || spec.over?.(p) ? 'window' : ''; }
    else if (grab) to = [clamp(grab[1] - (e.offsetX - grab[0]) / W * 1.4, -1, 1), 0];
    if ((e.buttons || mouse) && (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.04)) { last = p; drop(p, e.buttons ? 0.9 : 0.5); }
  });
  cv.addEventListener('pointerdown', (e) => { if (!e.isPrimary) return; const p = at(e); hand[0] = p[0]; hand[1] = p[1]; handTo = 1; cv.setPointerCapture(e.pointerId); press = [e.offsetX, e.offsetY]; grab = [e.offsetX, to[0]]; last = p; drop(p, 1.3); });
  ['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, (e) => {
    const tap = press && n === 'pointerup' && Math.hypot(e.offsetX - press[0], e.offsetY - press[1]) < 12, w = tap && !spec.press?.(at(e)) && windowAt(at(e));
    if (w) { if (scene.press) scene.press(w.name); else w.set = w.lit > 0.5 ? 0 : 1; }
    press = grab = last = null; if (e.pointerType !== 'mouse') handTo = 0;
  }));
  cv.addEventListener('pointerleave', () => { handTo = 0; });

  function bind(p, list) {
    gl.useProgram(p.p); gl.uniform1f(p.u('T'), now % 600); gl.uniform1f(p.u('t'), ease(evening)); gl.uniform3fv(p.u('hand'), hand); gl.uniform2fv(p.u('look'), look);
    list.forEach((x, i) => { gl.activeTexture(33984 + i); gl.bindTexture(3553, x); gl.uniform1i(p.u('ABCDEFG'[i]), i); });
  }
  const sheet = (p) => { feed(gl, p, quad, [['a', 2, 0]], 0); gl.drawArrays(5, 0, 4); };
  function puff(s) { const r = Math.random, k = s.big ?? 1; puffs.push({ x: s.at[0], y: s.at[1], b: now, r: 0.006 * k, i: r() * 4 | 0, a: r() * 6.3, hot: s.hot ?? 0, k, white: s.white ?? 0, vx: (0.010 + r() * 0.005) * k ** 0.5, vy: (0.017 + r() * 0.006) * k ** 0.5 * (s.up ?? 1), life: 9, bend: 0 }); }
  function smoke(dt) {
    const d = [];
    puffs.forEach((p) => {
      const g = now - p.b, u = g / p.life, x = p.x + p.vx * g * (1 + u) + p.bend, y = p.y + p.vy * g * (1 - 0.35 * u), dx = (x - hand[0]) * 1.6, dy = y - hand[1];
      p.bend += Math.sign(dx || 1) * hand[2] * Math.exp(-(dx * dx + dy * dy) * 160) * dt * 0.09;
      const r = p.r + (p.white ? 0.0062 : 0.0046) * p.k * g, a = p.a + g * 0.1, alpha = Math.min(1, g * 2) * (1 - u) ** 1.4 * (p.white ? 0.62 : 0.3), c = Math.cos(a) * r, n = Math.sin(a) * r;
      const corner = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (i * c - j * n) / 1.6, y + i * n + j * c, (p.i + (i + 1) / 2) / 4, (j + 1) / 2, alpha, p.white ? -1 : p.hot * (1 - u)]);
      [0, 1, 2, 0, 2, 3].forEach((k) => d.push(...corner[k]));
    });
    if (!d.length) return;
    bind(R, [images[3]]); gl.uniform4fv(R.u('box'), box); gl.bindBuffer(34962, dyn); gl.bufferData(34962, new Float32Array(d), 35048); feed(gl, R, dyn, [['a', 4, 0], ['b', 2, 16]], 24); gl.drawArrays(4, 0, d.length / 6);
  }
  const breathe = (dt) => { if (Math.random() < dt * 3.2 * spec.smoke.length) puff(spec.smoke[Math.random() * spec.smoke.length | 0]); puffs = puffs.filter((p) => now - p.b < p.life); };
  function frame(ms) {
    const real = (ms - prev) / 1000 || 0, dt = Math.min(0.05, real), beat = Math.min(0.3, real), calm = still(); prev = ms;
    // A device that struggles gets a softer picture, not a slower one
    slow = slow * 0.95 + (real > 0.027 && real < 0.5 ? 0.05 : 0);
    if (slow > 0.6 && sharp > 0.8) { sharp = Math.max(0.75, Math.min(devicePixelRatio || 1, sharp) * 0.75); slow = 0; size(); }
    if (calm) { evening = view = 1; look = [0, 0]; } else {
      now += dt; since += beat; evening = Math.min(1, evening + beat / spec.evening); view += (ease(evening) - view) * (1 - Math.exp(-beat * 0.6)); look = look.map((v, i) => v + (clamp(to[i] + (i ? 0 : tilt.x * 1.3), -1.3, 1.3) - v) * (1 - Math.exp(-dt * 3.2)));
      breathe(dt); if (spec.rain && (rain -= dt) < 0) { rain = 0.35; const x = Math.random(); drop([x, Math.random() * (road[0] + road[1] * x)], 0.45); }
    }
    hand[2] += (handTo - hand[2]) * (1 - Math.exp(-dt * (handTo ? 6 : 0.9)));
    wins.forEach((w, i) => {
      const near = Math.exp(-(((w.x - hand[0]) * 1.6) ** 2 + (w.y - hand[1]) ** 2) * 160) * hand[2], want = Math.max(w.set ?? spec.light(w.name, evening), near * 0.7);
      w.lit += (want - w.lit) * (calm ? 1 : 1 - Math.exp(-beat * (w.set == null && near < 0.1 ? 0.9 : 4))); lights[i] = w.lit;
    });
    spec.step?.({ since, calm, dt: beat, puff, hold });
    aim();
    gl.bindFramebuffer(36160, fb); gl.viewport(0, 0, LW, LH); gl.useProgram(Q.p); gl.uniform4f(Q.u('box'), 2, 2, -1, -1); gl.uniform4fv(Q.u('win'), rects); gl.uniform1fv(Q.u('lit'), lights); gl.uniform3fv(Q.u('road'), road); sheet(Q);
    gl.bindFramebuffer(36160, null); gl.viewport(0, 0, cv.width, cv.height);
    const r = new Float32Array(40); rips.forEach((x, i) => r.set(x, i * 4));
    bind(P, [images[0], images[1], images[2], small, ...images.slice(4)]); gl.uniform4fv(P.u('box'), box); gl.uniform4fv(P.u('rip'), r); gl.uniform4fv(P.u('leaf'), leaves); gl.uniform3fv(P.u('road'), road); gl.uniform3f(P.u('moon'), 0, 0, spec.stars ? 1 : 0); gl.uniform1f(P.u('wet'), spec.rain && !calm ? spec.rain : 0); spec.uniforms?.(gl, P); sheet(P);
    smoke(dt); scene.each?.(wins.map((w) => ({ name: w.name, lit: w.lit, x: (w.x * box[0] + box[2] + 1) / 2 * W, y: (1 - (w.y * box[1] + box[3])) / 2 * H, w: w.w * box[0] * W, h: w.h * box[1] * H })));
    raf = requestAnimationFrame(frame);
  }
  for (let i = 0; i < 90; i += 1) { now += 0.1; breathe(0.1); } // smoke already rising when the scene opens

  const scene = {
    canvas: cv, resize: size,
    press: null, each: null, // set by the story: a window was pressed; where every window is, each frame
    light(name) { const w = wins.find((x) => x.name === name); if (w) w.set = 1; },
    // Begins at dusk each time the scene is opened; `quiet` keeps back whatever the scene is waiting to show
    start(quiet) { hold = !!quiet; evening = view = since = 0; wins.forEach((w) => { w.set = null; w.lit = spec.light(w.name, 0); }); if (!raf) { size(); prev = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { cancelAnimationFrame(raf); raf = 0; handTo = 0; },
  };
  return scene;
}
