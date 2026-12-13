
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

  var werke=kino?$$('.gewerk').map(function(e){return {e:e,i:$$('.g-bild img',e),l:$$('.g-liste li',e),n:0}}):[];
  var buehne=$('.buehne'),finale=$('.finale'),filme=[],fin=null,off=$$('[data-oeffnen]'),flaechen=$$('[data-ton]').filter(function(e){return !e.closest('.buehne')});
  if(kino&&buehne)filme=$$('.film',buehne).map(function(e){return {e:e,b:$('.bild',e),v:$('video',e),t:$('.titel',e),s:$$('.titel span',e),x:$('.film-t',e),ton:d.body.classList.contains('blau')?'dunkel':e.getAttribute('data-ton'),last:-1}});
  if(kino&&finale)fin={p:$('.partner',finale),i:[].slice.call($('.partner',finale).children),s:$$('.k-titel span',finale),last:-1};

  // ---------- Maße: nur neu, wenn sich die Breite ändert (Adressleiste auf dem Handy ändert nur die Höhe) ----------
  var m={};
  function messen(){
    var cw=h.clientWidth; hoch=innerWidth<=innerHeight; VW=cw;
    VH=filme.length?$('.saal',buehne).offsetHeight:innerHeight;
    var sy=scrollY;
    if(buehne){m.b0=buehne.getBoundingClientRect().top+sy;m.b1=m.b0+buehne.offsetHeight}
    if(finale){m.f0=finale.getBoundingClientRect().top+sy;m.f1=m.f0+finale.offsetHeight}
    filme.forEach(function(f){
      var tr=f.t.style.transform;f.t.style.transform='none';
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

  function zeichne(f,t,naechster){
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

  // ---------- Ablauf ----------
  var intro=1,introAb=0,cur=scrollY,raf=0,lastY=scrollY,ton='';
  // Ablauf der Bühne in Bildhöhen: 0,15 stehen, dann je 1,0 öffnen und 0,32 stehen
  var T=1,HALT=.32,VOR=.15;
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
      if(y>m.b1-VH+4){t=blau?'dunkel':'hell';fl=!blau}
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
    tonSetzen(t,fl);
    var runter=y>lastY+2,hochz=y<lastY-2;
    var ablauf=blau&&buehne&&y>m.b1-VH+4&&y<m.b1; // blaue Fläche rollt weg: Kopfzeile darf gehen
    if(!(fl||ablauf)||hochz||y<80)h.classList.remove('kopf-weg');else if(runter)h.classList.add('kopf-weg');
    if(runter||hochz)lastY=y;
    if(weiter)raf=requestAnimationFrame(bild);
  }
  function los(){if(!raf)raf=requestAnimationFrame(bild)}
  messen();
  if(filme.length&&!h.classList.contains('ni')&&scrollY<10&&!location.hash){intro=0;d.fonts&&d.fonts.ready?Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,700)})]).then(function(){messen();introAb=performance.now()+120;los()}):introAb=performance.now()}
  cur=scrollY; bild(performance.now());
  addEventListener('scroll',los,{passive:true});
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

  // ---------- Gewerke: Zu jeder Leistung öffnet sich ihr Bild ----------
  var blau=d.body.classList.contains('blau');
  // ---------- Das Wort geht auf die volle Breite, sobald sein Bild steht ----------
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
