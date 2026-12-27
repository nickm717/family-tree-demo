// Water that rises or falls through a painting. Three pictures of one view: without the water (dry), with it (wet),
// and without it but with the windows lit; and a mask that says how high everything stands, so the edge of the water
// follows the ground. Wind crosses the grass and it bends away from the hand; the water rings where it is touched.
import { COMMON } from './gl.js';

/** `horizon`; `light` [x, y] of the sun or moon and `size`; `grass`, how high up the picture the near grass reaches;
 *  `night`, true for moonlight. Heights run from 0 to 1, as in the mask. */
export const tide = ({ horizon, light, size, grass, night }) => COMMON + `varying vec2 uv;uniform sampler2D A,B,C,D,E;uniform vec4 rip[10];uniform float level,ends;const float H=${horizon.toFixed(4)};
void main(){vec2 p=uv,a=vec2(1.6,1.);float boil=floor(T*7.);vec2 wob=(vec2(ns(p*vec2(150.,90.)+boil*3.7),ns(p*vec2(140.,95.)-boil*5.1))-.5)*.0014,q=p+look*.004+wob;vec3 m=texture2D(E,q).rgb;float n=smoothstep(0.,1.,t),sky=step(m.r+m.b,.5);
 // The edge runs in and out a little, as water does
 float edge=level+(fb(vec2(p.x*34.,p.y*60.)+T*.16)-.47)*.022+.004*sin(T*.7+p.x*21.),under=max(step(.5,m.b),(1.-sky)*smoothstep(.013,-.013,m.g-edge)),glint=0.;
 float near=clamp((${grass.toFixed(3)}-p.y)/${grass.toFixed(3)},0.,1.)*(1.-under),gust=fb(vec2(p.x*2.6-T*${night ? '.16' : '.38'},p.y*1.6+T*.05));vec2 g=q,w=q;
 if(near>0.&&m.g>.62&&sky<.5){vec2 v=(p-hand.xy)*a;float push=hand.z*exp(-dot(v,v)*55.),blade=ns(vec2(p.x*70.,p.y*9.));g.x+=near*((gust-.46)*${night ? '.012' : '.026'}*(.5+blade)+.0016*sin(T*1.9+p.x*50.+blade*6.));g.x-=near*push*sign(v.x+1e-4)*min(1.,abs(v.x)*18.)*.018*(.6+.8*blade);if(texture2D(E,g).g<.62)g=q;}
 if(sky>.5){g.x+=(fb(vec2(p.x*2.6+T*.010,p.y*7.))-.5)*.018*smoothstep(.02,.25,p.y-H);if(texture2D(E,g).r+texture2D(E,g).b>.4)g=p+wob;}
 float z=1./(H-p.y+.03),d=clamp((H-p.y)*7.,0.,1.);
 if(under>0.){w+=(vec2(fb(vec2(p.x*z*.8+T*.10,z*.8+T*.35)),fb(vec2(p.x*z*.7-T*.08,z*1.3+T*.5)))-.47)*vec2(.012,.010)*(.12+d);
  for(int k=0;k<10;k++){vec4 r=rip[k];if(r.w<=0.)continue;float age=T-r.z;vec2 v=(p-r.xy)*vec2(1.6,5.);float e=length(v)/.13,f=age*.4,u=exp(-pow((e-f)*10.,2.))*exp(-age*1.2)*r.w;glint+=u*max(0.,sin((e-f)*38.+.6));}
  w.y=min(w.y,H-.002);}
 g=clamp(g,.002,.998);w=clamp(w,.002,.998);
 vec3 dry=texture2D(A,g).rgb,wet=texture2D(B,w).rgb,lamp=max(texture2D(C,g).rgb-texture2D(A,g).rgb,0.);
 // Where water lies in both pictures there is nothing to uncover
 float still=smoothstep(ends+.012,ends-.012,m.g);wet=mix(wet,texture2D(A,w).rgb,still*(1.-smoothstep(ends,ends+.12,level)));
 float line=(1.-step(.5,m.b))*(1.-sky)*smoothstep(.03,.0,abs(m.g-edge)),damp=(1.-under)*(1.-sky)*smoothstep(.16,.0,m.g-edge);
 dry*=1.-damp*.24;vec3 c=mix(dry,wet,under);c+=line*under*${night ? 'vec3(.20,.24,.31)' : 'vec3(.34,.29,.25)'}*(.35+.65*ns(vec2(p.x*130.+T*.3,p.y*90.)))*.8;
 vec2 s=vec2(${light.map((v) => v.toFixed(4)).join()});float far=length((p-s)*a+wob*2.);
 ${night
    ? `c*=mix(vec3(1.08),vec3(.92,.94,1.),n);if(sky>.5){c+=vec3(.55,.66,.86)*(exp(-far*6.)*.16+exp(-far*24.)*.34);c=mix(c,vec3(.97,.97,.90)*(.93+.07*ns(p*70.)),smoothstep(${size.toFixed(4)},${(size * 0.9).toFixed(4)},far));vec2 k=p*vec2(96.,60.),i=floor(k);float r=h1(i);vec2 o=vec2(h1(i+3.),h1(i+9.))*.7+.15;c+=vec3(.95,.96,1.)*step(.90,r)*smoothstep(.13*(r-.6)*3.,.02,length(fract(k)-o))*(.4+.3*sin(T*(1.+r*2.)+r*90.)+1.5*hand.z*exp(-dot((p-hand.xy)*a,(p-hand.xy)*a)*60.))*smoothstep(.05,.3,p.y-H)*smoothstep(.04,.2,far);}`
    : `c*=mix(vec3(1.),vec3(.84,.79,.82),n);vec3 glow=vec3(1.,.55,.25);c+=glow*(exp(-far*4.)*.20+exp(-far*16.)*.34)*mix(.25,1.,sky)*(.6+.4*n);if(sky>.5)c=mix(c,vec3(1.,.95,.78),smoothstep(${size.toFixed(4)},${(size * 0.9).toFixed(4)},far));`}
 if(under>0.){float lane=exp(-pow((p.x-s.x)/(.022+.20*(H-p.y)),2.)),tw=smoothstep(.50,.74,ns(vec2(p.x*z*2.6,z*2.4+T*1.1))*.55+ns(vec2(p.x*z*6.-T*.4,z*5.+T*1.6))*.5);c+=under*${night ? 'vec3(.62,.72,.90)' : 'vec3(1.,.70,.42)'}*lane*(.05+tw*.6);c+=(c*1.5+.06)*glint*.7*under;}
 c*=1.+near*(gust-.46)*${night ? '.22' : '.45'}*step(.62,m.g);
 c+=lamp*(1.-under)*texture2D(D,p).r*mix(.7,1.1,n)*(1.+.05*sin(T*2.7)*sin(T*1.3));
 gl_FragColor=vec4(c,1.);}`;

/** Moves the water from one height to another: still for `wait` seconds, then `take` seconds on the way.
 *  Where a scene has `quiet`, as on a cover, it stays where it was. */
export function water(from, to, wait, take) {
  let level = from;
  return {
    get level() { return level; },
    step: ({ since, calm, hold }) => { const u = hold ? 0 : calm ? 1 : Math.max(0, Math.min(1, (since - wait) / take)); level = from + (to - from) * u * u * (3 - 2 * u); },
    uniforms: (gl, p) => { gl.uniform1f(p.u('level'), level); gl.uniform1f(p.u('ends'), Math.min(from, to)); },
  };
}
