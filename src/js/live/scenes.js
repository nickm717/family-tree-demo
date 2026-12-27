// The nine painted scenes, and how each one moves. Imagined places, and nobody is shown. They are made by the scripts in art/.
// Each folder holds the same view at dusk, at night and at night with the lamps lit; a mask that says what is
// land (red), what sways (yellow), water (blue) and sky (black); and at.json, which says where the windows and chimneys are.
import { COMMON } from './gl.js';
import { street } from './street.js';

const pictures = import.meta.glob('./*/{dusk,night,lit,mask}.webp', { eager: true, import: 'default' });
const places = import.meta.glob('./*/at.json', { eager: true, import: 'default' });
const f = (n) => Number(n).toFixed(4);

// A dusk, B night, C night with the lamps lit, D how much each lamp is on, E the mask
const paint = ({ horizon = 0, water, sun, stars, aurora, snow = 0, outside, fire = 0, beam }) => COMMON + `varying vec2 uv;uniform sampler2D A,B,C,D,E;uniform vec4 rip[10];const float H=${f(horizon)};
float flakes(vec2 p,float n,float v){p+=vec2(.05*sin(T*.4+p.y*5.)-T*.012,T*v);vec2 g=p*vec2(1.6,1.)*n,i=floor(g);float r=h1(i);return step(.62,r)*smoothstep(.16*r,.02,length(fract(g)-.25-.5*vec2(h1(i+4.),h1(i+9.))));}
float curtain(vec2 p){float base=H+.24+.05*sin(p.x*5.+T*.09)+.10*(fb(vec2(p.x*2.2+T*.03,T*.02))-.4),d=p.y-base,rays=.35+.9*ns(vec2(p.x*46.+T*.22+d*6.,T*.13))*fb(vec2(p.x*7.-T*.05,3.));return smoothstep(-.012,.03,d)*exp(-max(d,0.)*6.5)*rays;}
void main(){vec2 p=uv,a=vec2(1.6,1.),v=(p-hand.xy)*a;float boil=floor(T*7.),n=smoothstep(0.,1.,t),glint=0.;
 vec2 wob=(vec2(ns(p*vec2(150.,90.)+boil*3.7),ns(p*vec2(140.,95.)-boil*5.1))-.5)*.0013,q=p+look*.004+wob;vec3 m=texture2D(E,q).rgb;float sky=1.-clamp(m.r+m.b,0.,1.),wet=step(.5,m.b),sway=step(.5,m.g)*m.r;
 float near=mix(.22,1.,clamp((.36-p.y)/.36,0.,1.)),gust=fb(vec2(p.x*2.6-T*.42,p.y*1.6+T*.05));
 if(sway>.3){float push=hand.z*exp(-dot(v,v)*55.),blade=ns(vec2(p.x*70.,p.y*9.));q.x+=near*((gust-.46)*.026*(.5+blade)+.0022*sin(T*2.1+p.x*50.+blade*6.));q.x-=near*push*sign(v.x+1e-4)*min(1.,abs(v.x)*18.)*.018*(.6+.8*blade);if(texture2D(E,q).g<.4)q=p+wob;}
 ${outside ? '' : 'if(sky>.5){q.x+=(fb(vec2(p.x*2.6+T*.010,p.y*7.))-.5)*.018*smoothstep(.02,.25,p.y-H);if(dot(texture2D(E,q).rgb,vec3(1.))>.4)q=p+wob;}'}
 ${water ? `if(wet>.5){float z=1./(max(H-p.y,0.)+.03),d=clamp((H-p.y)*8.,0.,1.);q+=(vec2(fb(vec2(p.x*z*.8+T*.10,z*.8+T*.4)),fb(vec2(p.x*z*.7-T*.08,z*1.3+T*.55)))-.47)*vec2(.013,.011)*(.12+d)*${f(water)};
  for(int k=0;k<10;k++){vec4 r=rip[k];if(r.w<=0.)continue;float age=T-r.z;vec2 w=(p-r.xy)*vec2(1.6,5.5);float e=length(w)/.13,g=age*.4,u=exp(-pow((e-g)*10.,2.))*exp(-age*1.2)*r.w;glint+=u*max(0.,sin((e-g)*38.+.6));}
  if(texture2D(E,q).b<.5)q=p;}` : ''}
 q=clamp(q,.002,.998);vec3 day=texture2D(A,q).rgb,dark=texture2D(B,q).rgb,lamp=max(texture2D(C,q).rgb-dark,0.),c=mix(day,dark,smoothstep(.12,1.,t));
 ${sun ? `vec2 s=vec2(${f(sun)},H+.13-t*.42);float d=length((p-s)*a+wob*2.),up=1.-smoothstep(.25,.75,t);c+=vec3(1.,.50,.20)*(exp(-d*5.)*.26+exp(-d*20.)*.40)*up*mix(.18,1.,sky);c=mix(c,vec3(1.,.93,.74),smoothstep(.0365,.0335,d)*step(.5,sky)*step(H,p.y));
 if(wet>.5&&p.y<H){float z=1./(H-p.y+.02),lane=exp(-pow((p.x-${f(sun)})/(.030+.28*(H-p.y)),2.)),tw=smoothstep(.50,.72,ns(vec2(p.x*z*2.6,z*2.4+T*1.3))*.55+ns(vec2(p.x*z*6.-T*.5,z*5.+T*1.9))*.5);c+=vec3(1.,.62,.30)*lane*(.12+tw*.7)*up;}` : ''}
 ${stars ? 'if(sky>.5){vec2 g=p*vec2(96.,60.),i=floor(g);float r=h1(i);vec2 o=vec2(h1(i+3.),h1(i+9.))*.7+.15;c+=vec3(1.,.95,.85)*step(.87,r)*smoothstep(.13*(r-.6)*3.,.02,length(fract(g)-o))*(.5+.4*sin(T*(1.+r*2.)+r*90.)+1.5*hand.z*exp(-dot(v,v)*60.))*smoothstep(.62,1.,t)*smoothstep(.04,.3,p.y-H);}' : ''}
 ${aurora ? `float glow=smoothstep(.45,1.,t)*(1.+.7*hand.z*exp(-dot(v,v)*14.));if(sky>.02){float k=curtain(p),l=curtain(p*vec2(.8,1.)+vec2(.37,-.07))*.55;c+=(mix(vec3(.10,.85,.48),vec3(.42,.30,.80),smoothstep(H+.30,H+.62,p.y))*(k+l))*glow*.75*sky;}
 if(wet>.5){vec2 r=vec2(q.x,2.*H-q.y);c+=vec3(.08,.60,.38)*curtain(r)*glow*.35;}` : ''}
 c+=(c*1.4+.05)*glint*.7;c*=1.+sway*near*(gust-.46)*.45*(1.-n*.6);
 c+=lamp*texture2D(D,q).r*mix(.6,1.05,n)*(1.+${f(0.03 + fire)}*(ns(vec2(T*5.,1.))+ns(vec2(T*11.,7.))-1.));
 ${beam ? `float turn=cos(T*.45),x=(p.x-${f(beam[0])})*1.6/(turn+sign(turn)*.05),y=p.y-${f(beam[1])};if(x>0.)c+=vec3(1.,.80,.50)*exp(-pow(y/(.010+.055*x),2.))*exp(-x*1.5)*.42*smoothstep(.25,.8,t)*mix(.35,1.,sky);` : ''}
 ${snow ? `float fall=(flakes(p,26.,.10)*.5+flakes(p+.31,15.,.13)*.75${outside ? '' : '+flakes(p+.73,8.,.17)'})*${outside ? 'clamp(m.b+sky,0.,1.)' : '1.'};c=mix(c,mix(vec3(.93,.94,.97),vec3(.62,.68,.82),n*.7),fall*${f(snow)});` : ''}
 gl_FragColor=vec4(c,1.);}`;

function scene(name, label, spec) {
  const at = places[`./${name}/at.json`], of = (m) => pictures[`./${name}/${m}.webp`];
  return (host, opts) => {
    const s = spec(at);
    return street(host, opts, { label, images: ['dusk', 'night', 'lit'].map(of), extra: [of('mask')], windows: at.windows, evening: 45, smoke: [], ...s, water: s.moves.water ? s.moves.horizon : 0, paint: paint(s.moves) });
  };
}
// A steady order for windows that light one by one
const turn = (name, k = 1) => { const x = Math.sin([...name].reduce((n, c) => n * 7 + c.charCodeAt(0), k)) * 4375.5; return x - Math.floor(x); };
const HOME = ['down1', 'down3', 'down2', 'up3', 'up1', 'attic', 'up2'];

export const mine = scene('mine', 'A painting of a tin mine on a sea cliff at sunset, with an engine house and a tall chimney.', (at) => ({
  moves: { horizon: at.horizon[0][1], water: 1, sun: at.horizon[0][0], stars: true }, smoke: [{ at: at.pots[0], big: 1.9 }, { at: at.pots[1], big: 0.7 }],
  eye: { wide: [[0.6, 0.5, 1.02], [0.62, 0.5, 1.14]], tall: [[0.58, 0.47, 1.04], [0.6, 0.47, 1.18]] }, light: (n, e) => (e > 0.3 + turn(n) * 0.3 ? 1 : 0),
}));
export const light = scene('light', 'A painting of a lighthouse on a granite point, and a steamship passing.', (at) => ({
  moves: { horizon: at.horizon[0][1], water: 1, stars: true, beam: at.lamp[0] }, smoke: [{ at: at.pots[0], big: 0.8 }, { at: at.funnel[0], big: 0.9 }],
  eye: { wide: [[0.52, 0.5, 1.02], [0.5, 0.5, 1.03]], tall: [[0.56, 0.46, 1.0], [0.63, 0.47, 1.12]] }, light: (n, e) => (e > (n === 'lamp' ? 0.2 : 0.3 + turn(n) * 0.3) ? 1 : 0),
}));
export const home = scene('home', 'A painting of a row of clapboard houses on a steep street, in the evening.', (at) => ({
  moves: { horizon: 0.42, stars: true }, smoke: at.pots.map((p) => ({ at: p, big: 1 })),
  eye: { wide: [[0.6, 0.5, 1.06], [0.64, 0.5, 1.2]], tall: [[0.64, 0.47, 1.0], [0.655, 0.47, 1.06]] },
  light: (n, e) => { const i = HOME.indexOf(n); return e >= (i < 0 ? 0.1 + turn(n) * 0.7 : 0.06 + i * 0.11) ? 1 : 0; },
}));
export const cabins = scene('cabins', 'A painting of red fishermen’s cabins on posts over still water, under snowy mountains and the northern lights.', (at) => ({
  moves: { horizon: 0.389, water: 0.6, stars: true, aurora: true }, smoke: at.pots.slice(0, 3).map((p, i) => ({ at: p, big: 1 - i * 0.2 })),
  eye: { wide: [[0.52, 0.5, 1.02], [0.56, 0.52, 1.08]], tall: [[0.58, 0.46, 1.0], [0.6, 0.47, 1.1]] }, light: (n, e) => (e > 0.12 + turn(n) * 0.4 ? 1 : 0),
}));
export const boats = scene('boats', 'A painting of open boats drawn up on a snowy beach, with a space between two of them, and a lantern on a post.', (at) => ({
  moves: { horizon: at.horizon[0][1], water: 1, stars: true, snow: 0.55 }, eye: { wide: [[0.52, 0.5, 1.02], [0.56, 0.52, 1.14]], tall: [[0.45, 0.5, 1.02], [0.52, 0.5, 1.2]] }, light: (n, e) => (e > 0.25 ? 1 : 0),
}));
export const fiddle = scene('fiddle', 'A painting of a fiddle and its bow on a table by a window, with a lamp, and snow outside.', () => ({
  moves: { snow: 0.7, outside: true, fire: 0.08 }, eye: { wide: [[0.52, 0.5, 1.02], [0.58, 0.44, 1.16]], tall: [[0.58, 0.48, 1.0], [0.64, 0.47, 1.04]] }, light: (n, e) => (e > 0.15 ? 1 : 0),
}));
export const lucca = scene('lucca', 'A painting of a stone farmhouse at the end of a white road, with cypresses, olive trees and poppies.', (at) => ({
  moves: { horizon: 0.4, stars: true }, smoke: [{ at: at.pots[0], big: 0.8 }], evening: 55,
  eye: { wide: [[0.58, 0.52, 1.02], [0.62, 0.52, 1.16]], tall: [[0.6, 0.48, 1.0], [0.63, 0.49, 1.16]] }, light: (n, e) => (e > 0.35 + turn(n) * 0.35 ? 1 : 0),
}));
// These two run the other way: from night to first light
export const shop = scene('shop', 'A painting of a snowy brick street before dawn. A baker’s window is lit, and full of loaves.', () => ({
  moves: { snow: 0.6 }, evening: 60, eye: { wide: [[0.56, 0.48, 1.04], [0.6, 0.42, 1.22]], tall: [[0.58, 0.45, 1.0], [0.61, 0.41, 1.1]] },
  light: (n, e) => (/^(shop|door|lamp)/.test(n) || (turn(n) < 0.3 && e > 0.3 + turn(n, 3) * 0.6) ? 1 : 0),
}));
export const oven = scene('oven', 'A painting of a bakehouse: a brick oven with a fire in it, and fresh loaves on a long table.', () => ({
  moves: { snow: 0.7, outside: true, fire: 0.22 }, evening: 60, eye: { wide: [[0.52, 0.48, 1.02], [0.57, 0.46, 1.12]], tall: [[0.55, 0.47, 1.0], [0.58, 0.46, 1.1]] }, light: () => 1,
}));
