// A cottage above the sea, for a cover: the sun goes down behind the water while the title is read.
// Imagined, and nobody is shown. Wind crosses the grass and it bends away from the hand; the water rings; the windows light.
import dusk from './shore/dusk.webp';
import night from './shore/night.webp';
import lit from './shore/lit.webp';
import mask from './shore/mask.webp';
import { COMMON } from './gl.js';
import { street } from './street.js';

// Where things are on the painting, from the bottom left, 0 to 1
const WINDOWS = [
  ['left', [[0.6445, 0.4115], [0.6602, 0.4114], [0.6601, 0.4333], [0.6445, 0.4335]]],
  ['right', [[0.776, 0.4101], [0.7924, 0.4099], [0.7924, 0.4323], [0.776, 0.4325]]],
];
const HORIZON = 0.4781, SUN = 0.548;

// A dusk, B night, C night with the windows lit, D the lamplight, E what is land (r), islands (g) and sea (b)
const PAINT = COMMON + `varying vec2 uv;uniform sampler2D A,B,C,D,E;uniform vec4 rip[10];const float H=${HORIZON};
void main(){vec2 p=uv,a=vec2(1.6,1.);float boil=floor(T*7.);vec2 wob=(vec2(ns(p*vec2(150.,90.)+boil*3.7),ns(p*vec2(140.,95.)-boil*5.1))-.5)*.0014,q=p+look*.004+wob;vec3 m=texture2D(E,q).rgb;float sky=clamp(1.-m.r-m.g-m.b,0.,1.),n=smoothstep(0.,1.,t);
 float near=clamp((.30-p.y)/.30,0.,1.),gust=fb(vec2(p.x*2.6-T*.42,p.y*1.6+T*.05)),glint=0.;
 if(p.y<.32){vec2 v=(p-hand.xy)*a;float push=hand.z*exp(-dot(v,v)*55.);float blade=ns(vec2(p.x*70.,p.y*9.));q.x+=near*((gust-.46)*.030*(.5+blade)+.0022*sin(T*2.1+p.x*50.+blade*6.));q.x-=near*push*sign(v.x+1e-4)*min(1.,abs(v.x)*18.)*.020*(.6+.8*blade);q.y+=near*push*.010;}
 if(sky>.5){q.x+=(fb(vec2(p.x*2.6+T*.010,p.y*7.))-.5)*.020*smoothstep(.02,.25,p.y-H);if(dot(texture2D(E,q).rgb,vec3(1.))>.5)q=p+wob;}
 if(m.b>.5){float z=1./(H-p.y+.02),d=clamp((H-p.y)*9.,0.,1.);q+=(vec2(fb(vec2(p.x*z*.8+T*.12,z*.8+T*.5)),fb(vec2(p.x*z*.7-T*.1,z*1.3+T*.7)))-.47)*vec2(.014,.012)*(.15+d);
  for(int k=0;k<10;k++){vec4 r=rip[k];if(r.w<=0.)continue;float age=T-r.z;vec2 v=(p-r.xy)*vec2(1.6,6.);float e=length(v)/.13,f=age*.4,w=exp(-pow((e-f)*10.,2.))*exp(-age*1.2)*r.w;glint+=w*max(0.,sin((e-f)*38.+.6));}
  if(texture2D(E,q).b<.5)q=p;}
 q=clamp(q,.002,.998);vec3 day=texture2D(A,q).rgb,dark=pow(texture2D(B,q).rgb,vec3(1.16,1.12,1.06)),lamp=max(texture2D(C,q).rgb-texture2D(B,q).rgb,0.);
 // Low light first warms the land, then leaves it
 vec3 warm=day*mix(vec3(1.),vec3(1.03,.88,.78),smoothstep(0.,.45,t));vec3 c=mix(warm,dark,smoothstep(.15,1.,t));
 vec2 s=vec2(${SUN},H+.125-t*.42);float d=length((p-s)*a+wob*2.),up=1.-smoothstep(.25,.75,t);
 c+=vec3(1.,.50,.20)*(exp(-d*5.)*.34+exp(-d*20.)*.42)*up*mix(.22,1.,sky);c=mix(c,vec3(1.,.93,.74),smoothstep(.0365,.0335,d)*step(.5,sky));
 if(m.b>.5){float z=1./(H-p.y+.02),lane=exp(-pow((p.x-${SUN})/(.030+.28*(H-p.y)),2.)),tw=smoothstep(.50,.72,ns(vec2(p.x*z*2.6,z*2.4+T*1.3))*.55+ns(vec2(p.x*z*6.-T*.5,z*5.+T*1.9))*.5);c+=vec3(1.,.62,.30)*lane*(.12+tw*.75)*up;c+=(c*1.5+.06)*glint*.7;}
 c*=1.+near*(gust-.46)*.55*(1.-n*.6)*step(.5,m.r);
 if(sky>.5){vec2 g=p*vec2(96.,60.),i=floor(g);float r=h1(i);vec2 o=vec2(h1(i+3.),h1(i+9.))*.7+.15;c+=vec3(1.,.95,.85)*step(.87,r)*smoothstep(.13*(r-.6)*3.,.02,length(fract(g)-o))*(.5+.4*sin(T*(1.+r*2.)+r*90.)+1.5*hand.z*exp(-dot((p-hand.xy)*a,(p-hand.xy)*a)*60.))*smoothstep(.62,1.,t)*smoothstep(.04,.3,p.y-H);}
 c+=lamp*texture2D(D,q).r*mix(.6,1.1,n)*(1.+.05*sin(T*2.7)*sin(T*1.3));
 gl_FragColor=vec4(c,1.);}`;

export const shore = (host, opts) => street(host, opts, {
  label: 'A painting of a thatched cottage above the sea at sunset, with islands on the horizon.',
  images: [dusk, night, lit], windows: WINDOWS, evening: 45, paint: PAINT, extra: [mask], water: HORIZON,
  smoke: [{ at: [0.8106, 0.5419], big: 1.2 }],
  eye: { wide: [[0.66, 0.5, 1.04], [0.66, 0.46, 1.2]], tall: [[0.62, 0.46, 1.12], [0.68, 0.45, 1.35]] },
  light: (name, e) => (e > (name === 'left' ? 0.34 : 0.48) ? 1 : 0),
});
