/* relief.js: one relief renderer, three materials (gold, paper, satin).
   1. A shape is drawn in 2D canvas (white = raised).
   2. A distance transform turns each shape into a bevelled height field.
   3. A small WebGL shader lights it as gold, cotton paper or satin.
   No libraries. No ctx.filter (Safari doesn't support it reliably). */

export type Layer = { canvas: HTMLCanvasElement; bevel: number; height: number; round?: boolean; polish?: number };
export type Patch = { x: number; y: number; w: number; h: number; data: Uint8Array };
export type Material = 'gold' | 'paper' | 'satin';
export type SurfaceOptions = { map?: HTMLImageElement; patch?: Patch; keep?: boolean; ground?: string; deep?: string; silk?: string; sheen?: string; zoom?: number; lift?: number; seed?: [number, number] };
export type Surface = {
  draw: () => void;
  setMap: (img: HTMLImageElement, patch?: Patch) => void;
  state: { tilt: [number, number]; sweep: number; flash: number };
  canvas: HTMLCanvasElement;
  /* gives the WebGL context back to the browser */
  lose: () => void;
};

const INF = 1e20;
function edt1d(f: Float64Array, n: number, d: Float64Array, v: Uint16Array, z: Float64Array) {
  let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s;
    do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; const r = v[j]; d[q] = f[r] + (q - r) * (q - r); }
}
function edt(g: Float32Array, w: number, h: number) {
  const m = Math.max(w, h), f = new Float64Array(m), d = new Float64Array(m), v = new Uint16Array(m), z = new Float64Array(m + 1);
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1d(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1d(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; }
}
/* distance (px) from each inside pixel to the shape's edge, antialiased */
function insideDistance(cv: HTMLCanvasElement) {
  const w = cv.width, h = cv.height, a = cv.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data;
  const g = new Float32Array(w * h);
  for (let i = 0; i < g.length; i++) { const c = a[i * 4 + 3] / 255; g[i] = c <= 0 ? 0 : c >= 1 ? INF : Math.pow(Math.max(0, c - 0.5), 2); }
  edt(g, w, h);
  for (let i = 0; i < g.length; i++) g[i] = Math.sqrt(g[i]);
  return g;
}
const smooth = (t: number) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };

function boxBlur(src: Float32Array<ArrayBuffer>, w: number, h: number, r: number) {
  if (r < 1) return src;
  const t = new Float32Array(src.length), o = new Float32Array(src.length), n = 2 * r + 1;
  for (let y = 0; y < h; y++) { let s = 0; const k = y * w; for (let i = -r; i <= r; i++) s += src[k + Math.min(w - 1, Math.max(0, i))]; for (let x = 0; x < w; x++) { t[k + x] = s / n; s += src[k + Math.min(w - 1, x + r + 1)] - src[k + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += t[Math.min(h - 1, Math.max(0, i)) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
  return o;
}

/* layers: [{canvas, bevel, height}] ; height > 0 raised, < 0 struck in.
   Returns RGBA: normal.xy, polish mask, coverage of `outline` */
export function buildNormalMap(w: number, h: number, layers: Layer[], outline: HTMLCanvasElement | null, soften = 1, basePolish = 0) {
  let H = new Float32Array(w * h); const polish = new Float32Array(w * h).fill(basePolish);
  for (const L of layers) {
    const d = insideDistance(L.canvas);
    for (let i = 0; i < d.length; i++) {
      if (d[i] <= 0) continue;
      const t = L.round ? Math.sqrt(1 - Math.pow(1 - Math.min(1, (d[i] + L.bevel * .1) / L.bevel), 2)) : smooth(d[i] / L.bevel);
      H[i] += t * L.height; if (L.polish !== undefined) polish[i] += (L.polish - polish[i]) * smooth(d[i] / 1.5);
    }
  }
  H = boxBlur(H, w, h, soften);
  const cov = outline && insideDistance(outline), out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, l = H[y * w + Math.max(0, x - 1)], r = H[y * w + Math.min(w - 1, x + 1)], u = H[Math.max(0, y - 1) * w + x], b = H[Math.min(h - 1, y + 1) * w + x];
    let nx = (l - r) / 2, ny = (b - u) / 2; const q = 1 / Math.hypot(nx, ny, 1); nx *= q; ny *= q;
    out[i * 4] = Math.max(0, Math.min(255, (nx * 0.5 + 0.5) * 255 + .5)); out[i * 4 + 1] = Math.max(0, Math.min(255, (ny * 0.5 + 0.5) * 255 + .5));
    out[i * 4 + 2] = polish[i] * 255 + .5; out[i * 4 + 3] = cov ? 255 * smooth((cov[i] - 1.2) / 1.8) : 255;
  }
  return out;
}

const VS = `attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const COMMON = `precision highp float;varying vec2 uv;uniform vec2 res;uniform vec2 tilt;uniform float sweep;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
mat3 rot(vec2 t){float a=t.y,b=t.x;return mat3(cos(b),0.,-sin(b), 0.,1.,0., sin(b),0.,cos(b))*mat3(1.,0.,0., 0.,cos(a),sin(a), 0.,-sin(a),cos(a));}
vec3 tone(vec3 c){c=max(c,0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;

const GOLD = COMMON + `uniform sampler2D map;uniform float flash;
float box(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return (1.-smoothstep(-b,b,d.x))*(1.-smoothstep(-b,b,d.y));}
/* a photographer's product set: dark room, tall key softbox, strip light, top bounce */
float studio(vec3 r,float b){vec2 p=r.xy/(1.+max(r.z,-.6));
 float e=.13+.15*smoothstep(-.8,.9,p.y+p.x*.5);
 e+=.24*exp(-pow((p.x*.9+p.y*.55-.10-sweep)/.26,2.));               /* broad diagonal roll-off across the field */
 e+=2.3*box(p,vec2(-.40+sweep,.22),vec2(.13,.62),.05+b);
 e+=1.15*box(p,vec2(.52+sweep*.6,-.05),vec2(.05,.7),.03+b);
 e+=.75*box(p,vec2(.05,.80),vec2(.8,.12),.10+b);
 e+=.30*box(p,vec2(.1,-.75),vec2(.7,.10),.12+b);
 return e;}
void main(){vec4 m=texture2D(map,vec2(uv.x,1.-uv.y));if(m.a<.01){gl_FragColor=vec4(0.);return;}
 vec2 nxy=(m.xy*2.-1.)+(vec2(hash(uv*res),hash(uv*res+7.))-.5)*.006;float pol=m.z;
 vec2 px=uv*res;
 float grain=(sn(px*.85)-.5)*.075+(sn(px*.31+9.)-.5)*.035;         /* sandblasted field */
 float brush=(sn(vec2(px.x*.02,px.y*.9))-.5)*.02;
 nxy+=mix(vec2(grain,(sn(px*.8+31.)-.5)*.075),vec2(brush*.3,brush),pol);
 vec3 n=normalize(vec3(nxy,sqrt(max(.02,1.-dot(nxy,nxy)))));
 /* a cast bar is never perfectly flat */
 n=normalize(n+vec3((sn(uv*2.3+3.)-.5)*.16,(sn(uv*2.1+11.)-.5)*.16,0.));
 n=rot(tilt)*n;vec3 v=normalize(vec3((uv-.5)*vec2(-.95,-1.05),1.));
 vec3 r=reflect(-v,n);
 float b=mix(.42,.07,pol);
 float e=studio(r,b)*.80;
 if(pol>.7&&pol<.96)e=.40*(1.-exp(-e/.26));                     /* the field rolls off softly so the lettering always wins */
 e+=(1.-smoothstep(.0,.6,pol))*(.70+.30*uv.y+.5*dot(nxy,vec2(-.6,.8)));      /* frosted strike: bright from every angle */
 float f=pow(1.-max(dot(n,v),0.),5.);
 vec3 F=mix(vec3(.95,.57,.185),vec3(1.,.93,.78),f);
 vec3 c=F*e;c+=F*F*.10;                                   /* gold lighting itself */
 c*=mix(1.,.86,smoothstep(.0,.9,length(uv-.5)));
 c+=flash*vec3(1.6,1.25,.75);
 gl_FragColor=vec4(tone(c*.92)*m.a,m.a);}`;

const PAPER = COMMON + `uniform sampler2D map;uniform vec3 ground;
void main(){vec4 m=texture2D(map,vec2(uv.x,1.-uv.y));vec2 n2=m.xy*2.-1.;vec2 px=uv*res;
 n2+=vec2(sn(px*.55)-.5,sn(px*.55+40.)-.5)*.022+vec2(sn(px*.12)-.5,sn(px*.13+7.)-.5)*.018;
 vec3 n=normalize(vec3(n2,sqrt(max(.05,1.-dot(n2,n2)))));
 vec3 l=normalize(vec3(-.55+tilt.x*2.4,.62-tilt.y*2.4,.62));
 float d=dot(n,l)/max(.2,l.z);float s=clamp(1.+(d-1.)*.34,.52,1.10);
 vec3 c=ground*s;c=mix(c,c*vec3(.93,.90,.92),clamp(1.-s,0.,1.)*1.2);
 gl_FragColor=vec4(min(c,1.),1.);}`;

const SATIN = COMMON + `uniform sampler2D map;uniform float useMap;uniform vec3 deep;uniform vec3 silk;uniform vec3 sheen;uniform float zoom;uniform float lift;uniform vec2 seed;
float cloth(vec2 p){p+=seed;p=mat2(.82,.57,-.57,.82)*p;
 vec2 w=vec2(sn(p*.9+2.),sn(p*.9+17.))-.5;p+=w*1.15;
 float a=sn(vec2(p.x*2.1,p.y*.42));float b=sn(vec2(p.x*4.3+a*1.6,p.y*.8+4.));float c=sn(vec2(p.x*8.5+b*1.2,p.y*1.5+9.));
 return pow(a,1.25)*1.05+pow(b,1.6)*.36+c*.07;}
void main(){float asp=res.x/res.y;vec2 p=(uv-.5)*vec2(asp,1.)*zoom;float e=.006*zoom;
 float h=cloth(p);vec2 g=vec2(cloth(p+vec2(e,0.))-h,cloth(p+vec2(0.,e))-h)/e;
 vec4 m=vec4(.5,.5,0.,1.);if(useMap>.5){h=.45+.55*h;m=texture2D(map,vec2(uv.x,1.-uv.y));if(m.a<.01){gl_FragColor=vec4(0.);return;}}
 vec2 mm=m.xy*2.-1.;
 vec3 n=normalize(vec3(-g*.62+mm*2.2,1.));
 vec3 v=vec3(0.,0.,1.);
 vec3 l1=normalize(vec3(-.55+tilt.x*1.6+sweep,.70-tilt.y*1.6,.55)),l2=normalize(vec3(.75+tilt.x,-.25,.5));
 float d=max(dot(n,l1),0.),w=max(dot(n,l2),0.);
 float s1=pow(max(dot(n,normalize(l1+v)),0.),26.),s2=pow(max(dot(n,normalize(l2+v)),0.),14.);
 float shade=smoothstep(.12,.92,h);
 float weave=.965+.07*hash(floor(uv*res));
 vec3 c=deep*(.25+.5*h)+silk*(d*d*.55+w*.06)*weave+sheen*(s1*.30+s2*.05)*weave;
 c*=.16+.84*shade;c*=lift;
 gl_FragColor=vec4(tone(c*1.02)*m.a,m.a);}`;

function program(gl: WebGLRenderingContext, fs: string) {
  const mk = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) ?? 'shader'); return o; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); gl.useProgram(p);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'p'); const loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  return p;
}
const hex = (s: string) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
const lin = (c: number[]) => c.map(x => Math.pow(x, 2.2));
const rgb = (c: number[]) => c as [number, number, number];

/* mount one lit surface on a canvas. Returns {draw, setMap, set} */
export function surface(canvas: HTMLCanvasElement, material: Material, opts: SurfaceOptions = {}): Surface | null {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!opts.keep });
  if (!gl) return null;
  const p = program(gl, { gold: GOLD, paper: PAPER, satin: SATIN }[material]), U = (n: string) => gl.getUniformLocation(p, n);
  const st: Surface['state'] = { tilt: [0, 0], sweep: 0, flash: 0 };
  /* map is an <img> of a baked normal map; patch is a small live-computed area (the guest's name) */
  let tex: WebGLTexture | null = null;
  const setMap = (img: HTMLImageElement, patch?: Patch) => {
    if (tex) gl.deleteTexture(tex); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    if (patch) gl.texSubImage2D(gl.TEXTURE_2D, 0, patch.x, patch.y, patch.w, patch.h, gl.RGBA, gl.UNSIGNED_BYTE, patch.data);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  if (opts.map) setMap(opts.map, opts.patch);
  const draw = () => {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U('res'), canvas.width, canvas.height); gl.uniform2f(U('tilt'), ...st.tilt); gl.uniform1f(U('sweep'), st.sweep);
    if (material === 'gold') gl.uniform1f(U('flash'), st.flash);
    if (material === 'paper') gl.uniform3f(U('ground'), ...rgb(hex(opts.ground || '#F1F0EF')));
    if (material === 'satin') { gl.uniform1f(U('useMap'), opts.map ? 1 : 0); gl.uniform3f(U('deep'), ...rgb(lin(hex(opts.deep || '#2A0810')))); gl.uniform3f(U('silk'), ...rgb(lin(hex(opts.silk || '#7A1629')))); gl.uniform3f(U('sheen'), ...rgb(lin(hex(opts.sheen || '#D99A8F')))); gl.uniform1f(U('zoom'), opts.zoom || 2.2); gl.uniform1f(U('lift'), opts.lift || 1); gl.uniform2f(U('seed'), ...(opts.seed || [0, 0])); }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { draw, setMap, state: st, canvas, lose: () => gl.getExtension('WEBGL_lose_context')?.loseContext() };
}
