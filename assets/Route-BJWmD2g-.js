import{r as $,j as s}from"./index-BP5G6EeG.js";import{dF as ze,a as F,z as be,G as Z,d as S,b8 as W,dS as De,bd as Me,d9 as Se,M as ke,C as ue,b as pe,e as oe,g as H,w as Be,a1 as qe,c as Ve,P as Ie,J as Fe,S as We,D as He,A as Te,i as $e,o as ce,dt as Xe}from"./three.module-CjBZthjz.js";import{a as Ye,E as Ke,R as Ze,U as Je,O as Qe}from"./OutputPass-CBIoMWTb.js";const Le=`
  uniform float uPhoto; // media anchura de la foto, en radios del disco
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
  }
  // 1 en el centro de la foto, 0 donde empieza el vinilo. Funde en círculo para que no se vea el cuadrado.
  float photoMask(vec2 p) {
    vec2 pu = p / uPhoto;
    vec2 e = smoothstep(1.0, 0.9, abs(pu));
    return smoothstep(1.0, 0.62, length(pu)) * e.x * e.y;
  }
`,et=`
  uniform sampler2D uDepth;
  uniform float uTime;
  varying vec2 vUv, vPhotoUv;
  ${Le}
  void main() {
    vUv = uv;
    vec2 p = (uv - 0.5) * 2.0;
    vPhotoUv = p / uPhoto * 0.5 + 0.5;
    float m = photoMask(p);
    float d = texture2D(uDepth, clamp(vPhotoUv, 0.0, 1.0)).r;
    vec3 pos = position;
    // la foto sale en relieve del propio vinilo y se aplana al llegar a los surcos
    pos.z += max(d - 0.08, 0.0) * 0.5 * m;
    pos.z += smoothstep(0.7, 0.85, d) * sin(uTime * 1.6 + vPhotoUv.x * 6.0) * 0.03 * m;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,tt=`
  uniform sampler2D uMap, uDepth, uGlow, uHeart, uStrands;
  uniform vec2 uMouse, uLight;
  uniform float uTime, uBoost, uSpin, uTrack, uTrackGlow;
  varying vec2 vUv, vPhotoUv;
  ${Le}
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

  const float R0 = 0.66;   // fin de la zona grabada (justo donde termina la foto)
  const float R1 = 0.975;  // inicio: la primera canción va por fuera, como en un vinilo real
  const float N = 18.0;

  vec3 photo(vec2 puv) {
    float d = texture2D(uDepth, puv).r;
    vec2 uv = puv + uMouse * (d - 0.4) * 0.025;
    float s = texture2D(uStrands, puv).r;
    uv.y += s * (noise(vec2(puv.x * 8.0 - uTime * 0.8, uTime * 0.5)) - 0.5) * 0.006;
    vec3 col = texture2D(uMap, uv).rgb;
    // latido del corazón (doble golpe) + extra al pasar por el tracklist
    float t = mod(uTime, 1.2);
    float beat = exp(-pow((t - 0.10) * 14.0, 2.0)) + 0.6 * exp(-pow((t - 0.35) * 14.0, 2.0));
    col += vec3(1.0, 0.15, 0.3) * texture2D(uHeart, uv).r * (beat * 0.9 + uBoost * 0.8);
    // neones realzados para el bloom
    float g = texture2D(uGlow, uv).r;
    col += col * g * (0.35 + 0.15 * sin(uTime * 2.0 + puv.y * 10.0));
    col += vec3(1.0, 0.3, 0.4) * s * (0.25 + 0.25 * noise(vec2(puv.x * 20.0 + uTime * 2.0, 0.0)));
    return col;
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float aa = fwidth(r);
    if (r > 1.0) discard;
    float a = atan(p.y, p.x);
    float m = photoMask(p);

    // coordenadas que giran con el disco
    float c = cos(uSpin), sn = sin(uSpin);
    vec2 q = mat2(c, -sn, sn, c) * p;

    // surcos con antialias (se funden a gris medio cuando son más finos que un píxel)
    float gf = r * 600.0;
    float grooves = 0.5 + 0.5 * sin(gf);
    grooves = mix(grooves, 0.5, smoothstep(0.25, 0.7, fwidth(gf) / 6.2831));

    // bandas de pista y separaciones lisas entre canciones
    float inMusic = step(R0, r) * step(r, R1);
    float band = (R1 - r) / (R1 - R0) * N;
    float idx = floor(band);
    float f = fract(band);
    float gap = inMusic * (1.0 - smoothstep(0.0, 0.07, f) * smoothstep(1.0, 0.93, f));

    // vinilo: negro azulado con mármol que gira
    float mb = fbm(q * 2.2 + fbm(q * 3.0 + 4.0) * 1.6);
    vec3 vinyl = mix(vec3(0.006, 0.008, 0.03), vec3(0.04, 0.04, 0.16), smoothstep(0.5, 0.9, mb));
    vinyl *= 0.75 + 0.5 * grooves;

    // foto impresa: también lleva surcos encima, más marcados según se acerca al borde
    vec3 pic = photo(clamp(vPhotoUv, 0.0, 1.0));
    pic *= mix(0.55 + 0.45 * grooves, 0.94 + 0.06 * grooves, smoothstep(0.0, 0.85, m));
    vec3 col = mix(vinyl, pic, m);

    // brillo anisótropo: dos haces opuestos fijos respecto a la luz, sobre todo el disco
    float la = atan(uLight.y, uLight.x);
    float ca = abs(cos(a - la));
    float sheen = pow(ca, 36.0) * 0.75 + pow(ca, 6.0) * 0.08;
    vec3 iri = mix(vec3(0.30, 1.0, 0.85), vec3(1.0, 0.32, 0.85), 0.5 + 0.5 * sin(r * 22.0 + a + uTime * 0.25));
    float surface = inMusic * (1.0 - gap) * (0.35 + 0.65 * grooves) + gap * 0.25 + (1.0 - inMusic) * (0.2 + 0.4 * grooves);
    col += iri * sheen * surface * (1.0 - 0.75 * m) * smoothstep(0.08, 0.3, r);

    float dust = step(0.997, hash(floor(q * 220.0)));
    col += vec3(0.7) * dust * 0.35 * inMusic;

    // la canción que estás señalando se ilumina en su banda
    float hit = inMusic * (1.0 - step(0.5, abs(idx - uTrack)));
    col += vec3(1.0, 0.18, 0.34) * hit * uTrackGlow * (0.3 + 0.9 * sheen + 0.25 * grooves);

    // canto brillante y borde suave
    col += vec3(0.35, 0.4, 1.0) * smoothstep(0.982, 1.0, r) * (0.3 + sheen);
    float alpha = 1.0 - smoothstep(1.0 - aa * 1.5, 1.0, r);
    gl_FragColor = vec4(col, alpha);
  }
`,at=`
  attribute float aSeed;
  uniform float uTime, uPixel;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = color;
    vec3 p = position;
    p.y += sin(uTime * 0.3 + aSeed * 30.0) * 0.15;
    p.x += cos(uTime * 0.2 + aSeed * 20.0) * 0.1;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vAlpha = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (1.5 + aSeed * 3.0) + aSeed * 50.0), 3.0);
    gl_PointSize = (3.0 + aSeed * 6.0) * uPixel * (6.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`,ot=`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    // estrella de 4 puntas como los destellos de la portada
    float star = max(0.0, 1.0 - (abs(c.x) * abs(c.y) * 60.0 + length(c) * 1.6));
    float core = smoothstep(0.18, 0.0, length(c));
    float a = clamp(star + core, 0.0, 1.0) * vAlpha;
    gl_FragColor = vec4(vColor * a, a);
  }
`,st=.66,Ee=.975,nt=18,rt=n=>Ee-(n+.5)/nt*(Ee-st);function it({R:n,renderer:f,scene:r}){const h=new ze(f),c=new Ye,i=h.fromScene(c,.04);r.environment=i.texture,r.environmentIntensity=.32;const u=new F(-n*1.15,n*.78),d=n*1.1,y=u.length(),G=Math.atan2(-u.y,-u.x),E=-Math.PI/2-.04,C=.15,e=.45,b=w=>{const D=H.clamp((y*y+d*d-w*w)/(2*y*d),-1,1);return G-Math.acos(D)},M=new be({color:"#8f96d8",metalness:1,roughness:.38}),R=new be({color:"#141638",metalness:.6,roughness:.5}),U=w=>w.rotateZ(-Math.PI/2),z=w=>w.rotateX(Math.PI/2),a=new Z;a.position.set(u.x,u.y,0);const p=new S(z(new W(.34,.4,.12,48)),R);p.position.z=.06;const o=new S(new De(.34,.02,12,64),M);o.position.z=.12;const m=new S(z(new W(.07,.09,.4,24)),M);m.position.z=.25,a.add(p,o,m);const P=new Z,N=new Z;P.add(N),a.add(P);const J=new S(U(new W(.032,.032,d,16)),M);J.position.x=d/2-.05;const Q=new S(U(new W(.15,.15,.3,32)),R);Q.position.x=-.38;const ee=new S(U(new W(.155,.155,.04,32)),M);ee.position.x=-.25;const se=new S(new Me(.1,24,16),M),T=new S(new Se(.36,.17,.04),M);T.position.set(d-.02,0,0);const A=new S(new Se(.16,.11,.1),R);A.position.set(d,0,-.07);const ne=new S(new Me(.03,16,12),new ke({color:new ue(2.2,.5,1.4)}));ne.position.set(d,0,-.13),N.add(J,Q,ee,se,T,A,ne),N.position.z=e;const g=new S(new pe(d+.7,.5),new oe({transparent:!0,depthWrite:!1,uniforms:{uOpacity:{value:.3}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`varying vec2 vUv; uniform float uOpacity;
        void main(){
          float y = 1.0 - smoothstep(0.0, 0.5, abs(vUv.y - 0.5));
          float x = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
          gl_FragColor = vec4(0.0, 0.0, 0.02, y * y * x * uOpacity);
        }`}));g.renderOrder=2,g.position.set((d+.7)/2-.55,0,.012),P.add(g);let _=E,k=1;function X(w,D,te,ae){const Y=D>=0,q=Y?b(rt(D)*n):E,L=Math.abs(_-q)<.012;k+=((Y&&L?0:1)-k)*(1-Math.exp(-w*7)),(k>.8||L)&&(_+=(q-_)*(1-Math.exp(-w*5)));const re=(1-k)*Math.sin(ae)*.004;P.rotation.z=_+re,N.position.z=C+(e-C)*k,N.rotation.y=-.05*k,g.position.y=-.12*k,g.material.uniforms.uOpacity.value=.55-.3*k,a.position.x=u.x-(1-te)*2.5,a.position.z=-(1-te)*1.5}function B(){i.dispose(),h.dispose(),c.traverse(w=>{w.geometry?.dispose(),w.material?.dispose?.()})}return{group:a,update:X,dispose:B}}const lt=1877481995,ct=`https://itunes.apple.com/lookup?id=${lt}&entity=song&country=es`;function ut({onChange:n,onProgress:f}){const r=new Audio;r.crossOrigin="anonymous",r.preload="none";let h=[],c="",i=-1,u,d,y,G,E;const C=new AbortController,e=fetch(ct,{signal:C.signal}).then(o=>o.json()).then(o=>{for(const m of o.results)m.wrapperType==="collection"&&(c=m.collectionViewUrl),m.wrapperType==="track"&&m.previewUrl&&(h[m.trackNumber-1]=m.previewUrl);return h.length>0}).catch(()=>!1);function b(){if(u)return;u=new AudioContext;const o=u.createMediaElementSource(r);d=u.createGain(),y=u.createAnalyser(),y.fftSize=512,y.smoothingTimeConstant=.6,G=new Uint8Array(y.frequencyBinCount),o.connect(d).connect(y).connect(u.destination)}function M(o,m){const P=u.currentTime;d.gain.cancelScheduledValues(P),d.gain.setValueAtTime(d.gain.value,P),d.gain.linearRampToValueAtTime(o,P+m)}async function R(o){if(h[o]){b(),u.state==="suspended"&&u.resume(),clearTimeout(E),i=o,n(i),r.src=h[o],d.gain.value=0;try{await r.play(),i===o&&M(1,.25)}catch{i===o&&(i=-1,n(i))}}}function U(){if(!(i<0)){if(i=-1,n(i),!u){r.pause();return}M(0,.3),E=setTimeout(()=>r.pause(),320)}}const z=()=>{i=-1,n(i)},a=()=>{i>=0&&r.duration&&f?.(i,r.currentTime/r.duration)};r.addEventListener("ended",z),r.addEventListener("timeupdate",a);function p(){C.abort(),clearTimeout(E),r.removeEventListener("ended",z),r.removeEventListener("timeupdate",a),r.pause(),r.removeAttribute("src"),r.load(),i=-1,u?.close().catch(()=>{})}return{ready:e,get current(){return i},get albumUrl(){return c},has:o=>!!h[o],toggle:o=>i===o?U():R(o),stop:U,destroy:p,progress:()=>r.duration?r.currentTime/r.duration:0,bass(){if(!y||i<0)return 0;y.getByteFrequencyData(G);let o=0;for(let m=1;m<8;m++)o+=G[m];return Math.max(0,(o/7/255-.45)/.55)}}}const je={cover:new URL("/feii-album-covers/assets/cover-3sAGQcyD.jpg",import.meta.url).href,depth:new URL("/feii-album-covers/assets/depth-DbclpM2Y.png",import.meta.url).href,glow:new URL("/feii-album-covers/assets/glow-CbYMDko4.png",import.meta.url).href,heart:new URL("/feii-album-covers/assets/heart-CJackS9e.png",import.meta.url).href,strands:new URL("/feii-album-covers/assets/strands-Bo3IsnL3.png",import.meta.url).href},Pe=.45,_e=3.49;function pt(){const n=document.createElement("canvas");let f="";n.addEventListener("webglcontextcreationerror",r=>{f=r.statusMessage||""});try{const r=n.getContext("webgl2");if(r)return r.getExtension("WEBGL_lose_context")?.loseContext(),null}catch(r){f||=r.message}return f||"WebGL2 no disponible"}function dt(n,{onRenderer:f}={}){const r=new AbortController,{signal:h}=r,c=(a,p,o,m={})=>a.addEventListener(p,o,{...m,signal:h}),i=[],u=n.querySelector(".psmne__scene"),d=n.querySelector(".psmne__loader"),y=n.querySelector(".psmne__title h1"),G=[...y.querySelectorAll(".ch")],E=[...n.querySelectorAll(".psmne__tracks li")],C=n.querySelector(".psmne__tracklist"),e={boost:0,mouse:new F,target:new F,hover:-1,track:-1,trackGlow:0,spin:0,spinVel:10,dragging:!1,lastX:0,tilt:0,tiltV:0,titleE:0},b=ut({onChange(a){n.classList.toggle("is-playing",a>=0),E.forEach((p,o)=>{p.classList.toggle("playing",o===a),o!==a&&p.style.setProperty("--p",0),p.querySelector("button").setAttribute("aria-pressed",String(o===a))}),a>=0&&(e.boost=1)},onProgress(a,p){E[a]?.style.setProperty("--p",p.toFixed(4))}});i.push(()=>b.destroy()),b.ready.then(a=>{if(h.aborted)return;n.classList.toggle("no-previews",!a);const p=n.querySelector(".psmne__credit a");a&&b.albumUrl&&(p.href=b.albumUrl),E.forEach((o,m)=>{o.querySelector("button").disabled=!b.has(m)})}),c(window,"keydown",a=>{a.key==="Escape"&&b.stop()});let M;i.push(()=>clearTimeout(M)),E.forEach((a,p)=>{c(a.querySelector("button"),"click",()=>b.toggle(p)),c(a,"mouseenter",()=>{clearTimeout(M),e.boost=1,e.hover=p}),c(a,"mouseleave",()=>{clearTimeout(M),M=setTimeout(()=>{e.hover===p&&(e.hover=-1)},450)})});function R(a){if(h.aborted)return;console.warn("[portada 3D] Sin WebGL:",a),n.classList.add("flat");const p=n.querySelector(".psmne__nowebgl");p.querySelector(".why").textContent=a,p.hidden=!1,d.classList.add("done")}const U=pt();U?R(U):z().catch(a=>R(a?.message||String(a)));async function z(){const a=new Be({canvas:u,antialias:!0});i.push(()=>{a.setAnimationLoop(null),a.dispose()}),a.setPixelRatio(Math.min(devicePixelRatio,1.5)),a.toneMapping=qe,a.info.autoReset=!1;const p=new Ve;i.push(()=>{p.traverse(t=>{t.geometry?.dispose(),(Array.isArray(t.material)?t.material:[t.material]).forEach(v=>v?.dispose())})}),p.background=new ue("#02021a");const o=new Ie(35,1,.1,100);o.position.set(0,0,9);const m=new Fe,P=await Promise.all(["cover","depth","glow","heart","strands"].map(t=>m.loadAsync(je[t])));if(i.push(()=>P.forEach(t=>t.dispose())),h.aborted)return;const[N,J,Q,ee,se]=P;N.colorSpace=We,N.anisotropy=a.capabilities.getMaxAnisotropy();const T=new Z;p.add(T);const A=2.7,g={uMap:{value:N},uDepth:{value:J},uGlow:{value:Q},uHeart:{value:ee},uStrands:{value:se},uMouse:{value:new F},uTime:{value:0},uBoost:{value:0},uPhoto:{value:1.75/A},uSpin:{value:0},uLight:{value:new F(1,1)},uTrack:{value:-1},uTrackGlow:{value:0}},_=new Z,k=new S(new pe(A*2,A*2,320,320),new oe({uniforms:g,vertexShader:et,fragmentShader:tt,transparent:!0})),X=new S(new W(A*.998,A*.998,.06,192,1,!0),new ke({color:"#1a1c52",side:He}));X.rotation.x=Math.PI/2,X.position.z=-.031,_.add(k,X),T.add(_);const B=it({R:A,renderer:a,scene:p});i.push(()=>B.dispose()),T.add(B.group);const w=new S(new pe(11,11),new oe({transparent:!0,depthWrite:!1,blending:Te,uniforms:{uTime:g.uTime},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`varying vec2 vUv; uniform float uTime;
          void main(){ float d=length(vUv-.5); float a=smoothstep(.5,.0,d)*(.22+.04*sin(uTime*.8));
          gl_FragColor=vec4(vec3(.12,.15,1.)*a,1.); }`}));w.position.z=-1.6,T.add(w);const D=["#4dffd2","#ff4fd8","#ffffff","#7d8bff"].map(t=>new ue(t)),te=new oe({transparent:!0,depthWrite:!1,blending:Te,vertexColors:!0,uniforms:{uTime:g.uTime,uPixel:{value:a.getPixelRatio()}},vertexShader:at,fragmentShader:ot});function ae(t,l){const v=new Float32Array(t*3),x=new Float32Array(t*3),V=new Float32Array(t);for(let j=0;j<t;j++){v.set(l(),j*3);const I=D[Math.floor(Math.random()*D.length)];x.set([I.r,I.g,I.b],j*3),V[j]=Math.random()}const O=new $e;return O.setAttribute("position",new ce(v,3)),O.setAttribute("color",new ce(x,3)),O.setAttribute("aSeed",new ce(V,1)),new Xe(O,te)}const Y=ae(420,()=>{const t=Math.random()*Math.PI*2,l=A+.15+Math.pow(Math.random(),1.8)*1.1;return[Math.cos(t)*l,Math.sin(t)*l,(Math.random()-.5)*.35]});_.add(Y);const q=ae(380,()=>[(Math.random()-.5)*12,(Math.random()-.5)*8,(Math.random()-.6)*5]);p.add(q);const L=new Ke(a);L.addPass(new Ze(p,o));const re=new Je(new F(1,1),.85,.6,.55);L.addPass(re),L.addPass(new Qe),i.push(()=>{L.passes.forEach(t=>t.dispose?.()),L.dispose()});let de=9;function me(){const t=u.clientWidth,l=u.clientHeight;if(!t||!l)return;a.setSize(t,l,!1),L.setSize(t,l),o.aspect=t/l;const v=innerWidth>860,x=v?Math.max(1,1.75/o.aspect):Math.max(1,1/o.aspect);de=(v?11:12.6)*x,o.updateProjectionMatrix()}c(window,"resize",me),me();const he=()=>{e.dragging=!1,u.classList.remove("grabbing")};c(window,"pointermove",t=>{if(e.target.set(t.clientX/innerWidth*2-1,-(t.clientY/innerHeight)*2+1),e.dragging){const l=t.clientX-e.lastX;e.lastX=t.clientX,e.spin+=l*.012,e.spinVel=l*.7}}),c(u,"pointerdown",t=>{e.dragging=!0,e.lastX=t.clientX,u.classList.add("grabbing")}),c(window,"pointerup",he),c(window,"pointercancel",he),c(window,"deviceorientation",t=>{t.gamma!=null&&e.target.set(H.clamp(t.gamma/30,-1,1),H.clamp((t.beta-45)/30,-1,1))}),c(window,"touchstart",()=>{typeof DeviceOrientationEvent?.requestPermission=="function"&&DeviceOrientationEvent.requestPermission().catch(()=>{})},{once:!0});const K=matchMedia("(prefers-reduced-motion: reduce)").matches;function fe(t,l=1){const v=H.clamp(t,-160,160)*l;e.spinVel+=v*.035,K||(e.tiltV+=v*.012),e.boost=Math.max(e.boost,Math.min(Math.abs(v)/160,1)*.6)}c(n,"wheel",t=>{C.contains(t.target)||fe(t.deltaY*(t.deltaMode===1?16:1))},{passive:!0});const ve=new WeakMap;c(document,"scroll",t=>{const l=t.target===document?document.scrollingElement:t.target;if(l!==document.scrollingElement&&!n.contains(l))return;const v=ve.get(l)??l.scrollTop;ve.set(l,l.scrollTop),fe(l.scrollTop-v,.6)},{passive:!0,capture:!0});const Ue=performance.now(),Ne=t=>1-Math.pow(1-t,4);let ge=0;a.setAnimationLoop(()=>{a.info.reset();const t=(performance.now()-Ue)/1e3,l=Math.min(t-ge,.05);ge=t;const v=K?1:Ne(Math.min(t/2.6,1)),x=e.mouse;x.lerp(e.target,.06);const V=b.current>=0;e.track=V?b.current:e.hover;const O=V?b.bass():0;if(e.boost=Math.max(e.boost*.96,O),e.trackGlow+=((e.track>=0?1:0)-e.trackGlow)*.12,!e.dragging){const ie=e.track>=0?_e:Pe;e.spinVel+=(ie-e.spinVel)*(1-Math.exp(-l*1.6)),e.spin+=e.spinVel*l}g.uTime.value=t,g.uMouse.value.copy(x),g.uBoost.value=e.boost,g.uSpin.value=e.spin,g.uTrack.value=e.track,g.uTrackGlow.value=e.trackGlow*(.75+.8*O),g.uLight.value.set(.6+x.x*1.4,1-x.y*.8);const j=K?0:1;T.rotation.y=x.x*.5+Math.sin(t*.37)*.14*j,e.tiltV+=(-70*e.tilt-9*e.tiltV)*l,e.tilt=H.clamp(e.tilt+e.tiltV*l,-.6,.6);const I=K||innerWidth>860?0:Math.min(scrollY/u.clientHeight,1);if(T.rotation.x=-x.y*.34+Math.cos(t*.29)*.08*j+e.tilt-I*1.05,T.rotation.z=Math.sin(t*.21)*.03*j,T.position.y=Math.sin(t*.7)*.06*j,T.scale.setScalar(1-I*.15),_.position.z=-(1-v)*3-Math.abs(e.tilt)*1.2,_.scale.setScalar(.5+.5*v),_.rotation.y=-(1-v)*1.3,Y.rotation.z=-e.spin*.12,B.update(l,e.track,v,e.spin),B.group.position.z-=Math.abs(e.tilt)*1.2,!K){const ie=e.track>=0?_e:Pe,we=H.clamp((e.spinVel-ie)/6,-1,1);e.titleE+=(Math.abs(we)-e.titleE)*(1-Math.exp(-l*6));const le=e.titleE,xe=t%1.2,Re=V?O:(Math.exp(-(((xe-.1)*14)**2))+.6*Math.exp(-(((xe-.35)*14)**2)))*e.trackGlow;y.style.setProperty("--e",(le+e.trackGlow*.25).toFixed(3)),G.forEach((Oe,ye)=>{const Ge=Math.sin(t*5-ye*.55)*le*12,Ce=Math.sin(t*4-ye*.5)*le*7;Oe.style.transform=`translateY(${Ge.toFixed(2)}px) rotate(${Ce.toFixed(2)}deg) skewX(${(-we*12).toFixed(2)}deg) scale(${(1+Re*.06).toFixed(3)})`})}o.position.set(x.x*.6,x.y*.4,de+(1-v)*2.5),o.lookAt(0,0,0),q.rotation.y=t*.02+x.x*.1,q.position.x=-x.x*.3,L.render()}),f?.(a),d.classList.add("done")}return()=>{r.abort();for(let a=i.length-1;a>=0;a--)i[a]()}}const mt=[{title:"OUTRO"},{title:"EL MUNDO SE VA A ACABAR",feat:"KARBeats"},{title:"FOREVER TU GANTEL",feat:"Ñengo Flow"},{title:"L a k e n o s h i"},{title:"VAMOaCOCHI"},{title:"SUSU"},{title:"SIRENA"},{title:"GANTEL y BELLAKz",feat:"Bassyy"},{title:"SI ESTÁS CON ALGUIEN"},{title:"Dulces SueñoZzz (+INTERLUDIO)",feat:"Rubí"},{title:"$UELTA GATITA $UELTA",feat:"Dei V, Clarent"},{title:"WHAT U NEED? (SexPlaylist 2)",feat:"Myke Towers"},{title:"WO OH OH",feat:"ROA"},{title:"KOKO"},{title:"COMERNOS",feat:"Bad Gyal"},{title:"SKY"},{title:"MOONLIGHT",feat:"Eladio Carrión"},{title:"POR SI MAÑANA NO ESTOY"}],Ae="route-por-si-manana-no-estoy",ht="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300;12..96,500;12..96,800&family=JetBrains+Mono:wght@400;600&display=swap",ft=["Por Si Mañana","No Estoy"];function vt(){return s.jsx("h1",{"aria-label":"Por Si Mañana No Estoy",children:ft.map((n,f)=>s.jsxs("span",{"aria-hidden":"true",children:[f>0&&s.jsx("br",{}),n.split(" ").map((r,h)=>s.jsxs("span",{children:[h>0&&" ",s.jsx("span",{className:"word",children:[...r].map((c,i)=>s.jsx("span",{className:"ch",children:c},i))})]},h))]},n))})}function gt({renderer:n}){const[f,r]=$.useState(null);return $.useEffect(()=>{if(!n)return;const h=setInterval(()=>{r({calls:n.info.render.calls,triangles:n.info.render.triangles,geometries:n.info.memory.geometries,textures:n.info.memory.textures})},1e3);return()=>clearInterval(h)},[n]),f?s.jsx("pre",{className:"psmne__budget","aria-label":"renderer.info",children:`calls ${f.calls}
triangles ${f.triangles}
geometries ${f.geometries}
textures ${f.textures}`}):null}function bt(){const n=$.useRef(null),[f,r]=$.useState(null),[h]=$.useState(()=>new URLSearchParams(window.location.search).has("budget"));return $.useEffect(()=>{const c=document.documentElement;c.classList.add(Ae);const i=document.createElement("link");i.rel="stylesheet",i.href=ht,document.head.append(i);const u=dt(n.current,{onRenderer:r});return()=>{u(),i.remove(),c.classList.remove(Ae),r(null)}},[]),s.jsxs("div",{className:"psmne",ref:n,children:[s.jsxs("div",{className:"psmne__loader",role:"status",children:[s.jsx("span",{className:"psmne__loader-heart","aria-hidden":"true"}),s.jsx("p",{children:"Cargando…"})]}),s.jsx("canvas",{className:"psmne__scene","aria-label":"Portada del álbum en 3D: arrastra para girar el vinilo"}),s.jsxs("main",{className:"psmne__ui",children:[s.jsxs("header",{className:"psmne__title",children:[s.jsx("p",{className:"kicker",children:"Omar Courtz · 2026"}),s.jsx(vt,{}),s.jsx("p",{className:"meta",children:"18 canciones · 1 h 10 min"}),s.jsx("a",{className:"listen",href:"https://open.spotify.com/album/6A7uWpBb4nHbiBHWRlZi5f",target:"_blank",rel:"noopener noreferrer",children:"▶ Escuchar en Spotify"})]}),s.jsxs("section",{className:"psmne__tracklist","aria-label":"Tracklist",children:[s.jsx("h2",{children:"Tracklist"}),s.jsxs("p",{className:"psmne__credit",children:["Toca una canción para escuchar 30 s · fragmentos de"," ",s.jsx("a",{href:"https://music.apple.com/",target:"_blank",rel:"noopener noreferrer",children:"Apple Music"})]}),s.jsx("ol",{className:"psmne__tracks",children:mt.map((c,i)=>s.jsx("li",{style:{animationDelay:`${.6+i*.05}s`},children:s.jsxs("button",{type:"button",className:"track","aria-pressed":"false",children:[s.jsxs("span",{className:"n",children:[s.jsx("span",{className:"num",children:String(i+1).padStart(2,"0")}),s.jsxs("span",{className:"eq","aria-hidden":"true",children:[s.jsx("i",{}),s.jsx("i",{}),s.jsx("i",{})]})]}),s.jsxs("span",{className:"t",children:[c.title,c.feat&&s.jsxs("span",{className:"f",children:["con ",c.feat]})]})]})},c.title))})]})]}),s.jsx("p",{className:"psmne__hint",children:"Mueve el ratón · arrastra o haz scroll en el vinilo"}),s.jsxs("div",{className:"psmne__flat-disc","aria-hidden":"true",children:[s.jsx("div",{className:"psmne__flat-vinyl"}),s.jsx("img",{src:je.cover,alt:""})]}),s.jsxs("p",{className:"psmne__nowebgl",hidden:!0,children:["WebGL está desactivado, por eso ves la versión sin 3D. En Chrome:"," ",s.jsx("strong",{children:"Ajustes › Sistema › «Usar aceleración gráfica cuando esté disponible»"})," y reinicia el navegador.",s.jsx("span",{className:"why"})]}),h&&s.jsx(gt,{renderer:f})]})}export{bt as default};
