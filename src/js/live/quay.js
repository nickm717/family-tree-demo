// A quay in the mist, and a ship. The mist never quite goes.
// Imagined, and nobody is shown. It thins while the words are read, and more where the hand is.
import day from './quay/day.webp';
import mask from './quay/mask.webp';
import { COMMON } from './gl.js';
import { street } from './street.js';

const HORIZON = 0.4356;
// A the painting; E what is solid (r), how near it is (g) and what is water (b)
const PAINT = COMMON + `varying vec2 uv;uniform sampler2D A,B,C,D,E;uniform vec4 rip[10];const float H=${HORIZON};
void main(){vec2 p=uv,a=vec2(1.6,1.);float boil=floor(T*7.);vec2 wob=(vec2(ns(p*vec2(150.,90.)+boil*3.7),ns(p*vec2(140.,95.)-boil*5.1))-.5)*.0013,q=p+look*.004+wob;vec3 m=texture2D(E,q).rgb;float n=smoothstep(0.,1.,t),wet=step(.5,m.b),sky=step(m.r+m.b,.5),glint=0.;
 if(wet>.5){float z=1./(H-p.y+.03),d=clamp((H-p.y)*7.,0.,1.);q+=(vec2(fb(vec2(p.x*z*.8+T*.09,z*.8+T*.3)),fb(vec2(p.x*z*.7-T*.07,z*1.3+T*.4)))-.47)*vec2(.012,.010)*(.12+d);
  for(int k=0;k<10;k++){vec4 r=rip[k];if(r.w<=0.)continue;float age=T-r.z;vec2 v=(p-r.xy)*vec2(1.6,5.);float e=length(v)/.13,f=age*.4,u=exp(-pow((e-f)*10.,2.))*exp(-age*1.2)*r.w;glint+=u*max(0.,sin((e-f)*38.+.6));}
  if(texture2D(E,q).b<.5)q=p;}
 vec3 c=texture2D(A,clamp(q,.002,.998)).rgb;c+=(c*1.4+.05)*glint*.6;
 // How far off each thing is decides how much mist lies in front of it; the mist itself drifts in two layers
 float far=sky>.5?140.:min(18./max(m.g,.02),420.),low=1.-smoothstep(H-.02,H+.52,p.y);
 float drift=fb(vec2(p.x*1.7-T*.020,p.y*3.4+T*.006))*.65+fb(vec2(p.x*3.9+T*.031,p.y*7.-T*.010)+3.)*.45;
 vec2 v=(p-hand.xy)*a;float open=1.-hand.z*.72*exp(-dot(v,v)*16.)*(.65+.7*fb(p*6.-T*.08));
 float thick=mix(.0400,.0180,n)*(.30+1.45*drift)*mix(.42,1.25,low)*open,mist=1.-exp(-max(0.,far-15.)*thick);
 vec3 pale=mix(vec3(.70,.72,.73),vec3(.93,.86,.76),smoothstep(.95,.0,length((p-vec2(.10,H+.24))*a)))*(.94+.14*drift);
 pale=mix(pale*vec3(.93,.96,1.),pale*vec3(1.02,.99,.95),n);
 c=mix(c,pale,clamp(mist,0.,.975));gl_FragColor=vec4(c,1.);}`;

export const quay = (host, opts) => street(host, opts, {
  label: 'A painting of a stone quay in the mist, with a sailing ship alongside and trunks left on the ground.',
  images: [day, day, day], windows: [], evening: 45, paint: PAINT, extra: [mask], water: HORIZON, smoke: [],
  eye: { wide: [[0.52, 0.52, 1.02], [0.55, 0.5, 1.12]], tall: [[0.5, 0.5, 1.02], [0.54, 0.5, 1.16]] },
  light: () => 0,
});
