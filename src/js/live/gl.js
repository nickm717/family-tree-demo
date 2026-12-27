// Shared by the painted scenes: the paper's wobble, loading paintings, and feeding the graphics card.
export const COMMON=`precision highp float;uniform float T,t;uniform vec2 look;uniform vec3 hand;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*ns(p);p=p*2.03+7.1;w*=.5;}return a;}`;
export const VP=`attribute vec4 a;attribute vec2 b;varying vec2 uv;varying vec3 v;uniform vec4 box;void main(){uv=a.zw;v=vec3(b,0);gl_Position=vec4(a.xy*box.xy+box.zw,0,1);}`;

export function program(gl,v,f){const p=gl.createProgram();[[35633,v],[35632,f]].forEach(([k,s])=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,35713))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});gl.linkProgram(p);const u={};return{p,u:(n)=>u[n]??=gl.getUniformLocation(p,n),a:(n)=>gl.getAttribLocation(p,n)}}
export const picture = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export function texture(gl, image) {
  const t = gl.createTexture(); gl.bindTexture(3553, t); gl.pixelStorei(37440, 1); gl.texImage2D(3553, 0, 6408, 6408, 5121, image);
  [[10242, 33071], [10243, 33071], [10241, 9729], [10240, 9729]].forEach(([k, v]) => gl.texParameteri(3553, k, v));
  return t;
}
export function feed(gl, p, buffer, list, stride) {
  gl.bindBuffer(34962, buffer); for (let i = 0; i < 4; i += 1) gl.disableVertexAttribArray(i);
  list.forEach(([n, k, o]) => { const l = p.a(n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, 5126, false, stride, o); });
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (x) => x * x * (3 - 2 * x);
