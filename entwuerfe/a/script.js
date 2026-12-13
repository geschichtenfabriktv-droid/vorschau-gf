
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

/* Pegel aus echtem Sendeton, gebaut mit ton.py */
var GFTON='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';

/* ===== Entwurf A: Leinwand ===== */
(function(){
  var d=document,h=d.documentElement,R=GF.reduce,kino=h.classList.contains('kino')&&!R;
  if(R)h.classList.remove('kino');
  var $=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
  var clamp=function(v){return v<0?0:v>1?1:v},mix=function(a,b,t){return a+(b-a)*t},seg=function(t,a,b){return clamp((t-a)/(b-a))},soft=function(t){return t*t*(3-2*t)};
  var touch=matchMedia('(hover:none)').matches;
  var VW=0,VH=0,hoch=false;

  // ---------- Öffnung der Leinwand: Strich, Scope 2,39, 16:9, voll. Ergebnis: Rand links/rechts und oben/unten in px ----------
  function rahmen(t){
    var sw=VW*(hoch?.8:.62),sh=sw/2.39,bw=VW*(hoch?1:.82),bh=bw*9/16,w,hh,k;
    if(t<.12){k=soft(t/.12);w=sw*k;hh=2}
    else if(t<.4){k=soft(seg(t,.12,.36));w=sw;hh=mix(2,sh,k)}
    else if(t<.68){k=soft(seg(t,.42,.64));w=mix(sw,bw,k);hh=mix(sh,bh,k)}
    else{k=soft(seg(t,.68,1));w=mix(bw,VW,k);hh=mix(bh,VH,k)}
    return [Math.max(0,(VW-w)/2),Math.max(0,(VH-hh)/2)];
  }
  function oeffne(el,t){
    var c='none'; if(t<1){var r=rahmen(t);c='inset('+r[1].toFixed(1)+'px '+r[0].toFixed(1)+'px)'}
    if(el._c!==c){el._c=c;el.style.webkitClipPath=c;el.style.clipPath=c}
  }
  function breite(spans,k){
    spans.forEach(function(s){var z=+s.getAttribute(hoch?'data-m':'data-s'),v=mix(75,z,k).toFixed(1)+'%';if(s._v!==v){s._v=v;s.style.fontStretch=v}});
  }

  var blau=d.body.classList.contains('blau');
  var werke=kino?$$('.gewerk').map(function(e){return {e:e,i:$$('.g-bild>*',e),l:$$('.g-liste li',e),n:0}}):[];
  var buehne=$('.buehne'),finale=$('.finale'),filme=[],fin=null,off=$$('[data-oeffnen]'),flaechen=$$('[data-ton]').filter(function(e){return !e.closest('.buehne')});
  if(kino&&buehne)filme=$$('.film',buehne).map(function(e){return {e:e,b:$('.bild',e),v:$('video',e),m:$$('.bild img,.bild video',e),t:$('.titel',e),s:$$('.titel span',e),x:$('.film-t',e),ton:e.getAttribute('data-ton'),last:-1}});
  if(kino&&finale)fin={p:$('.partner',finale),i:[].slice.call($('.partner',finale).children),s:$$('.k-titel span',finale),last:-1};

  // ---------- Maße: nur neu, wenn sich die Breite ändert (Adressleiste auf dem Handy ändert nur die Höhe) ----------
  var m={};
  function messen(){
    var cw=h.clientWidth; hoch=innerWidth<=innerHeight; VW=cw;
    VH=filme.length?$('.saal',buehne).offsetHeight:innerHeight;
    var sy=scrollY;
    if(buehne){m.b0=buehne.getBoundingClientRect().top+sy;m.b1=m.b0+buehne.offsetHeight}
    if(finale){m.f0=finale.getBoundingClientRect().top+sy;m.f1=m.f0+finale.offsetHeight}
    fest=kino&&!!filme.length&&d.body.classList.contains('breit')&&handy.matches;h.classList.toggle('fest',fest);
    filme.forEach(function(f){
      var tr=f.t.style.transform;f.s.forEach(function(s){s.style.transform=''});f.t.style.transform='none';
      var a=f.t.getBoundingClientRect(),b=f.e.getBoundingClientRect();
      f.H=a.height;f.B=a.bottom-b.top;f.L=a.left-b.left;
      var br=function(k){breite(f.s,k);var l=1e9,r=0;f.s.forEach(function(s){var q=s.firstChild,g=d.createRange();g.selectNode(q);g=g.getBoundingClientRect();l=Math.min(l,g.left);r=Math.max(r,g.right)});return r-l};
      f.W=[0,.25,.5,.75,1].map(br);f.sh=VW*(hoch?.8:.62)/2.39;f.t.style.transform=tr;f.last=-1;
      f.r=parseFloat(f.t.style.getPropertyValue(hoch?'--rm':'--r'))||1;
    });
    if(fin)fin.last=-1;
    werke.forEach(function(g){g.y=g.e.getBoundingClientRect().top+sy;g.h=g.e.offsetHeight});
    off.forEach(function(e){var r=e.getBoundingClientRect();e._y=r.top+sy;e._h=r.height});
    flaechen.forEach(function(e){var r=e.getBoundingClientRect();e._y=r.top+sy;e._e=r.bottom+sy});
  }

  // Handy mit 16:9: Die Leinwand steht fest. Der neue Film schiebt sich von unten in denselben Rahmen, der alte weicht nach
  // oben aus, und die Titel rollen im selben Takt weiter.
  var fest=false;
  function rollen(f,t,nx){
    var key='r'+t+'|'+nx; if(f.last===key)return; f.last=key;
    var zu=t<=0||nx>=1; f.e.style.visibility=zu?'hidden':'visible'; if(zu){if(f.x)f.x.style.opacity=1;return}
    if(!f.b){ // weiße Seite: kommt als ganzes Blatt von unten
      f.e.style.transform=t<1?'translate3d(0,'+((1-t)*100).toFixed(2)+'%,0)':'none';f.t.style.transform='none';breite(f.s,1);return;
    }
    var letzter=f===filme[filme.length-2],k=soft(seg(t,0,.9)),a=letzter?0:soft(seg(nx,0,.9)),c=k<1?'inset('+((1-k)*100).toFixed(2)+'% 0 0 0)':'none';
    f.b.style.opacity=1;f.b.style.transform='none';f.b.style.webkitClipPath=c;f.b.style.clipPath=c;
    var y=(1-k)*26-a*16,z=1+(1-k)*.08,tr='translate3d(0,'+y.toFixed(2)+'%,0) scale('+z.toFixed(4)+')';
    f.m.forEach(function(e){e.style.transform=tr;e.style.filter=a?'brightness('+(1-.55*a).toFixed(3)+')':'none'});
    var w=f.H*1.16,ty=(1-soft(seg(t,.06,.94)))*w-(letzter?0:soft(seg(nx,.06,.94)))*w;
    f.t.style.transform='none';breite(f.s,1);
    f.s.forEach(function(s){s.style.transform='translate3d(0,'+ty.toFixed(1)+'px,0)'});
    if(f.x){f.x.style.opacity=(seg(t,.66,1)*(letzter?1:1-seg(nx,0,.34))).toFixed(3);f.x.style.transform='translate3d(0,'+((1-soft(seg(t,.6,1)))*14).toFixed(1)+'px,0)'}
  }

  function zeichne(f,t,naechster){
    if(fest)return rollen(f,t,naechster);
    var key=t+'|'+naechster; if(f.last===key)return; f.last=key;
    var zu=t<=0||naechster>=1; f.e.style.visibility=zu?'hidden':'visible'; if(zu){if(f.x)f.x.style.opacity=1;return}
    oeffne(f.e,t);
    // Der Titel sitzt mittig im jeweiligen Format, wächst mit der Öffnung und wandert dann an seinen Platz unten links
    var br=soft(seg(t,.14,.92)),q4=Math.min(3,br*4|0),w=mix(f.W[q4],f.W[q4+1],br*4-q4),k=soft(seg(t,.6,1)),ra=rahmen(t),fw=VW-2*ra[0],fh=VH-2*ra[1],
        s0=Math.min(.88*fw/w,.84*Math.max(fh,f.sh)/f.H,1.25),s=mix(s0,f.r,k),
        x=mix((VW-w*s)/2-f.L,0,k),u=mix(VH/2+f.H*s/2,f.B,k);
    u=Math.min(u,VH-ra[1]-fh*.05*(1-k)+(1-seg(t,.36,.42))*VH);
    f.t.style.transform='translate3d('+x.toFixed(1)+'px,'+(u-f.B).toFixed(1)+'px,0) scale('+s.toFixed(4)+')';
    breite(f.s,br);
    if(f.b)f.b.style.transform='scale('+(mix(1.16,1,soft(t))+.05*naechster).toFixed(4)+')';
    if(f.b)f.b.style.opacity=seg(t,.1,.2).toFixed(3); // erst ein Strich aus Licht, dann das Bild
    if(f.x)f.x.style.opacity=seg(t,.86,1).toFixed(3);
    f.e.style.opacity=(1-.55*soft(seg(naechster,.1,.8))).toFixed(3);
  }

  // ---------- Filme: erst laden, wenn die Szene naht; nur die sichtbare Szene läuft ----------
  var spar=navigator.connection&&navigator.connection.saveData,handy=matchMedia('(max-aspect-ratio: 1/1) and (max-width: 600px)');
  function lade(v){
    var q=v.getAttribute(handy.matches?'data-hoch':'data-quer'); if(v._q===q)return; v._q=q;
    v.classList.remove('laeuft');v.muted=true;v.preload='auto';v.src=q;
    v.ontimeupdate=function(){if(v.currentTime>0){v.ontimeupdate=null;v.classList.add('laeuft')}};
  }
  function filmLauf(tt){
    if(spar)return;
    filme.forEach(function(f,i){
      var v=f.v; if(!v)return;
      var an=tt[i]>.08&&!(tt[i+1]>=1)&&!d.hidden&&cur<m.b1,nah=an||(i&&tt[i-1]>.55&&tt[i]<1);
      if(nah)lade(v);
      if(an&&v.paused&&!v._p){v._p=1;var p=v.play(),fertig=function(){v._p=0};p&&p.then?p.then(fertig,fertig):fertig()}
      else if(!an&&!v.paused)v.pause();
    });
  }
  d.addEventListener('visibilitychange',function(){los()});
  // Stromsparmodus auf dem iPhone verbietet den automatischen Start: beim ersten Antippen erneut versuchen
  addEventListener('touchend',function(){los()},{passive:true});

  // ---------- Filme und bewegter Ton bei den Leistungen: laufen nur, solange man sie sieht ----------
  var klang=0,ortNav=$$('.nav a,.menue nav a').filter(function(a){return /#/.test(a.getAttribute('href'))}),ziele=null,wo='';
  function medien(y){
    var an=null;
    werke.forEach(function(g){
      var da=!d.hidden&&y>g.y-innerHeight*.8&&y<g.y+g.h-innerHeight*.2;
      g.i.forEach(function(e,i){
        if(e.tagName==='VIDEO'){
          if(y>g.y-innerHeight&&y<g.y+g.h&&Math.abs(i-g.n)<2&&!e.src&&!spar){e.muted=true;e.preload='auto';e.src=e.getAttribute('data-src')}
          if(da&&i===g.n&&e.src){if(e.paused&&!e._p){e._p=1;var p=e.play(),f=function(){e._p=0};p&&p.then?p.then(f,f):f()}}
          else if(!e.paused)e.pause();
        }else if(e.tagName==='CANVAS'&&da&&i===g.n)an=e;
      });
    });
    if(an&&klang!==an){klang=an;tonBild(an)}
    if(buehne&&ortNav.length){
      if(!ziele)ziele=ortNav.map(function(a){return a.getAttribute('href').split('#')[1]}).filter(function(x,i,a){return a.indexOf(x)===i}).map(function(x){return d.getElementById(x)});
      var jetzt='';ziele.forEach(function(z){if(z&&z.getBoundingClientRect().top<=innerHeight*.45)jetzt=z.id});
      if(jetzt!==wo){wo=jetzt;ortNav.forEach(function(a){if(a.getAttribute('href').split('#')[1]===wo)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
    }
  }
  // Pegel aus echtem Sendeton (ton.js): 40 Frequenzbänder, 25 Werte je Sekunde
  var pegel=typeof GFTON==='string'?atob(GFTON):'',BD=40,glatt=new Float32Array(BD),ringe=[],letzt=0,nr=0,puls=0,farbe=blau?'#6478ff':'#fff';
  function tonBild(c){
    if(klang!==c)return;
    var sicht=!d.hidden&&werke.some(function(w){return w.i[w.n]===c&&scrollY>w.y-innerHeight*.8&&scrollY<w.y+w.h-innerHeight*.2});
    var g=c.getContext('2d'),W=c.clientWidth,H=c.clientHeight,q=Math.min(2,devicePixelRatio||1),t=performance.now()/1000,i,v,n=pegel.length/BD;
    if(!sicht||!W||!n){klang=0;return}
    if(c.width!==Math.round(W*q)||c.height!==Math.round(H*q)){c.width=Math.round(W*q);c.height=Math.round(H*q)}
    g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,W,H);
    var p=(t*25)%n,a=p|0,b=(a+1)%n,f=p-a,laut=0;
    for(i=0;i<BD;i++){v=(pegel.charCodeAt(a*BD+i)*(1-f)+pegel.charCodeAt(b*BD+i)*f)/255;glatt[i]+=(v-glatt[i])*(v>glatt[i]?.45:.12);laut+=glatt[i]/BD}
    if(c.getAttribute('data-klang')==='pegel'){
      // Audio-Mastering: 40 Bänder, gespiegelt. Laute Anteile tragen die Akzentfarbe.
      var z=H/BD,dk=Math.max(3,z*.56),mx=W*.43;
      for(i=0;i<BD;i++){
        var l=dk+glatt[i]*mx,y0=H-(i+.5)*z-dk/2,gr=mx*.6;
        g.globalAlpha=.35+.65*glatt[i];g.fillStyle='#fff';g.fillRect(W/2-Math.min(l,gr),y0,Math.min(l,gr)*2,dk);
        if(l>gr){g.globalAlpha=1;g.fillStyle=farbe;g.fillRect(W/2-l,y0,l-gr-2,dk);g.fillRect(W/2+gr+2,y0,l-gr-2,dk)}
      }
    }else{
      // Sounddesign: Jeder Ausschlag schickt eine Schallwelle durch den Raum
      var R0=Math.min(W,H)*.1,RM=Math.hypot(W,H)*.56,k;
      puls+=(laut-puls)*.14;
      if(t-letzt>.17||t<letzt){letzt=t;nr++;ringe.push({t:t,k:laut,f:nr%5===0,w:Array.prototype.slice.call(glatt,0,24)});if(ringe.length>30)ringe.shift()}
      ringe.forEach(function(r){
        var al=(t-r.t)/4.6;if(al>1||al<0)return;var rr=R0+(RM-R0)*al,s=1-al;
        g.beginPath();
        for(k=0;k<=96;k++){var w=k/96*Math.PI*2-1.5708,j=(k%96)/4,x=r.w[Math.min(23,Math.round(Math.abs(j-12)*2))],e=rr*(1+(x-.35)*.1*s);if(k)g.lineTo(W/2+Math.cos(w)*e,H/2+Math.sin(w)*e);else g.moveTo(W/2+Math.cos(w)*e,H/2+Math.sin(w)*e)}
        g.closePath();g.globalAlpha=Math.min(1,s*(.25+r.k*1.5));g.lineWidth=1+r.k*9*s;g.strokeStyle=r.f?farbe:'#fff';g.stroke();
      });
      g.globalAlpha=1;g.fillStyle='#fff';g.beginPath();g.arc(W/2,H/2,R0*(.55+puls*1.1),0,7);g.fill();
    }
    g.globalAlpha=1;requestAnimationFrame(function(){tonBild(c)});
  }

  // ---------- Ablauf ----------
  var intro=1,introAb=0,cur=scrollY,raf=0,lastY=scrollY,ton='';
  // Ablauf der Bühne in Bildhöhen: 0,15 stehen, dann je 1,0 öffnen und 0,32 stehen
  var T=.85,HALT=.3,VOR=.15;
  function tonSetzen(t,fl){
    var k=t+fl; if(k===ton)return; ton=k;
    h.classList.toggle('ton-hell',t==='hell');h.classList.toggle('ton-dunkel',t!=='hell');h.classList.toggle('flaeche',fl);
  }
  function bild(jetzt){
    raf=0; var y=scrollY,weiter=false;
    if(introAb){intro=clamp((jetzt-introAb)/2300);if(intro<1)weiter=true;else introAb=0}
    // Weiches Nachlaufen glättet das Mausrad; auf dem Finger fast unmittelbar
    var dif=y-cur; if(Math.abs(dif)>VH*2.5)cur=y; else cur+=dif*(touch?.5:.17); if(Math.abs(y-cur)<.4)cur=y; else weiter=true;
    var t='',fl=false;
    if(filme.length&&cur<m.b1){
      var u=(cur-m.b0)/VH,tt=filme.map(function(f,i){return i?clamp((u-VOR-(i-1)*(T+HALT))/T):intro});
      filme.forEach(function(f,i){zeichne(f,tt[i],i+1<tt.length?tt[i+1]:0)});
      for(var i=filme.length-1;i>=0;i--)if(tt[i]>.97||i===0){t=filme[i].ton;break}
      if(y>m.b1-VH+4){t='hell';fl=true}
      filmLauf(tt);
    }else if(filme.length)filme.forEach(function(f){if(f.v&&!f.v.paused)f.v.pause()});
    if(fin&&cur>m.f0-VH){
      var q=clamp(((cur-m.f0)/VH-.2)/.86);
      if(fin.last!==q){fin.last=q;
        oeffne(fin.p,1-q);fin.p.style.visibility=q>=1?'hidden':'visible';
        breite(fin.s,soft(seg(q,.3,1)));
        fin.i.forEach(function(e){e.style.opacity=q>=1?1:(1-seg(q,.06,.4)).toFixed(3)});
      }
      if(y>=m.f0-4){t=q>.04?'dunkel':'hell';fl=false}
    }
    werke.forEach(function(g){
      if(y<g.y-VH||y>g.y+g.h)return;
      var q=clamp((y-g.y+VH*.12)/(g.h-innerHeight))*4,n=Math.min(3,q|0);
      g.l.forEach(function(l,i){var v=clamp(q-i).toFixed(3);if(l._k!==v){l._k=v;l.style.setProperty('--k',v)}});
      if(n!==g.n){
        g.i.forEach(function(im,i){im.classList.toggle('war',i===g.n);im.classList.toggle('an',i===n)});
        g.l.forEach(function(l,i){l.classList.toggle('an',i===n)});g.n=n;
      }
    });
    off.forEach(function(e){
      if(R)return;
      var k=soft(clamp((cur+innerHeight-e._y)/Math.min(innerHeight*.95,e._h+innerHeight*.35)));
      if(e._k===k)return;e._k=k;var c=k>=1?'none':'inset('+((1-k)*42).toFixed(2)+'% '+((1-k)*26).toFixed(2)+'%)';
      var im=e.firstElementChild;im.style.webkitClipPath=c;im.style.clipPath=c;
    });
    if(!t){
      fl=true;t='hell';
      flaechen.forEach(function(e){if(e._y<=y+36&&e._e>y+36)t=e.getAttribute('data-ton')});
      if(y<8&&!buehne)fl=false;
    }
    tonSetzen(t,fl);medien(y);
    var runter=y>lastY+2,hochz=y<lastY-2;
    if(!fl||hochz||y<80)h.classList.remove('kopf-weg');else if(runter)h.classList.add('kopf-weg');
    if(runter||hochz)lastY=y;
    if(weiter)raf=requestAnimationFrame(bild);
  }
  function los(){if(!raf)raf=requestAnimationFrame(bild)}
  messen();
  if(filme.length&&!h.classList.contains('ni')&&scrollY<10&&!location.hash){intro=0;d.fonts&&d.fonts.ready?Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,700)})]).then(function(){messen();introAb=performance.now()+120;los()}):introAb=performance.now()}
  cur=scrollY; bild(performance.now());
  addEventListener('scroll',los,{passive:true});
  // Bleibt der Finger mitten in einem Wechsel stehen, läuft der Wechsel weich zu Ende
  var finger=false,ruhe=0;
  var setzen=function(){
    if(!fest||finger||h.classList.contains('menue-on'))return;
    var u=(scrollY-m.b0)/VH-VOR,n=filme.length-1; if(u<=0||scrollY>=m.b0+VH*(VOR+n*(T+HALT)))return;
    var i=Math.floor(u/(T+HALT)),r=(u-i*(T+HALT))/T; if(r<=.02||r>=.98||i>=n)return;
    var ziel=m.b0+VH*(VOR+i*(T+HALT)+(r<(lastRichtung>0?.28:.72)?-HALT*.5:T+HALT*.4)); if(i===0&&ziel<m.b0+VH*VOR)ziel=m.b0;
    scrollTo({top:ziel,behavior:'smooth'});
  };
  var lastRichtung=1,vorher=scrollY;
  addEventListener('scroll',function(){if(!fest)return;if(scrollY!==vorher){lastRichtung=scrollY>vorher?1:-1;vorher=scrollY}clearTimeout(ruhe);ruhe=setTimeout(setzen,170)},{passive:true});
  addEventListener('touchstart',function(){finger=true;clearTimeout(ruhe)},{passive:true});
  ['touchend','touchcancel'].forEach(function(n){addEventListener(n,function(e){if(e.touches&&e.touches.length)return;finger=false;clearTimeout(ruhe);ruhe=setTimeout(setzen,170)},{passive:true})});
  var bw=innerWidth,bh=innerHeight,neu=function(){messen();los()};
  addEventListener('resize',function(){if(innerWidth!==bw||(!touch&&innerHeight!==bh)){bw=innerWidth;bh=innerHeight;neu()}});
  addEventListener('load',neu); if(d.fonts&&d.fonts.ready)d.fonts.ready.then(neu);
  if('ResizeObserver' in window){var last=0;new ResizeObserver(function(){var x=d.body.offsetHeight;if(x!==last){last=x;neu()}}).observe(d.body)}

  // Tastatur: Wer mit Tab zu einer Produktion springt, bekommt sie auf der Leinwand zu sehen
  filme.forEach(function(f,i){
    var sichtbar=function(){var z=i?m.b0+VH*(VOR+(i-1)*(T+HALT)+T+.05):m.b0;if(Math.abs(scrollY-z)>VH*.3)scrollTo({top:z,behavior:'auto'})};
    f.e.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible'))sichtbar()});
  });
  // Verdeckte Filme bleiben per Tab erreichbar
  var tabs=filme.filter(function(f){return $('.film-a',f.e)});
  if(tabs.length)d.addEventListener('keydown',function(e){
    if(e.key!=='Tab')return;
    var a=d.activeElement,i=-1;tabs.forEach(function(f,j){if(f.e.contains(a))i=j});
    var ziel=null;
    if(i>=0)ziel=tabs[i+(e.shiftKey?-1:1)];
    else if(!e.shiftKey&&a&&a.closest&&a.closest('.auftakt'))ziel=tabs[0];
    if(ziel){e.preventDefault();ziel.e.style.visibility='visible';$('.film-a',ziel.e).focus({preventScroll:true})}
  });

  // ---------- Gewerke: Das Wort geht auf die volle Breite, sobald sein Bild steht ----------
  var gw=$$('.gewerk');
  if(gw.length&&kino&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.parentNode.classList.add('da');io.unobserve(x.target)}})},{rootMargin:'0px 0px -22% 0px'});
    gw.forEach(function(g){io.observe($('.g-saal',g))});
    werke.forEach(function(g){g.l.forEach(function(l,i){l.addEventListener('click',function(){scrollTo({top:g.y+(g.h-innerHeight)*(i+.5)/4-VH*.12,behavior:'smooth'})})})});
  }else gw.forEach(function(g){g.classList.add('da')});

  // ---------- Menü ----------
  var me=$('.menue'),auf=$('.menue-auf');
  if(me){
    var zu=function(sofort){
      if(me.hidden)return;auf.setAttribute('aria-expanded','false');h.classList.remove('menue-on');
      var ende=function(){me.hidden=true;me.classList.remove('geht')};
      if(sofort===true||R)ende();else{me.classList.add('geht');setTimeout(ende,380)}
    };
    auf.addEventListener('click',function(){me.classList.remove('geht');me.hidden=false;auf.setAttribute('aria-expanded','true');h.classList.add('menue-on');$('.menue-zu').focus({preventScroll:true})});
    $('.menue-zu').addEventListener('click',function(){zu();auf.focus({preventScroll:true})});
    $$('a',me).forEach(function(a){a.addEventListener('click',function(){zu()})});
    me.addEventListener('keydown',function(e){
      if(e.key==='Escape'){zu();auf.focus()}
      if(e.key==='Tab'){var f=$$('a,button',me),i=f.indexOf(d.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}
    });
  }
  // Sprungmarken: über die Bühne hinweg springen statt sie im Zeitraffer abzuspielen
  $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
    var id=a.getAttribute('href').slice(1),z=d.getElementById(id); if(!z)return; e.preventDefault();
    h.classList.remove('menue-on');
    var top=id==='inhalt'?0:z.getBoundingClientRect().top+scrollY,weit=Math.abs(top-scrollY)>innerHeight*1.5;
    var geh=function(){scrollTo({top:top,behavior:weit||R?'instant':'smooth'});if(weit)cur=top;los()};
    if(weit&&d.startViewTransition&&!R&&!a.closest('.menue'))d.startViewTransition(function(){geh();if(raf)cancelAnimationFrame(raf);bild(performance.now())});else geh();
    history.replaceState(null,'',id==='inhalt'?location.pathname:'#'+id);
  })});

  // ---------- Produktionen: Filter, „Alle zeigen“, Vorschau ----------
  var list=$('.rundown'),peek=$('.peek');
  if(list){
    var rows=$$('.row',list),fb=$$('.filter button'),more=$('.more-btn'),st=$('.prod [role=status]');
    var alle=function(){list.removeAttribute('data-collapsed');more.setAttribute('aria-expanded','true');more.hidden=true};
    more.addEventListener('click',function(){alle();var a=$('a,div',rows[12]);a.tabIndex=a.tabIndex<0?-1:0;a.focus({preventScroll:true})});
    var filtern=function(f){
      var n=0;
      fb.forEach(function(o){o.setAttribute('aria-pressed',o.getAttribute('data-f')===f?'true':'false')});
      if(f!=='*')alle();
      rows.forEach(function(r){var z=f==='*'||r.getAttribute('data-sender')===f;r.hidden=!z;if(z)n++});
      st.textContent=n+(n===1?' Produktion':' Produktionen');
    };
    fb.forEach(function(b){b.addEventListener('click',function(){filtern(b.getAttribute('data-f'))})});
    $$('[data-sender-link]').forEach(function(a){a.addEventListener('click',function(){filtern(a.getAttribute('data-sender-link'))},true)});
    if(peek&&matchMedia('(hover:hover)').matches&&!R){
      var pi=$('img',peek),x=0,y=0,tx=0,ty=0,on=false,pr=0;
      var lauf=function(){x+=(tx-x)*.15;y+=(ty-y)*.15;peek.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';pr=on||Math.abs(tx-x)>.5?requestAnimationFrame(lauf):0};
      rows.forEach(function(r){
        r.addEventListener('mouseenter',function(){pi.src=r.getAttribute('data-img');on=true;peek.classList.add('on');if(!pr)pr=requestAnimationFrame(lauf)});
      });
      list.addEventListener('mouseleave',function(){on=false;peek.classList.remove('on')});
      list.addEventListener('mousemove',function(e){
        var w=peek.offsetWidth,hh=peek.offsetHeight;
        tx=Math.min(e.clientX+32,innerWidth-w-16);ty=Math.min(Math.max(e.clientY-hh/2,16),innerHeight-hh-16);
        if(!pr){x=tx;y=ty}
      },{passive:true});
    }
  }

  // Kleine Bilder der Liste und der Galerie laden, sobald sie in die Nähe kommen (auch verdeckte: Vorschau ohne Wartezeit)
  [list,$('.gal'),$('.leist')].forEach(function(e){
    if(!e)return;var l=function(){$$('img',e).forEach(function(i){i.loading='eager'})};
    if(!('IntersectionObserver' in window))return l();
    new IntersectionObserver(function(en,o){if(en.some(function(x){return x.isIntersecting})){o.disconnect();l()}},{rootMargin:'1200px 0px'}).observe(e);
  });

  // ---------- Set-Bilder: wischen und Großansicht ----------
  var gal=$('.gal');
  if(gal){
    var figs=$$('figure',gal),bt=$$('[data-bts]'),lb=$('.lb'),li=$('img',lb),lc=$('.lb-c',lb),c=0,zur=null;
    var nav=$('.set-nav'),stand=function(){var mx=gal.scrollWidth-gal.clientWidth;nav.hidden=mx<8;nav.style.display=mx<8?'none':'';bt[0].disabled=gal.scrollLeft<8;bt[1].disabled=gal.scrollLeft>mx-8};
    gal.addEventListener('scroll',stand,{passive:true});addEventListener('resize',stand);addEventListener('load',stand);stand();
    bt.forEach(function(b){b.addEventListener('click',function(){gal.scrollBy({left:+b.getAttribute('data-bts')*gal.clientWidth*.7,behavior:R?'auto':'smooth'})})});
    var zeig=function(i){c=(i+figs.length)%figs.length;var b=$('.gal-b',figs[c]);li.src=b.getAttribute('data-full');li.alt=$('img',b).alt;lc.textContent=(c+1)+' von '+figs.length};
    var schliess=function(){lb.hidden=true;h.classList.remove('lb-on');if(zur)zur.focus({preventScroll:true})};
    figs.forEach(function(f,i){$('.gal-b',f).addEventListener('click',function(){zur=d.activeElement;zeig(i);lb.hidden=false;h.classList.add('lb-on');$('.lb-x',lb).focus({preventScroll:true})})});
    $('.lb-x',lb).addEventListener('click',schliess);
    $('.lb-p',lb).addEventListener('click',function(){zeig(c-1)});$('.lb-n',lb).addEventListener('click',function(){zeig(c+1)});
    d.addEventListener('keydown',function(e){
      if(lb.hidden)return;
      if(e.key==='Escape')schliess();else if(e.key==='ArrowLeft')zeig(c-1);else if(e.key==='ArrowRight')zeig(c+1);
      else if(e.key==='Tab'){var f=$$('button',lb),i=f.indexOf(d.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
    });
    var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
    lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>45)zeig(c+(dx<0?1:-1))},{passive:true});
  }

  // YouTube verlangt die Angabe der einbettenden Website. Die Seite sendet sonst keinen Referrer (Fehler 153),
  // deshalb bekommt nur dieses eine Fenster nach dem Klick die Domain mit.
  d.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-yt]');if(!b)return; e.stopPropagation();
    var f=d.createElement('iframe'),host=b.closest('[data-player]');
    f.className='yt-frame';f.referrerPolicy='strict-origin-when-cross-origin';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
    f.title=b.getAttribute('data-title')||'Video';
    f.src='https://www.youtube-nocookie.com/embed/'+b.getAttribute('data-yt')+'?autoplay=1&rel=0';
    host.appendChild(f);host.classList.add('playing');f.focus();
  },true);

  // ---------- Seitenübergang: Das angeklickte Bild wird zur Leinwand der Projektseite ----------
  var NAME='leinwand',poster=$('.poster'),benannt=null;
  var weg=function(){if(benannt){benannt.style.viewTransitionName='';benannt=null}if(poster)poster.style.viewTransitionName=''};
  var nenne=function(im){weg();if(poster&&im!==poster)poster.style.viewTransitionName='none';benannt=im;im.style.viewTransitionName=NAME};
  var sichtbar=function(im){if(!im)return false;var r=im.getBoundingClientRect();return r.width>20&&r.bottom>0&&r.top<innerHeight};
  var bildZu=function(a){
    var im=$('.bild img,.w-bild img,.c-th img',a); if(sichtbar(im))return im;
    if(a.closest('.row')&&peek&&peek.classList.contains('on'))return $('img',peek);
    return null;
  };
  $$('a[data-leinwand]').forEach(function(a){a.addEventListener('click',function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return; var im=bildZu(a); if(im)nenne(im);
  })});
  // Zurück zur Startseite: Das Titelbild schrumpft wieder an seinen Platz
  window.GFzurueck=function(e){
    weg(); if(!e.viewTransition||!buehne)return;
    var von='';try{von=navigation.activation.from.url.split('/').pop().split(/[?#]/)[0]}catch(x){}
    if(!von)return; var kand=$$('a[data-leinwand][href="'+von+'"]').map(function(a){if(a.closest('.film')&&a.closest('.film').style.visibility==='hidden')return null;return bildZu(a)}).filter(Boolean)[0];
    if(kand){nenne(kand);e.viewTransition.finished.then(weg,weg)}
  };
  addEventListener('pageshow',function(e){if(e.persisted&&!('onpagereveal' in window))weg();if(e.persisted){messen();cur=scrollY;los()}});
})();

/* ===== Einwilligung und Besuchsmessung =====
   Ohne „Einverstanden“ wird nichts gespeichert und nichts gesendet. Empfänger ist nur der eigene Server (einblick/t.php). */
(function(){
  var d=document,w=window,K='gf-wahl',box=d.querySelector('.wahl'),SERVER=/(^|\.)geschichtenfabriktv\.de$/.test(location.hostname);
  if(!box)return;
  var lies=function(s,k){try{return s.getItem(k)}catch(e){return null}},setz=function(s,k,v){try{v===null?s.removeItem(k):s.setItem(k,v)}catch(e){}};
  var zeig=function(fokus){box.hidden=false;requestAnimationFrame(function(){box.classList.add('da')});if(fokus)box.querySelector('button').focus()};
  var zu=function(){box.classList.remove('da');setTimeout(function(){box.hidden=true},350)};
  var wahl=lies(localStorage,K),laeuft=false,halt=false;
  if(wahl){wahl=wahl.split('|');if(Date.now()-wahl[1]>31536e6/2)wahl=null;else wahl=wahl[0]} // nach sechs Monaten erneut fragen
  if(!wahl)setTimeout(function(){zeig()},/[?&]still/.test(location.search)?0:2600);else if(wahl==='ja')messen();
  box.addEventListener('click',function(e){
    var b=e.target.closest('[data-wahl]');if(!b)return;var v=b.getAttribute('data-wahl');
    setz(localStorage,K,v+'|'+Date.now());zu();
    if(v==='ja'){halt=false;messen()}else{halt=true;setz(localStorage,'gf-besucher',null);setz(sessionStorage,'gf-besuch',null)}
  });
  d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-wahl-auf]')){e.preventDefault();zeig(true)}});

  function messen(){
    if(laeuft)return;laeuft=true;
    var neu=function(){var a=new Uint8Array(12);crypto.getRandomValues(a);return [].map.call(a,function(x){return ('0'+x.toString(16)).slice(-2)}).join('')};
    var v=lies(localStorage,'gf-besucher');if(!v){v=neu();setz(localStorage,'gf-besucher',v)}
    var s=(lies(sessionStorage,'gf-besuch')||'').split('|');if(!s[0]||Date.now()-s[1]>18e5)s=[neu()];
    var merk=function(){setz(sessionStorage,'gf-besuch',s[0]+'|'+Date.now())};merk();
    var aktiv=0,seit=d.hidden?0:performance.now(),tief=0,ab={},akt=[],seite=neu();
    var zeit=function(){return Math.round((aktiv+(seit?performance.now()-seit:0))/1000)};
    var senden=function(art){
      if(halt)return;merk();
      var p={art:art,v:v,s:s[0],seite:seite,pfad:location.pathname,titel:d.title.split(' – ')[0],zeit:zeit(),tiefe:tief,abschnitte:ab,aktionen:akt};
      if(art==='auf'){p.von=d.referrer;p.breite=screen.width;p.hoehe=screen.height;p.sprache=navigator.language;p.zone=Intl.DateTimeFormat().resolvedOptions().timeZone;p.kampagne=(location.search.match(/[?&]utm_source=([^&]+)/)||[])[1]||''}
      w.GFmessung=p; if(!SERVER)return; var t=JSON.stringify(p);
      if(!(navigator.sendBeacon&&navigator.sendBeacon('/einblick/t.php',t)))fetch('/einblick/t.php',{method:'POST',body:t,keepalive:true}).catch(function(){});
    };
    senden('auf');
    // Welche Bereiche waren wie lange zu sehen?
    var teile=[].slice.call(d.querySelectorAll('.film-a,[id="leistungen"],[id="produktionen"],.haus,.finale')).map(function(e){return [e,e.id||(e.matches('.haus')?'haus':e.matches('.finale')?'kontakt':'Leinwand: '+(e.querySelector('h2')||{}).textContent)]});
    setInterval(function(){
      if(!seit)return;var h=d.documentElement;tief=Math.max(tief,Math.round(100*(scrollY+innerHeight)/h.scrollHeight));
      teile.forEach(function(t){var f=t[0].closest('.film');if(f&&f.style.visibility==='hidden')return;var r=t[0].getBoundingClientRect();if(r.top<innerHeight*.5&&r.bottom>innerHeight*.5)ab[t[1]]=(ab[t[1]]||0)+1});
    },1000);
    setInterval(function(){if(seit)senden('lebt')},15000);
    d.addEventListener('visibilitychange',function(){if(d.hidden){if(seit)aktiv+=performance.now()-seit;seit=0;senden('lebt')}else seit=performance.now()});
    w.addEventListener('pagehide',function(){senden('lebt')});
    d.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a,button');if(!a)return;var t='';
      if(/^tel:/.test(a.getAttribute('href')||''))t='Anruf gestartet';else if(a.matches('.js-mail'))t='E-Mail geöffnet';
      else if(a.matches('[data-yt]'))t='Video abgespielt';else if(a.matches('.play'))t='Mediathek geöffnet';
      else if(a.matches('[data-f]'))t='Filter: '+a.getAttribute('data-t');else if(a.matches('.more-btn'))t='Alle Produktionen gezeigt';
      if(t){akt.push([zeit(),t]);senden('lebt')}
    },true);
  }
})();
