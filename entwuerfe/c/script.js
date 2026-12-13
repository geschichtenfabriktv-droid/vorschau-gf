
(function(){
  var d=document, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Prüfmodus: Seite mit ?still aufrufen, dann steht alles ohne Bewegung (für Screenshots)
  if(/[?&]still/.test(location.search)){reduce=true;d.documentElement.classList.add('still');[].forEach.call(d.images,function(i){i.loading='eager'});}
  window.GF={reduce:reduce};
  var els=[].slice.call(d.querySelectorAll('[data-r]'));
  if(!('IntersectionObserver' in window)||reduce){els.forEach(function(e){e.classList.add('in')});}
  else{
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    els.forEach(function(e){io.observe(e)});
  }
  requestAnimationFrame(function(){d.documentElement.classList.add('ready')});
  [].forEach.call(d.querySelectorAll('.js-mail'),function(a){
    var m=a.getAttribute('data-u')+'@'+a.getAttribute('data-d');
    a.href='mailto:'+m; if(a.hasAttribute('data-show')) a.textContent=m;
  });
  [].forEach.call(d.querySelectorAll('[data-yt]'),function(b){
    b.addEventListener('click',function(){
      var f=d.createElement('iframe');
      f.className='yt-frame'; f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen=true; f.referrerPolicy='strict-origin-when-cross-origin'; /* sonst YouTube-Fehler 153 */
      f.title=b.getAttribute('data-title')||'Video';
      f.src='https://www.youtube-nocookie.com/embed/'+b.getAttribute('data-yt')+'?autoplay=1&rel=0';
      var host=b.closest('[data-player]')||b.parentNode; host.appendChild(f); host.classList.add('playing');
    });
  });
  // Laufender Timecode (25 Bilder pro Sekunde)
  var tc=[].slice.call(d.querySelectorAll('[data-tc]'));
  if(tc.length){
    var t0=performance.now(), p2=function(n){return (n<10?'0':'')+n};
    var tick=function(now){
      var f=Math.max(0,Math.floor((now-t0)/40)), s=Math.floor(f/25), txt=p2(Math.floor(s/3600))+':'+p2(Math.floor(s/60)%60)+':'+p2(s%60)+':'+p2(f%25);
      tc.forEach(function(e){e.textContent=txt});
      if(!reduce) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  var cl=[].slice.call(d.querySelectorAll('[data-clock]'));
  if(cl.length){
    var ck=function(){var n=new Date();cl.forEach(function(e){e.textContent=n.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit'})})};
    ck(); setInterval(ck,1000);
  }
})();

/* ===== Entwurf C „Showlicht“ ===== */
(function(){
  var d=document, h=d.documentElement, R=GF.reduce;
  var $=function(s,r){return (r||d).querySelector(s)}, $$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  var clamp=function(v){return v<0?0:v>1?1:v}, mix=function(a,b,t){return a+(b-a)*t};
  var sm=function(a,b,v){v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
  if(!R)h.classList.add('live');

  // ---------- Lichtkegel als Form: Spitze oben (ax, ha), Lichtfleck unten (bx, by, hb) ----------
  function poly(g){
    var p=[(g.ax-g.ha).toFixed(1)+'px '+g.ay.toFixed(1)+'px',(g.ax+g.ha).toFixed(1)+'px '+g.ay.toFixed(1)+'px'], ry=Math.min(g.hb*.26,g.ry||1e9);
    for(var k=0;k<=12;k++){var a=Math.PI*k/12;p.push((g.bx+g.hb*Math.cos(a)).toFixed(1)+'px '+(g.by+ry*Math.sin(a)).toFixed(1)+'px')}
    return 'polygon('+p.join(',')+')';
  }
  // Öffnen: Kegel schwenkt von der Seite s herein, findet die Mitte und weitet sich zur ganzen Fläche
  function openCone(p,s,W,H){
    var sw=sm(0,.62,p), op=Math.pow(sm(.3,1,p),1.7), ax=W*(.5+s*.26), nb=Math.max(W*.11,H*.13);
    return {ax:mix(ax,W*.5,op), ay:-H*.03, ha:mix(5,W*.78,Math.pow(op,1.5)), bx:mix(ax+s*Math.max(W,H)*1.25,W*.5+s*W*.02,sw), by:mix(H*.8,H*1.2,op), hb:mix(nb,W*1.25,op)};
  }
  // Lichtfleck auf der Bühne: wächst aus der Fläche heraus, ohne Kegel von oben
  function pool(p,W,H){var q=Math.pow(p,1.5);return p>=1?'none':'ellipse('+(W*mix(.04,1.5,q)).toFixed(1)+'px '+(H*mix(.012,1.35,q)).toFixed(1)+'px at 50% '+(H*mix(.2,.75,p)).toFixed(1)+'px)'}
  var ZU='polygon(0 0,0 0,0 0)';
  function setClip(e,v){if(e._c!==v){e._c=v;e.style.webkitClipPath=v;e.style.clipPath=v}}

  // ---------- Scheinwerfer (WebGL) ----------
  var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS=['precision highp float;','uniform vec2 R;uniform float T,F,V;uniform vec4 L[5];uniform vec4 C[5];uniform vec2 W[5];uniform vec4 G;uniform sampler2D S;',
  'float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
  'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}',
  // x: Lichtmenge im Dunst, y: Licht, das auf einem Motiv ankommt
  'vec2 cone(vec2 p,vec4 l,vec2 w,float id,float fog){vec2 ax=l.zw-l.xy;float n=length(ax);vec2 u=ax/n,q=p-l.xy;float t=dot(q,u)/n,s=q.x*u.y-q.y*u.x;',
  ' if(t<0.)return vec2(0.);float hw=mix(w.x,w.y,t),x=s/hw,e=abs(x);',
  ' float core=exp(-x*x*3.2),body=1.-smoothstep(.62,1.12,e);',
  ' float ray=.5;if(e<1.2)ray=vn(vec2(x*3.4+id*17.,T*.05+id*3.))*.6+vn(vec2(x*8.+id*31.,T*.035))*.4;',
  ' float fall=1./(.55+2.1*t*t+.9*t)*(1.-smoothstep(.82,1.3,t));',
  ' float a=(body*.5+core*.62)*mix(.72,1.18,ray)*fall*fog;',
  ' float src=exp(-dot(q,q)*90.)*.5;',
  ' vec2 f=(p-l.zw)/vec2(w.y*1.15,w.y*.2);float pool=exp(-dot(f,f)*1.6)*.34;',
  ' return vec2(a+src+pool,(1.-smoothstep(.55,1.75,e))*(1.-smoothstep(1.,1.7,t)));}',
  'void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R.y;',
  ' float fog=.58+.52*vn(p*vec2(2.1,2.9)+vec2(T*.032,-T*.014))+.26*vn(p*5.3+vec2(-T*.045,T*.02))+.1*vn(p*13.+T*.03);',
  ' vec3 haze=vec3(0.),fl=vec3(0.);vec2 dir=vec2(0.);',
  ' for(int i=0;i<5;i++){if(C[i].a>.002){vec2 c=cone(p,L[i],W[i],float(i),fog);haze+=C[i].rgb*c.x*C[i].a;fl+=C[i].rgb*c.y*C[i].a;}}',
  ' haze*=V;vec3 col=1.-exp(-haze*1.05);float al=min(dot(col,vec3(.55,.4,-.2)),1.)*.6;al=max(al,0.);float a0=al;al=0.;',
  ' if(F>.5){vec2 uv=(p-G.xy)/G.zw;if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec4 t=texture2D(S,uv);',
  '  float r1=1.-texture2D(S,uv+vec2(.012,-.016)).a,r2=1.-texture2D(S,uv+vec2(-.012,-.014)).a;',
  '  float lum=dot(t.rgb,vec3(.3,.59,.11));vec3 tx=pow(t.rgb,vec3(1.16))*vec3(1.34,1.2,1.02);',
  '  vec3 lit=tx*(vec3(.04,.055,.15)+fl*.74)+vec3(.02,.03,.13);',
  '  lit+=fl*vec3(1.,.83,.58)*r1*.5+vec3(.35,.48,1.)*length(fl)*r2*.2;',
  '  lit/=1.+dot(lit,vec3(.3,.59,.11))*.28;lit=min(lit,vec3(1.25));',
  '  al=t.a*(1.-smoothstep(.7,.97,uv.y));lit+=haze*.1;col=mix(col,lit,al);}}al=a0*(1.-al)+al;',
  ' col+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)/200.*step(.0015,dot(col,vec3(1.)));',
  ' gl_FragColor=vec4(mix(col,col,al),al)*vec4(1.,1.,1.,1.);}'].join('\n');

  var touch=matchMedia('(hover:none)').matches;
  function Light(cv,img){
    var gl=null;
    try{gl=/[?&]nogl/.test(location.search)?null:cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'default'})}catch(e){}
    if(!gl)return null;
    var sh=function(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}return o};
    var v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,FS); if(!v||!f)return null;
    var P=gl.createProgram();gl.attachShader(P,v);gl.attachShader(P,f);gl.linkProgram(P);
    if(!gl.getProgramParameter(P,gl.LINK_STATUS))return null;
    gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');
    var loc=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    var U={};['R','T','F','V','G','S'].forEach(function(n){U[n]=gl.getUniformLocation(P,n)});
    ['L','C','W'].forEach(function(n){U[n]=gl.getUniformLocation(P,n+'[0]')});
    var o={cv:cv,lost:false,q:img?1:.6,W:0,H:0,l:new Float32Array(20),c:new Float32Array(20),w:new Float32Array(10),fig:null,hasTex:false};
    if(img){
      var tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);o.hasTex=true}catch(e){return null}
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    }
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();o.lost=true;h.classList.add('nogl')});
    o.size=function(){
      o.W=cv.clientWidth;o.H=cv.clientHeight;
      var r=Math.min(window.devicePixelRatio||1,img?(touch?1.6:1.5):1)*o.q;
      o.cw=Math.max(2,Math.round(o.W*r));o.ch=Math.max(2,Math.round(o.H*r));
    };
    // lights: [{ax,ay,bx,by,ha,hb,c:[r,g,b],i}] in CSS-Pixeln
    o.draw=function(lights,t,vis){
      if(o.lost)return;
      // Größe erst unmittelbar vor dem Zeichnen ändern, sonst wäre ein Bild lang Leere zu sehen
      if(cv.width!==o.cw||cv.height!==o.ch){cv.width=o.cw;cv.height=o.ch;gl.viewport(0,0,o.cw,o.ch)}
      var H=o.H;o.c.fill(0);
      lights.forEach(function(g,i){
        o.l.set([g.ax/H,g.ay/H,g.bx/H,g.by/H],i*4);o.w.set([g.ha/H,g.hb/H],i*2);o.c.set([g.c[0],g.c[1],g.c[2],g.i],i*4);
      });
      gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,t);gl.uniform1f(U.V,vis==null?1:vis);
      gl.uniform4fv(U.L,o.l);gl.uniform4fv(U.C,o.c);gl.uniform2fv(U.W,o.w);
      gl.uniform1f(U.F,o.hasTex?1:0);if(o.fig)gl.uniform4f(U.G,o.fig[0]/H,o.fig[1]/H,o.fig[2]/H,o.fig[3]/H);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
    o.clear=function(){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)};
    o.size();return o;
  }
  var WARM=[1,.85,.6], BERN=[1,.62,.22], BLAU=[.2,.31,1], KALT=[.62,.72,1];

  // ---------- Szenen ----------
  var scenes=[], now0=performance.now(), VH=0, VW=0, sy=scrollY, mx=0, my=0, tmx=0, tmy=0;
  function scene(sel,make){var c=$('[data-licht="'+sel+'"]');if(!c)return;var s={cv:c,sec:c.closest('section'),gl:null};make(s);scenes.push(s);return s}
  var top=function(e){return e.getBoundingClientRect().top+scrollY};

  // Auftakt: fünf Scheinwerfer fahren ein, die Kamerafrau tritt aus dem Dunkel
  scene('auftakt',function(s){
    var fig=$('.figur'), start=null, quick=h.classList.contains('ni')||R;
    s.live=true;
    s.init=function(){
      s.gl=Light(s.cv,fig);
      if(!s.gl){h.classList.add('nogl')}else h.classList.add('gl');
      h.classList.add('licht-an');
    };
    s.measure=function(){s.t=top(s.sec);s.h=s.sec.offsetHeight;if(s.gl){s.gl.size();s.gl.fig=[fig.offsetLeft,fig.offsetTop,fig.offsetWidth,fig.offsetHeight]}};
    s.vis=function(){return sy<s.t+s.h&&sy+VH>s.t};
    s.frame=function(t){
      if(!s.gl)return false; if(start===null)start=t;
      var e=quick?9:t-start, W=s.gl.W, H=s.gl.H, f=s.gl.fig, fx=f[0]+f[2]*.56, fy=f[1]+f[3]*.5, hoch=H>W;
      var out=clamp((sy-s.t)/s.h), on=function(a,b){return sm(a,b,e)}, sn=function(per,ph){return Math.sin(t*6.283/per+ph)};
      var sw=function(a,b){return 1-sm(a,b,e)}, k=hoch?H*.62:H;
      var px=mx*W*.1, py=my*H*.04, dr=out*W*.35;
      s.gl.draw([
        {ax:W*(hoch?.9:.8),ay:-k*.13,bx:fx+sw(.1,2.6)*W*.7+px+sn(19,0)*W*.012-dr,by:fy+f[3]*.42+py,ha:k*.016,hb:f[2]*.46,c:WARM,i:on(.1,1.5)*1.05},
        {ax:W*(hoch?.12:.34),ay:-k*.12,bx:fx-f[2]*.06-sw(.7,3)*W*.6+px*.5+sn(23,2)*W*.014+dr*.4,by:fy+f[3]*.46,ha:k*.013,hb:f[2]*.34,c:KALT,i:on(.7,2.2)*.34},
        {ax:W*(hoch?.45:.1),ay:-k*.16,bx:W*(hoch?.2:.3)-sw(1,3.2)*W*.4-px*.4+sn(27,4)*W*.018-dr*.5,by:H*(hoch?.74:.92),ha:k*.012,hb:k*.23,c:WARM,i:on(1,2.6)*.42},
        {ax:W*(hoch?.62:.58),ay:-k*.2,bx:W*(hoch?.98:.97)+sw(1.2,3.4)*W*.4+px*.3+sn(31,1)*W*.016+dr*.6,by:H*(hoch?.7:.95),ha:k*.012,hb:k*.21,c:BLAU,i:on(1.2,2.8)*.85},
        {ax:W*(hoch?1.12:1.05),ay:H*(hoch?.06:.1),bx:fx-f[2]*.12+px*.6,by:fy+f[3]*.12,ha:k*.02,hb:f[2]*.22,c:BERN,i:on(1.5,3.2)*.6}
      ],t,1);
      return true;
    };
  });

  // Schau: das Licht wandert von Produktion zu Produktion
  scene('show',function(s){
    var ak=$$('.akt'), n=ak.length, side=function(i){return i%2?-1:1};
    ak.forEach(function(a){a._img=$('.akt-b',a);a._t=$('.akt-t',a);a._i=$('img',a)});
    s.init=function(){if(!R)s.gl=Light(s.cv)};
    s.measure=function(){s.t=top(s.sec);s.h=s.sec.offsetHeight;s.k=s.cv.offsetHeight;s.W=s.cv.offsetWidth;s.travel=s.h-s.k;s.step=(s.travel-s.k*.25)/(n-1);if(s.gl)s.gl.size()};
    s.vis=function(){return sy<s.t+s.h&&sy+VH*1.2>s.t};
    s.to=function(i){return i?s.t+s.k*.25+(i-.03)*s.step:s.t};
    s.frame=function(t){
      if(R)return false;
      var x=(sy-s.t-s.k*.25)/s.step+1, beam=null;
      for(var i=0;i<n;i++){
        var p=i?clamp((x-i)/.74):clamp((sy-s.t+s.k*.94)/(s.k*.9)), nx=i===n-1?0:clamp((x-i-1)/.74), a=ak[i], hid=p<=0||nx>=1;
        if(hid){if(a._h!==true){a._h=true;setClip(a,ZU);a.style.opacity=a._t.style.opacity=1}continue}
        a._h=false;
        if(!i)setClip(a,pool(p,s.W,s.k));else if(p>=1)setClip(a,'none');else{
          var g=openCone(p,side(i),s.W,s.k);setClip(a,poly(g));
          beam={ax:g.ax,ay:g.ay-s.k*.05,bx:g.bx,by:g.by,ha:g.ha+6,hb:g.hb*1.12,c:WARM,i:sm(0,.1,p)*(1-sm(.5,.9,p))*.5};
        }
        a.style.opacity=i?sm(0,.2,p).toFixed(3):1;
        a._t.style.opacity=(1-sm(.12,.5,nx)).toFixed(3);
        a._img.style.opacity=(1-sm(0,.8,nx)*.72).toFixed(3);
        a._i.style.transform='scale('+(1.07-.07*sm(0,1,p)).toFixed(4)+')';
      }
      if(s.gl){if(beam&&beam.i>.004){s.gl.draw([beam],t);s.off=0;return true}if(!s.off){s.gl.clear();s.off=1}}
      return false;
    };
    // Tastatur: fokussierte Produktion ins Licht holen
    if(!R)ak.forEach(function(a,i){$('a',a).addEventListener('focus',function(e){if(e.target.matches(':focus-visible'))scrollTo({top:s.to(i),behavior:'auto'})})});
  });

  // Flut: das Saallicht geht an
  scene('flut',function(s){
    var fl=$('.flut'), w=$('.flut-h');
    s.init=function(){if(!R)s.gl=Light(s.cv)};
    s.measure=function(){s.t=top(fl);s.h=fl.offsetHeight;s.k=s.cv.offsetHeight;s.W=s.cv.offsetWidth;s.travel=s.h-s.k;if(s.gl)s.gl.size()};
    s.vis=function(){return sy<s.t+s.h&&sy+VH*1.2>s.t};
    s.frame=function(t){
      if(R)return false;
      var p=clamp((sy-s.t+s.k*.06)/(s.travel*.88+s.k*.06));s.p=p;
      if(p>=1)setClip(w,'none');else setClip(w,poly(openCone(p,-1,s.W,s.k)));
      w.style.opacity=sm(0,.16,p).toFixed(3);
      if(s.gl){
        var g=openCone(p,-1,s.W,s.k), i=sm(0,.1,p)*(1-sm(.6,.95,p))*.9;
        if(i>.004){s.gl.draw([{ax:g.ax,ay:g.ay-s.k*.05,bx:g.bx,by:g.by,ha:g.ha+8,hb:g.hb*1.22,c:WARM,i:i}],t);s.off=0;return true}
        if(!s.off){s.gl.clear();s.off=1}
      }
      return false;
    };
  });

  // Produktionsliste: ein Lichtfleck auf der Bühne weitet sich zur hellen Fläche, während sie hereinkommt
  (function(){
    var sec=$('.prod'), w=$('.prod-k'); if(!sec||R)return;
    scenes.push({cv:d.createElement('i'),init:function(){},measure:function(){this.t=top(sec);this.W=sec.offsetWidth},
      vis:function(){return sy<this.t+VH&&sy+VH*1.2>this.t},
      frame:function(){
        var p=sy>=this.t+VH?1:sy+VH<this.t?0:clamp((sy-this.t+VH*.94)/(VH*.6));
        setClip(w,pool(p,this.W,VH));
        return false}});
  })();

  // Kontakt: das Saallicht geht aus, ein Spot bleibt
  scene('kontakt',function(s){
    var b=$('.blende'), tx=$('.kontakt-t'), inn=null;
    s.init=function(){s.gl=Light(s.cv)};
    s.measure=function(){s.t=top(s.sec);s.h=s.sec.offsetHeight;s.k=s.cv.offsetHeight;s.W=s.cv.offsetWidth;s.travel=s.h-s.k;if(s.gl)s.gl.size();
      s.cx=tx.offsetLeft+tx.offsetWidth*.5;s.cy=tx.offsetTop+tx.offsetHeight};
    s.vis=function(){return sy+VH>s.t};
    s.frame=function(t){
      var p=R?1:clamp((sy-s.t+VH*.4)/(s.travel*.9+VH*.4)), W=s.W, H=s.k, hoch=H>W;s.p=p;
      if(!R){
        var q=1-p, op=Math.pow(sm(.12,1,q),1.5), fade=sm(0,.16,q);
        var g={ax:mix(W*(hoch?.72:.64),W*.5,op),ay:-H*.03,ha:mix(5,W*.8,Math.pow(op,1.5)),bx:mix(s.cx,W*.5,op),by:mix(s.cy,H*1.2,op),hb:mix(W*(hoch?.42:.24),W*1.25,op)};
        if(q<=0.001){b.style.visibility='hidden'}else{b.style.visibility='visible';b.style.opacity=fade.toFixed(3);setClip(b,q>=.999?'none':poly(g))}
      }
      if(!s.gl)return false;
      var sw=R?0:Math.sin(t*.27);
      s.gl.draw([
        {ax:W*(hoch?.72:.64)-mx*W*.02,ay:-H*.1,bx:s.cx+mx*W*.05+sw*W*.008,by:s.cy,ha:H*.018,hb:W*(hoch?.62:.36),c:WARM,i:sm(.3,.9,p)*.95}
      ],t);
      return p>.28;
    };
  });

  // Projektseite: zwei Kegel umgeben das Titelbild
  scene('projekt',function(s){
    s.init=function(){s.gl=Light(s.cv)};
    s.measure=function(){s.t=top(s.sec);s.h=s.sec.offsetHeight;s.W=s.cv.offsetWidth;s.k=s.cv.offsetHeight;if(s.gl)s.gl.size()};
    s.vis=function(){return sy<s.t+s.h};
    s.frame=function(t){
      if(!s.gl)return false;var W=s.W,H=s.k,o=Math.sin(t*.21)*W*.012;
      s.gl.draw([
        {ax:W*.2,ay:-H*.14,bx:W*.6+o+mx*W*.05,by:H*1.02,ha:H*.015,hb:Math.max(W*.22,H*.18),c:WARM,i:.6},
        {ax:W*.86,ay:-H*.16,bx:W*.36-o+mx*W*.03,by:H*1.02,ha:H*.015,hb:Math.max(W*.24,H*.18),c:BLAU,i:.42},
        {ax:W*.5,ay:-H*.2,bx:W*.9+o,by:H,ha:H*.012,hb:Math.max(W*.14,H*.13),c:WARM,i:.22}
      ],t);
      return !R;
    };
  });

  // ---------- Kopfzeile: Farbe folgt dem Untergrund, beim Abwärtsscrollen zieht sie sich zurück ----------
  var kopf=$('.kopf'), secs=$$('[data-tone]').map(function(e){return {e:e,tone:e.getAttribute('data-tone')}}), lastY=scrollY;
  var fl=scenes.filter(function(s){return s.cv.getAttribute('data-licht')==='flut'})[0], ko=scenes.filter(function(s){return s.cv.getAttribute('data-licht')==='kontakt'})[0];
  function tone(){
    var y=scrollY+30, t='nacht', box=false;
    for(var i=0;i<secs.length;i++)if(y>=secs[i].t)t=secs[i].tone,box=t==='weiss';
    if(!R&&fl&&y>=fl.t&&y<fl.t+fl.h){t=fl.p>.62?'weiss':'nacht';box=false}
    if(!R&&ko&&y>=ko.t&&ko.p<.4)t='weiss';
    var c='kopf'+(t==='weiss'?' hell':'')+(box?' flaeche':'')+(t==='nacht'&&scrollY>VH*.8?' nf':'')+(kopf._weg?' weg':'');
    if(kopf.className!==c)kopf.className=c;
  }
  function kopfScroll(){
    var y=Math.max(0,scrollY),dy=y-lastY; if(Math.abs(dy)<6)return; lastY=y;
    kopf._weg=dy>0&&y>60&&!h.classList.contains('offen');
  }

  // ---------- Maße und Takt ----------
  var raf=0, bad=0, frames=0, lastT=0, lastDraw=0;
  function measure(){
    VW=innerWidth;VH=innerHeight;
    secs.forEach(function(s){s.t=top(s.e)});
    scenes.forEach(function(s){s.measure()});
    kick();
  }
  function tick(ms){
    raf=0; var t=(ms-now0)/1000+40, dt=Math.min(100,ms-lastT);lastT=ms;
    var k=R?1:1-Math.pow(touch?.0009:.004,dt/1000*1.6);
    var dy=scrollY-sy; sy=Math.abs(dy)>VH*2.5||Math.abs(dy)<.4?scrollY:sy+dy*k;
    var mk=1-Math.pow(.2,dt/1000);mx+=(tmx-mx)*mk;my+=(tmy-my)*mk;
    var more=Math.abs(scrollY-sy)>.4, drew=false;
    // Handy: ruhiges Licht braucht nur 30 Bilder pro Sekunde, beim Scrollen volle Rate
    var skip=touch&&!more&&ms-lastDraw<30;
    if(!skip){
      lastDraw=ms;
      for(var i=0;i<scenes.length;i++){var s=scenes[i];// außerhalb des Sichtfelds nur den Endzustand setzen, je einmal für „liegt noch unten“ und „liegt schon oben“
        if(s.vis()){s.done=0;if(s.frame(t))drew=true}else{var seite=sy<s.t?-1:1;if(s.done!==seite){s.done=seite;s.frame(t)}}}
    }else drew=true;
    tone();
    // Zu langsam? Auflösung schrittweise senken, nie die Bewegung.
    if(drew&&!skip&&dt<100){frames++;if(dt>(touch&&!more?48:26))bad++;if(frames>=50){if(bad>28)scenes.forEach(function(s){if(s.gl&&s.gl.q>.4){s.gl.q*=.78;s.gl.size()}});frames=bad=0}}
    if((more||drew)&&!d.hidden&&!(R&&!more))kick();
  }
  function kick(){if(!raf)raf=requestAnimationFrame(tick)}
  function boot(){
    scenes.forEach(function(s){s.init()});measure();
    addEventListener('scroll',function(){kopfScroll();if(touch&&!R)tmx=Math.sin(scrollY/VH*2.4)*.5;kick()},{passive:true});
    var w=innerWidth, rt=0;
    addEventListener('resize',function(){if(innerWidth===w&&touch)return;w=innerWidth;clearTimeout(rt);rt=setTimeout(measure,120)});
    if('ResizeObserver' in window){var bh=0;new ResizeObserver(function(){var n=d.body.offsetHeight;if(Math.abs(n-bh)>2){bh=n;clearTimeout(rt);rt=setTimeout(measure,60)}}).observe(d.body)}
    if(d.fonts&&d.fonts.ready)d.fonts.ready.then(measure);
    d.addEventListener('visibilitychange',function(){if(!d.hidden)kick()});
    addEventListener('pageshow',function(){sy=scrollY;measure()});
    if(!R){
      if(!touch)addEventListener('pointermove',function(e){tmx=e.clientX/VW*2-1;tmy=e.clientY/VH*2-1;kick()},{passive:true});
      else addEventListener('touchmove',function(e){var q=e.touches[0];tmx=(q.clientX/VW*2-1)*.9;tmy=q.clientY/VH*2-1;kick()},{passive:true});
    }
  }
  var f0=$('.figur');
  if(f0&&!f0.complete){var go1=function(){if(go1){go1=null;boot()}};f0.onload=go1;f0.onerror=go1}
  else if(f0&&f0.decode)f0.decode().then(boot,boot);else boot();

  // Sprung zur ersten Produktion: dort landen, wo das Bild ganz offen ist
  var ka=$('.auftakt .knopf'), show=scenes.filter(function(s){return s.to})[0];
  if(ka&&show&&!R)ka.addEventListener('click',function(e){e.preventDefault();scrollTo({top:show.to(0),behavior:'smooth'})});

  // ---------- Menü ----------
  var mb=$('.mb'), me=$('#menue'), main=$('main'), mt=0;
  if(mb){
    var menu=function(o){
      clearTimeout(mt); mb.setAttribute('aria-expanded',o); main.inert=o;
      if(o){me.hidden=false;kopf._weg=false;tone();void me.offsetWidth;h.classList.add('offen')}
      else{h.classList.remove('offen');mt=setTimeout(function(){me.hidden=true},R?0:650)}
    };
    mb.addEventListener('click',function(){menu(!h.classList.contains('offen'))});
    $$('a',me).forEach(function(a){a.addEventListener('click',function(){menu(false)})});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&h.classList.contains('offen')){menu(false);mb.focus()}});
    matchMedia('(min-width:900px)').addEventListener('change',function(m){if(m.matches&&h.classList.contains('offen'))menu(false)});
  }

  // ---------- Leistungen: ein Bildfeld, das Licht zeigt immer das passende Motiv ----------
  var li=$$('.leist-l>li'), lb0=$$('.lb-i'), zi=1, curL=0;
  // Quer liegt das Bildfeld daneben, hochkant über jedem Text: nur die gebrauchten Bilder bleiben in der Seite
  (function(){
    var mq=matchMedia('(min-width:900px)'), k=$('.leist-k'), b=$('.leist-b'), m=$$('.leist-m'); if(!k)return;
    var set=function(){if(mq.matches){k.appendChild(b);m.forEach(function(x){if(x.parentNode)x.parentNode.removeChild(x)})}else{if(b.parentNode)k.removeChild(b);m.forEach(function(x,i){li[i].insertBefore(x,li[i].firstChild)})}};
    set();mq.addEventListener('change',set);
  })();
  if(li.length&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){en.forEach(function(x){
      if(!x.isIntersecting)return;var i=li.indexOf(x.target);if(i===curL)return;curL=i;
      li.forEach(function(l,j){l.classList.toggle('dran',j===i)});
      var b=lb0[i];b.style.zIndex=++zi;b.classList.remove('an');b.classList.add('start');void b.offsetWidth;b.classList.remove('start');b.classList.add('an');
    })},{rootMargin:'-48% 0px -48% 0px'});
    li.forEach(function(l){io.observe(l)});li[0].classList.add('dran');
  }

  // ---------- Produktionen: Filter, „Alle zeigen“, Vorschau ----------
  var list=$('.rundown');
  if(list){
    // Eingeklappte Zeilen liegen außerhalb der Seite, ihre Bilder werden erst bei Bedarf geladen
    var rows=$$('.row',list), rest=rows.filter(function(r){return r.classList.contains('more')});
    rest.forEach(function(r){list.removeChild(r)});
    var fb=$$('.filter button'), moreB=$('.more-btn');
    var openAll=function(){rest.forEach(function(r){list.appendChild(r)});rest=[];list.removeAttribute('data-collapsed');if(moreB){moreB.setAttribute('aria-expanded','true');moreB.hidden=true}};
    if(moreB)moreB.addEventListener('click',function(){var f=rows[12];openAll();var a=f&&$('a',f);if(a)a.focus({preventScroll:true})});
    $$('[data-goto]').forEach(function(t){t.addEventListener('click',function(){
      var b=fb.filter(function(x){return x.getAttribute('data-f')===t.getAttribute('data-goto')})[0];if(b)b.click();
      scrollTo({top:top($('#produktionen')),behavior:R?'auto':'smooth'});
    })});
    fb.forEach(function(b){b.addEventListener('click',function(){
      var f=b.getAttribute('data-f');
      var apply=function(){
        fb.forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false')});
        if(f!=='*')openAll();
        rows.forEach(function(r){r.hidden=!(f==='*'||r.getAttribute('data-sender')===f)});
      };
      if(d.startViewTransition&&!R){h.classList.add('vt-filter');d.startViewTransition(apply).finished.then(function(){h.classList.remove('vt-filter')},function(){h.classList.remove('vt-filter')})}else apply();
    })});
    var peek=$('.peek');
    if(peek&&matchMedia('(hover:hover)').matches){
      var pi=new Image(), x=0,y=0,tx=0,ty=0,on=false,pr=0,off=0;
      var loop=function(){x+=(tx-x)*.14;y+=(ty-y)*.14;peek.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';pr=on?requestAnimationFrame(loop):0};
      rows.forEach(function(r){
        r.addEventListener('mouseenter',function(e){
          r.style.setProperty('--mx',e.clientX-r.getBoundingClientRect().left+'px');
          clearTimeout(off);pi.src=r.getAttribute('data-img');if(!pi.parentNode){pi.alt='';peek.appendChild(pi)}peek.classList.add('on');on=true;if(!pr)pr=requestAnimationFrame(loop)});
        r.addEventListener('mouseleave',function(){off=setTimeout(function(){peek.classList.remove('on');on=false},40)});
      });
      d.addEventListener('mousemove',function(e){
        var w=peek.offsetWidth,q=peek.offsetHeight;
        tx=Math.min(e.clientX+32,innerWidth-w-20);ty=e.clientY+44+q>innerHeight?e.clientY-q-44:e.clientY+44;
        if(!on&&!peek.classList.contains('on')){x=tx;y=ty}
      },{passive:true});
    }
  }

  // ---------- Seitenübergang: das angeklickte Bild wird zum Titelbild ----------
  var named=null;
  var name=function(e){if(named)named.style.viewTransitionName='';named=e;if(e)e.style.viewTransitionName='bild'};
  d.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-vt],.row>a'); if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
    var im=$('.akt-b,.p-next-b',a), po=$('.p-bild'), pk=$('.peek.on');
    if(!im)im=pk||$('.c-th',a);
    if(po)po.style.viewTransitionName='none';
    if(im&&im.offsetWidth)name(im);
  });
  addEventListener('pageshow',function(e){if(e.persisted){name(null);var po=$('.p-bild');if(po)po.style.viewTransitionName=''}});
  // Geht es nicht zu einer Projektseite weiter, bleibt das Titelbild Teil der Seite und geht mit ihr aus dem Licht
  addEventListener('pageswap',function(e){
    var po=$('.p-bild'), z=e.activation&&e.activation.entry&&e.activation.entry.url||'';
    if(po&&/(\/|index|impressum|datenschutz|404)(\.html)?([?#].*)?$/.test(z))po.style.viewTransitionName='none';
  });

  // ---------- Am Set: Galerie und Großansicht ----------
  var gal=$('.gal');
  if(gal){
    var figs=$$('figure',gal), lb=$('.lb'), lbi=new Image(), lbc=$('.lb-c',lb), cur=0, last=null;
    var idx=function(){var g=gal.getBoundingClientRect(),pad=parseFloat(getComputedStyle(gal).paddingLeft),best=0,bd=1e9;figs.forEach(function(f,i){var q=Math.abs(f.getBoundingClientRect().left-g.left-pad);if(q<bd){bd=q;best=i}});return best};
    var goG=function(i){i=Math.max(0,Math.min(figs.length-1,i));gal.scrollTo({left:figs[i].offsetLeft-figs[0].offsetLeft,behavior:R?'auto':'smooth'})};
    $$('[data-bts]').forEach(function(b){b.addEventListener('click',function(){goG(idx()+(+b.getAttribute('data-bts')))})});
    var showI=function(i){cur=(i+figs.length)%figs.length;var b=$('.gal-b',figs[cur]);lbi.src=b.getAttribute('data-full');lbi.alt=$('img',b).alt;if(!lbi.parentNode)lb.insertBefore(lbi,lb.firstChild);lbc.textContent='Bild '+(cur+1)+' von '+figs.length;lb.classList.remove('da');void lb.offsetWidth;lb.classList.add('da')};
    var open=function(i){last=d.activeElement;lb.hidden=false;showI(i);h.classList.add('lb-on');main.inert=true;$('.lb-x',lb).focus({preventScroll:true})};
    var close=function(){lb.hidden=true;h.classList.remove('lb-on');main.inert=false;goG(cur);if(last)last.focus({preventScroll:true})};
    d.body.appendChild(lb);
    var laden=function(){$$('img',gal).forEach(function(i){i.loading='eager'})};
    if('IntersectionObserver' in window){var gi=new IntersectionObserver(function(e){if(e[0].isIntersecting){laden();gi.disconnect()}},{rootMargin:'60% 0px'});gi.observe(gal)}else laden();
    figs.forEach(function(f,i){$('.gal-b',f).addEventListener('click',function(){open(i)})});
    $('.lb-x',lb).addEventListener('click',close);
    $('.lb-p',lb).addEventListener('click',function(){showI(cur-1)});$('.lb-n',lb).addEventListener('click',function(){showI(cur+1)});
    if(figs.length<2)$('.lb-p',lb).hidden=$('.lb-n',lb).hidden=true;
    lb.addEventListener('click',function(e){if(e.target===lb)close()});
    d.addEventListener('keydown',function(e){if(lb.hidden)return;
      if(e.key==='Escape')close();else if(e.key==='ArrowLeft')showI(cur-1);else if(e.key==='ArrowRight')showI(cur+1);
      else if(e.key==='Tab'){var b=$$('button:not([hidden])',lb),j=b.indexOf(d.activeElement);e.preventDefault();b[(j+(e.shiftKey?-1:1)+b.length)%b.length].focus()}});
    var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
    lb.addEventListener('touchend',function(e){if(sx===null)return;var q=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(q)>45)showI(cur+(q<0?1:-1))});
  }
})();
