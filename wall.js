/* =====================================================
   BURZENIE ŚCIANY – animacja 3D (WebGL2, bez bibliotek)
   Cały ruch zależy wyłącznie od pozycji przewijania, więc działa też wstecz.
   ===================================================== */
(() => {
  const sec = document.querySelector('.demolition'), cv = document.querySelector('#wall');
  const caps = [...document.querySelectorAll('.demolition .cap')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = !still && cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  const flat = () => sec.classList.add('flat'); // bez animacji: samo zdjęcie i napis końcowy
  if (!gl) return flat();

  /* ---------- scenariusz ---------- */
  const SEC = 12;                    // ile „sekund” ruchu mieści się w całym przewinięciu
  const HITS = [
    { t: .20, x: -.23, y: .12, roll: -.42, tile: 2.5, brick: 0.75 },
    { t: .39, x: .24, y: -.02, roll: .38, tile: 3.3, brick: 1.65 },
    { t: .58, x: .0, y: .04, roll: -.3, tile: 99, brick: 99 }
  ];
  const DIST = 10, FOV = 40 * Math.PI / 180, VH = 2 * DIST * Math.tan(FOV / 2), ARM = 4.6;

  /* ---------- shadery ---------- */
  const FRAG = `#version 300 es
  precision highp float;
  in vec3 vL; in vec3 vN; in vec3 vW; in vec3 vLN; flat in vec3 vS; flat in float vSeed; flat in float vType;
  uniform vec3 uHead; uniform float uFlash;
  out vec4 o;
  float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){
    vec3 N=normalize(vN), V=normalize(vec3(0,0,${DIST}.)-vW), L=normalize(vec3(.55,.75,.8));
    vec3 q=vL+vSeed*37.; float g=n(q*9.)*.6+n(q*26.)*.4, spec=0., gloss=20.; vec3 c;
    vec2 e=vS.xy*.5-abs(vL.xy); float edge=min(e.x,e.y);
    if(vType<.5){                                   // cegła
      c=mix(vec3(.50,.20,.12),vec3(.72,.34,.20),fract(vSeed*7.3));
      c*=.62+g*.7; c=mix(c,vec3(.23,.12,.09),smoothstep(.72,.9,n(q*4.))*.6);
      if(abs(vLN.z)>.5) c=mix(vec3(.60,.56,.49)*(.7+g*.5),c,smoothstep(.022,.04,edge+(g-.5)*.02));
    }else if(vType<1.5){                            // płytka
      vec3 mint=mix(vec3(.55,.70,.64),vec3(.64,.77,.70),fract(vSeed*5.1));
      c=fract(vSeed*11.7)>.93?vec3(.93,.68,.20):mint;
      c*=.95+n(q*2.)*.08; c*=1.-.16*smoothstep(.10,.0,edge)*n(vW*2.5);
      if(vLN.z>.5){ c=mix(vec3(.42,.41,.37)*(.7+g*.5),c,smoothstep(.012,.02,edge)); spec=.55*smoothstep(.012,.03,edge); gloss=46.; }
      else c=vec3(.66,.56,.46)*(.6+g*.6);
    }else if(vType<2.5){                            // stal
      c=vec3(.21,.22,.23)*(.75+g*.4); c=mix(c,vec3(.55),smoothstep(.62,.74,abs(vL.z))*(.6+g*.4)); spec=.9; gloss=28.;
    }else{                                          // trzonek
      c=vL.y<2.1?vec3(.07):vL.y>3.9?vec3(.07):vec3(1.,.72,.06); c*=.85+g*.2; spec=.35; gloss=34.;
    }
    float d=max(dot(N,L),0.), rim=max(dot(N,normalize(vec3(-.3,.35,-1.))),0.);
    vec3 col=c*(vec3(.30,.31,.35)+vec3(1.,.93,.80)*d*.95+vec3(1.,.80,.45)*rim*.9);
    col+=vec3(1.,.95,.85)*spec*pow(max(dot(N,normalize(L+V)),0.),gloss);
    if(vType<1.5){                                  // cień młota na ścianie
      float dz=max(uHead.z-vW.z,0.); vec2 s=uHead.xy-vec2(.55,.75)*dz*.42;
      col*=1.-.62*(1.-smoothstep(.25,.75+dz*.45,length(vW.xy-s)))*exp(-dz*.25);
      col*=1.-.28*smoothstep(2.,7.,length(vW.xy*vec2(.7,1.)));
    }
    col+=c*uFlash*.35;
    o=vec4(pow(col,vec3(.88)),1.);
  }`;
  const VS_WALL = `#version 300 es
  layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
  layout(location=2) in vec3 iC; layout(location=3) in vec3 iS; layout(location=4) in vec3 iV;
  layout(location=5) in vec4 iR; layout(location=6) in vec3 iM; // iM: chwila oderwania, ziarno, typ
  uniform mat4 uVP; uniform float uP;
  out vec3 vL; out vec3 vN; out vec3 vW; out vec3 vLN; flat out vec3 vS; flat out float vSeed; flat out float vType;
  vec3 rot(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
  void main(){
    float t=max(uP-iM.x,0.)*${SEC}.; vec3 l=aP*iS*(t>0.?.97:1.);
    vec3 k=normalize(iR.xyz); float a=iR.w*t;
    vec3 w=iC+rot(l,k,a)+iV*t+vec3(0,-4.6,0)*t*t;
    vL=aP*iS; vS=iS; vLN=aN; vN=rot(aN,k,a); vW=w; vSeed=iM.y; vType=iM.z;
    gl_Position=t>4.?vec4(2,2,2,1):uVP*vec4(w,1);
  }`;
  const VS_HAM = `#version 300 es
  layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
  uniform mat4 uVP,uM; uniform float uT;
  out vec3 vL; out vec3 vN; out vec3 vW; out vec3 vLN; flat out vec3 vS; flat out float vSeed; flat out float vType;
  void main(){ vec4 w=uM*vec4(aP,1); vL=aP; vLN=aN; vN=mat3(uM)*aN; vW=w.xyz; vS=vec3(9); vSeed=.37; vType=uT; gl_Position=uVP*w; }`;
  const VS_DUST = `#version 300 es
  layout(location=0) in vec3 aO; layout(location=1) in vec3 aD; layout(location=2) in vec3 aK; // aK: chwila, rozmiar, ziarno
  uniform mat4 uVP; uniform float uP,uPx; out float vA; flat out float vSd;
  void main(){
    float t=(uP-aK.x)*${SEC}.; vec3 p=aO+aD*(1.-exp(-t*1.5))+vec3(0,.18*t-.05*t*t,0);
    vA=t<0.?0.:smoothstep(0.,.12,t)*exp(-t*.7)*.34; vSd=aK.z;
    gl_Position=vA<.003?vec4(2,2,2,1):uVP*vec4(p,1);
    gl_PointSize=min(aK.y*(1.+t*.45)*uPx/max(gl_Position.w,1.),uPx*.13);
  }`;
  const FS_DUST = `#version 300 es
  precision mediump float; in float vA; flat in float vSd; out vec4 o;
  void main(){ vec2 u=gl_PointCoord*2.-1.; float r=length(u+.16*vec2(sin(u.y*5.+vSd*40.),cos(u.x*4.+vSd*70.)));
    float a=smoothstep(1.,.05,r)*vA; o=vec4(mix(vec3(.80,.73,.62),vec3(.95,.89,.78),vSd)*a,a); }`;

  function program(vs, fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => {
      const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('wall.js:', gl.getShaderInfoLog(s));
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('wall.js: shader');
    return new Proxy({ p }, { get: (o, k) => k in o ? o[k] : (o[k] = gl.getUniformLocation(p, k)) });
  }
  let wallP, hamP, dustP;
  try { wallP = program(VS_WALL, FRAG); hamP = program(VS_HAM, FRAG); dustP = program(VS_DUST, FS_DUST); }
  catch (e) { console.warn(e.message); return flat(); }

  /* ---------- geometria ---------- */
  const buffer = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); return b; };
  const attribs = (sizes, div = 0, from = 0) => {
    const stride = sizes.reduce((a, b) => a + b) * 4; let off = 0;
    sizes.forEach((n, i) => { const l = from + i; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(l, div); off += n * 4; });
  };
  const cube = [];
  for (let ax = 0; ax < 3; ax++) for (const s of [1, -1]) {
    const nrm = [0, 0, 0]; nrm[ax] = s;
    [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => {
      const p = [0, 0, 0]; p[ax] = s / 2; p[(ax + 1) % 3] = u / 2 * s; p[(ax + 2) % 3] = v / 2; cube.push(...p, ...nrm);
    });
  }
  // bryła obrotowa z pierścieni [promień, położenie]; axis: 2 = wzdłuż z, 1 = wzdłuż y
  function lathe(rings, n, axis, smooth) {
    const out = [], put = (r, h, a) => axis === 2 ? [r * Math.cos(a), r * Math.sin(a), h] : [r * Math.sin(a), h, r * Math.cos(a)];
    for (let i = 0; i < rings.length - 1; i++) {
      const [r0, h0] = rings[i], [r1, h1] = rings[i + 1], len = Math.hypot(r1 - r0, h1 - h0) || 1;
      const nr = (h1 - h0) / len, nh = -(r1 - r0) / len;
      for (let k = 0; k < n; k++) {
        const a0 = (k + .5) / n * Math.PI * 2, a1 = (k + 1.5) / n * Math.PI * 2, am = (a0 + a1) / 2;
        const N = a => put(nr, nh, smooth ? a : am);
        [[r0, h0, a0], [r0, h0, a1], [r1, h1, a1], [r0, h0, a0], [r1, h1, a1], [r1, h1, a0]].forEach(([r, h, a]) => out.push(...put(r, h, a), ...N(a)));
      }
    }
    return out;
  }
  const mesh = data => { const v = gl.createVertexArray(); gl.bindVertexArray(v); buffer(data); attribs([3, 3]); return { v, n: data.length / 6 }; };
  const head = mesh(lathe([[0, -.78], [.36, -.78], [.45, -.66], [.45, -.34], [.36, -.2], [.36, .2], [.45, .34], [.45, .66], [.36, .78], [0, .78]], 8, 2, false));
  const handle = mesh(lathe([[0, -1.4], [.13, -1.4], [.13, 2.1], [.095, 2.15], [.095, 3.9], [.125, 3.95], [.125, ARM + .42], [.1, ARM + .47], [0, ARM + .47]], 18, 1, true));

  const cubeBuf = buffer(cube);
  let wallVao, wallN, instBuf, dustVao, dustN, dustBuf, hits;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function build(aspect) {
    seed = 7;
    const W = VH * aspect * 1.12, H = VH * 1.12, k = aspect < 1 ? .62 : 1;
    hits = HITS.map(h => ({ ...h, x: h.x * VH * aspect, y: h.y * VH }));
    const data = [];
    const add = (x, y, z, sx, sy, sz, type) => {
      const field = type ? 'tile' : 'brick'; let rel = 9, src = hits[2];
      for (const h of hits) {
        const d = Math.hypot(x - h.x, (y - h.y) * 1.1), R = h[field] * (h[field] > 50 ? 1 : k) * (.82 + rnd() * .36);
        if (d < R) { rel = h.t + d * (h === hits[2] ? .0105 : .005) + rnd() * .006; src = h; break; }
      }
      const dx = x - src.x, dy = y - src.y, d = Math.hypot(dx, dy) + .35, push = (type ? 2.6 : 3.4) / (.6 + d * .55);
      const front = type ? 1.2 + rnd() * 3.2 : (rnd() < .3 ? 1.5 + rnd() * 3 : -1.5 - rnd() * 3.5);
      data.push(x, y, z, sx, sy, sz,
        dx / d * push + (rnd() - .5) * 1.1, dy / d * push + rnd() * 1.6, front * (.5 + push * .35),
        rnd() - .5, rnd() - .5, rnd() - .5 + .01, (rnd() - .5) * (type ? 11 : 7), rel, rnd(), type);
    };
    const bw = .92 * k, bh = .4 * k, rows = Math.ceil(H / bh), cols = Math.ceil(W / bw) + 1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) add((c - cols / 2 + (r % 2 ? .5 : 0) + .25) * bw, (r - rows / 2 + .5) * bh, 0, bw, bh, .42 * k, 0);
    const ts = .56 * k, tr = Math.ceil(H / ts), tc = Math.ceil(W / ts);
    for (let r = 0; r < tr; r++) for (let c = 0; c < tc; c++) add((c - tc / 2 + .5) * ts, (r - tr / 2 + .5) * ts, .21 * k + .035, ts, ts, .06, 1);
    [instBuf, dustBuf].forEach(b => b && gl.deleteBuffer(b)); [wallVao, dustVao].forEach(v => v && gl.deleteVertexArray(v));
    wallVao = gl.createVertexArray(); gl.bindVertexArray(wallVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); attribs([3, 3]);
    instBuf = buffer(data); attribs([3, 3, 3, 4, 3], 1, 2); wallN = data.length / 16;
    const dust = [];
    hits.forEach((h, i) => { for (let j = 0; j < [90, 130, 260][i]; j++) {
      const a = rnd() * Math.PI * 2, s = Math.sqrt(rnd()) * [2.2, 3, 5.2][i] * k, spread = i === 2 ? W * .35 : .4;
      dust.push(h.x + (rnd() - .5) * spread, h.y + (rnd() - .5) * spread * .6, .3, Math.cos(a) * s, Math.sin(a) * s * .75, rnd() * 2.6, h.t + rnd() * (i === 2 ? .05 : .008), .7 + rnd() * 1.5, rnd());
    } });
    dustVao = gl.createVertexArray(); gl.bindVertexArray(dustVao); dustBuf = buffer(dust); attribs([3, 3, 3]); dustN = dust.length / 9;
  }

  /* ---------- macierze ---------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) o[c * 4 + r] += a[i * 4 + r] * b[c * 4 + i]; return o; };
  const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const rx = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const rz = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const persp = asp => { const f = 1 / Math.tan(FOV / 2), n = .3, fr = 40; return new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + n) / (n - fr), -1, 0, 0, 2 * fr * n / (n - fr), 0]); };
  const cl = v => Math.min(1, Math.max(0, v)), seg = (p, a, b) => cl((p - a) / (b - a)), io = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

  /* ---------- młot ---------- */
  function hammer(p) {
    const UP = .98; let ang = UP, a = hits[0], b = a, m = 0;
    hits.forEach((h, i) => {
      if (p > h.t - .1 && p <= h.t) ang = UP + .22 * io(seg(p, h.t - .1, h.t - .04)) - (UP + .22) * seg(p, h.t - .04, h.t) ** 2.4;
      else if (p > h.t && p < h.t + .1) ang = UP * io(seg(p, h.t + .012, h.t + .1));
      if (i && p > hits[i - 1].t) { a = hits[i - 1]; b = h; m = io(seg(p, a.t + .03, h.t - .05)); }
    });
    const x = mix(a.x, b.x, m), y = mix(a.y, b.y, m), roll = mix(a.roll, b.roll, m);
    const off = (1 - io(seg(p, .02, .12))) * 7 + io(seg(p, .62, .74)) * 9;
    const M = mul(mul(move(x + Math.sin(roll) * ARM, y - Math.cos(roll) * ARM - off, 1.02), rz(roll)), rx(ang));
    const H = mul(M, move(0, ARM, 0));
    return { M, H, pos: [H[12], H[13], H[14]], gone: off > 8.9 };
  }

  /* ---------- klatka ---------- */
  let w = 0, hgt = 0, vp, visible = false, cur = -1, shownCap = -1;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.75), nw = cv.clientWidth, nh = cv.clientHeight;
    if (!nw || (nw === w && nh === hgt)) return;
    w = nw; hgt = nh; cv.width = w * dpr; cv.height = hgt * dpr; build(w / hgt); cur = -1;
  }
  function draw(p) {
    let sx = 0, sy = 0, flash = 0;
    hits.forEach((h, i) => { const t = (p - h.t) * SEC; if (t > 0 && t < 1.5) { const e = Math.exp(-t * 5) * (i === 2 ? .2 : .1); sx += Math.sin(t * 47) * e; sy += Math.cos(t * 61) * e; flash += Math.exp(-t * 14); } });
    vp = mul(persp(w / hgt), move(sx, sy, -DIST + .6 * io(cl(p / .58))));
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
    const hm = hammer(p);
    gl.useProgram(wallP.p); gl.uniformMatrix4fv(wallP.uVP, false, vp); gl.uniform1f(wallP.uP, p); gl.uniform3fv(wallP.uHead, hm.pos); gl.uniform1f(wallP.uFlash, flash);
    gl.bindVertexArray(wallVao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, wallN);
    if (!hm.gone) {
      gl.useProgram(hamP.p); gl.uniformMatrix4fv(hamP.uVP, false, vp); gl.uniform3fv(hamP.uHead, hm.pos); gl.uniform1f(hamP.uFlash, 0);
      gl.uniformMatrix4fv(hamP.uM, false, hm.H); gl.uniform1f(hamP.uT, 2); gl.bindVertexArray(head.v); gl.drawArrays(gl.TRIANGLES, 0, head.n);
      gl.uniformMatrix4fv(hamP.uM, false, hm.M); gl.uniform1f(hamP.uT, 3); gl.bindVertexArray(handle.v); gl.drawArrays(gl.TRIANGLES, 0, handle.n);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.useProgram(dustP.p); gl.uniformMatrix4fv(dustP.uVP, false, vp); gl.uniform1f(dustP.uP, p); gl.uniform1f(dustP.uPx, cv.height * 1.37);
    gl.bindVertexArray(dustVao); gl.drawArrays(gl.POINTS, 0, dustN); gl.depthMask(true);
    gl.bindVertexArray(null);
    sec.style.setProperty('--wp', p.toFixed(4));
    const c = p < .3 ? 0 : p < .73 ? 1 : 2;
    if (c !== shownCap) { shownCap = c; caps.forEach((el, i) => el.classList.toggle('on', i === c)); }
  }
  let lost = false;
  cv.addEventListener('webglcontextlost', () => { lost = true; flat(); });
  new IntersectionObserver(([e]) => visible = e.isIntersecting, { rootMargin: '20%' }).observe(sec);
  addEventListener('resize', resize); resize();
  (function loop() {
    if (lost) return;
    if (visible && hits) {
      const r = sec.getBoundingClientRect(), want = cl(-r.top / (r.height - innerHeight));
      const next = cur < 0 || Math.abs(want - cur) < .0002 ? want : mix(cur, want, .14);
      if (next !== cur) { cur = next; draw(cur); }
    }
    requestAnimationFrame(loop);
  })();
})();
