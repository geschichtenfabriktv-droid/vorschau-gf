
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

// ===== Entwurf B „Haus“ =====
(function(){
  var d=document,H=d.documentElement,R=GF.reduce,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  var hd=$('.hd'),live=H.classList.contains('live'),wide=function(){return H.clientWidth>=1000};
  var clamp=function(v,a,b){return v<a?a:v>b?b:v},lerp=function(a,b,t){return a+(b-a)*t};

  // ---------- Menü ----------
  var menu=$('.menu'),mb=$('.mb'),main=$('main'),mt=0;
  var setMenu=function(on,quick){
    clearTimeout(mt);
    if(on){menu.hidden=false;menu.offsetHeight;H.classList.add('menu-on')}
    else{H.classList.remove('menu-on');mt=setTimeout(function(){menu.hidden=true},quick?0:660)}
    mb.setAttribute('aria-expanded',on?'true':'false');mb.setAttribute('aria-label',on?'Menü schließen':'Menü öffnen');
    H.style.overflow=on?'hidden':'';main.inert=on;
  };
  mb.addEventListener('click',function(){setMenu(mb.getAttribute('aria-expanded')!=='true')});
  $$('.menu nav a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&mb.getAttribute('aria-expanded')==='true'){setMenu(false);mb.focus()}});
  matchMedia('(min-width:1000px)').addEventListener('change',function(m){if(m.matches)setMenu(false,true)});

  // ---------- Kopfzeile nimmt die Fläche an, die gerade unter ihr liegt ----------
  var secs=$$('[data-th]').filter(function(e){return e!==hd}),secR=[],th='';
  var setTh=function(t){if(t!==th){th=t;hd.setAttribute('data-th',t)}};
  var sectionTh=function(s){var y=s+hd.offsetHeight*.5,t='w';for(var i=0;i<secR.length;i++)if(secR[i].t<=y&&secR[i].b>y)t=secR[i].th;return t};
  var measureSecs=function(s){secR=secs.map(function(e){var r=e.getBoundingClientRect();return{t:r.top+s,b:r.bottom+s,th:e.getAttribute('data-th')}})};

  // ---------- Seitenübergang: das angeklickte Bild heißt „fenster“ und wächst zum Titelbild ----------
  var named=null;
  var name=function(el){$$('.tb-i img').forEach(function(i){i.style.viewTransitionName='none'});if(named)named.style.viewTransitionName='';named=el;if(el)el.style.viewTransitionName='fenster'};
  addEventListener('pageshow',function(e){if(e.persisted){if(named)named.style.viewTransitionName='';named=null;var g=$('.ghost');if(g)g.remove();$$('.tb-i img').forEach(function(i){i.style.viewTransitionName=''});H.style.overflow='';}});
  var plain=function(e){return !(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)};

  if(!live){
    var t0=0,onS=function(){if(!t0)t0=requestAnimationFrame(function(){t0=0;setTh(sectionTh(scrollY+hd.offsetHeight*.5+2))})};
    var m0=function(){measureSecs(scrollY);onS()};
    addEventListener('scroll',onS,{passive:true});addEventListener('resize',m0);addEventListener('load',m0);m0();
    if(window.ResizeObserver)new ResizeObserver(m0).observe(d.body);
  }

  // ---------- Das Fenster ----------
  var peek={h:0,on:false,x:0,y:0,tx:0,ty:0,img:null,prev:null,t:1,dir:1};
  var kick=function(){};
  if(live){
    var win=$('.win'),wb=$('.win-b'),keys=[],W=0,VH=0,u=0,raf=0,last=0,maxS=0,lastRect=null,drawn={};
    var scn=$$('.scn').map(function(e){return{el:e,mi:$$('.mi',e),v:null}});
    var tf=function(el,v){if(el._t!==v){el._t=v;el.style.transform=v}};
    var cls=function(el,c,on){var k='_c'+c;if(el[k]!==on){el[k]=on;el.classList.toggle(c,on)}};
    // Für jedes Motiv eine Ebene im Fenster; gleiches Motiv nacheinander teilt sich die Ebene
    var slots=$$('.slot'),lastSrc='',lastLay=null;
    slots.forEach(function(s){
      var im=$('img',s),src=im.getAttribute('src');
      if(src!==lastSrc){
        lastLay=d.createElement('div');lastLay.className='lay';var c=im.cloneNode();c.alt='';c.removeAttribute('style');lastLay.appendChild(c);wb.appendChild(lastLay);
        lastLay._i=c;lastLay._w=+im.getAttribute('width');lastLay._h=+im.getAttribute('height');lastSrc=src;
      }
      s._lay=lastLay;s._im=im;
    });
    var pk=[0,1].map(function(){var l=d.createElement('div');l.className='lay';l._i=new Image();l._i.alt='';l._i.src=$('.row').getAttribute('data-img');l._w=16;l._h=9;l.appendChild(l._i);wb.appendChild(l);return l});

    var measure=function(){
      var s=scrollY,nw=H.clientWidth;
      W=nw;VH=innerHeight;maxS=H.scrollHeight-VH;
      var WH=Math.max(VH,screen.height||0);
      win.style.setProperty('--W',W+'px');win.style.setProperty('--H',WH+'px');win._w=W;win._h=WH;
      var big=wide();
      keys=[];
      slots.forEach(function(el){
        var r=el.getBoundingClientRect();if(r.width<2||r.height<2)return;
        var f=getComputedStyle(el._im).objectPosition.split(' ').map(parseFloat);
        var k={el:el,x:r.left,w:r.width,h:r.height,fx:f[0]/100,fy:f[1]/100,lay:el._lay,dir:el.getAttribute('data-dir')},pin=el.closest('[data-pin]');
        if(pin){
          var p=pin.getBoundingClientRect(),c=pin.parentElement,cr=c.getBoundingClientRect(),cs=getComputedStyle(pin),top=parseFloat(cs.top)||0,mt=parseFloat(cs.marginTop)||0,pb=parseFloat(getComputedStyle(c).paddingBottom)||0,pt=parseFloat(getComputedStyle(c).paddingTop)||0;
          k.y0=r.top-p.top;k.top=top;k.T=cr.top+s+pt+mt;k.E=cr.bottom+s-pb-p.height;k.pin=pin;
          if(k.E<k.T)k.E=k.T;
          k.a=k.T-top;k.b=k.E-top;
        }else{k.y0=0;k.top=-1e9;k.T=k.E=r.top+s;var m=Math.max(0,r.top+s-(VH-r.height)/2);k.a=k.b=Math.min(m,maxS)}
        keys.push(k);
      });
      // Ruhezonen je Haltepunkt
      keys.forEach(function(k){
        k.s0=k.a;k.s1=k.b;if(!k.pin)return;
        var g=keys.filter(function(o){return o.pin===k.pin}),i=g.indexOf(k),n=g.length,mode=k.pin.getAttribute('data-pin');
        if(mode==='steps'&&n>1){var st=(k.b-k.a)/(n-1+.42),hold=.42*st;k.s0=k.a+i*st;k.s1=k.s0+hold}
        if(mode==='marks'&&n>1){
          var ms=$$('[data-mark]',k.pin.parentElement).map(function(e){return e.getBoundingClientRect().top+s});
          var from=big?.62:.86,to=big?.2:.5;
          if(i)k.s0=ms[i]-VH*to;if(i<n-1)k.s1=ms[i+1]-VH*from;
        }
      });
      // Früher andocken: das Fenster ist an seinem Platz, bevor der Text danebensteht
      if(big)keys.forEach(function(k){var e={haus:.34,v1:.3,list:.66}[k.el.getAttribute('data-slot')];if(e)k.s0-=e*VH});
      // Auftakt: startet sofort beim Scrollen
      if(keys[0]&&!keys[0].pin){keys[0].s0=0;keys[0].s1=0}
      keys.forEach(function(k,i){k.s0=Math.min(k.s0,maxS);k.s1=Math.min(k.s1,maxS);if(i&&k.s0<keys[i-1].s1+40)k.s0=keys[i-1].s1+40;if(k.s1<k.s0)k.s1=k.s0;k.i=i});
      // Auf dem Handy pausiert das Fenster während der Liste und kommt zum Kontakt wieder
      keys.forEach(function(k,i){var n=keys[i+1];k.gap=!!n&&(n.s0-k.s1>2.1*VH||n.el.getAttribute('data-slot')==='k0')});
      slots.forEach(function(el){el._k=keys.filter(function(k){return k.el===el})[0]||null;if(!el._k)cls(el,'off',false)});
      measureSecs(s);kick(true);
    };
    var at=function(k,s){return{x:k.x,y:Math.min(Math.max(k.top,k.T-s),k.E-s)+k.y0,w:k.w,h:k.h}};
    // weich anfahren, weich ankommen
    var ease=function(t){return t*t*t*(t*(t*6-15)+10)};
    var target=function(s){
      for(var i=0;i<keys.length;i++){var k=keys[i],n=keys[i+1];if(s<=k.s1||!n)return k.i;if(s<n.s0){if(k.gap)return s<(k.s1+n.s0)/2?k.i:n.i;return k.i+ease((s-k.s1)/(n.s0-k.s1))}}
      return 0;
    };
    // Bildebene setzen: gleicher Ausschnitt wie object-fit:cover
    var paint=function(l,w,h,fx,fy,ox,oy,px,py,z){
      cls(l,'on',true);l.style.zIndex=z;
      var sc=Math.max(w/l._w,h/l._h),bw=l._bw;if(bw!==W){l._bw=W;l._i.style.width=W+'px';l._i.style.height=W*l._h/l._w+'px';bw=W}
      var iw=l._w*sc,ih=l._h*sc;
      tf(l,'translate3d('+ox+'px,'+oy+'px,0)');
      tf(l._i,'translate3d('+((w-iw)*fx-ox+px)+'px,'+((h-ih)*fy-oy+py)+'px,0) scale('+iw/bw+')');
    };
    // Schiebeblende: neues Motiv schiebt sich über das alte, beide wandern leicht gegenläufig mit
    var wipe=function(a,b,fa,fb,w,h,t,dir){
      var e=ease(clamp((t-.12)/.76,0,1)),q=1-e,v={l:[1,0],r:[-1,0],u:[0,1],d:[0,-1]}[dir]||[1,0],dx=v[0],dy=v[1];
      if(e<1)paint(a,w,h,fa[0],fa[1],0,0,-dx*w*.22*e,-dy*h*.22*e,1);
      if(e>0){
        // Ebene ist so groß wie der Bildschirm: bei r/d liegt die Schnittkante am hinteren Rand
        var ox=dx>0?q*w:dx<0?e*w-win._w:0,oy=dy>0?q*h:dy<0?e*h-win._h:0;
        paint(b,w,h,fb[0],fb[1],ox,oy,dx*w*.22*q,dy*h*.22*q,2);
      }
    };
    var frame=function(now){
      raf=0;var dt=Math.min(.05,(now-last)/1000||.016);last=now;
      var s=scrollY,t=target(s),diff=t-u;
      if(!keys.length)return;
      var i=Math.floor(u+1e-6),jump=Math.abs(diff)>1.7;
      if(jump)u=t;else{u+=diff*(1-Math.exp(-dt*10));if(Math.abs(t-u)<.0006)u=t}
      // In einer Lücke (Fenster außerhalb des Bildes) nicht durchlaufen
      i=clamp(Math.floor(u+1e-6),0,keys.length-1);if(keys[i].gap&&u>i)u=t;i=clamp(Math.floor(u+1e-6),0,keys.length-1);
      var f=u-i,k=keys[i],n=keys[i+1],moving=f>1e-6&&n,rect=null,busy=u!==t;
      // Vorschau am Mauszeiger
      var ph=peek.on?1:0;peek.h+=(ph-peek.h)*(1-Math.exp(-dt*11));if(Math.abs(ph-peek.h)<.002)peek.h=ph;
      var pv=peek.h>0&&!moving&&k.el.getAttribute('data-slot')==='list';
      if(peek.h!==ph)busy=true;
      $$used=[];
      if(moving){
        var a=at(k,s),b=at(n,s);rect={x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),w:lerp(a.w,b.w,f),h:lerp(a.h,b.h,f)};
      }else if(pv){
        var c=at(k,s);peek.x+=(peek.tx-peek.x)*(1-Math.exp(-dt*13));peek.y+=(peek.ty-peek.y)*(1-Math.exp(-dt*13));
        if(Math.abs(peek.tx-peek.x)+Math.abs(peek.ty-peek.y)>.3)busy=true;
        var ww=Math.min(460,W*.29),hh=ww*.6,g=peek.h*peek.h*(3-2*peek.h);
        rect={x:lerp(c.x,peek.x,g),y:lerp(c.y,peek.y,g),w:lerp(c.w,ww,g),h:lerp(c.h,hh,g)};
      }
      cls(win,'on',!!rect);cls(win,'peek',!!pv);
      for(var q=0;q<keys.length;q++){var o=keys[q];cls(o.el,'off',(moving||o.i!==i||pv)&&!(o.gap&&o.i===i&&!pv)&&!(q&&keys[q-1].gap&&i<q)&&!(o.gap&&i>q))}
      if(rect){
        tf(win,'translate3d('+(rect.x+rect.w-win._w)+'px,'+(rect.y+rect.h-win._h)+'px,0)');
        tf(wb,'translate3d('+(win._w-rect.w)+'px,'+(win._h-rect.h)+'px,0)');
        var lays=wb.children,use=[];
        if(moving){
          if(k.lay===n.lay){paint(k.lay,rect.w,rect.h,lerp(k.fx,n.fx,f),lerp(k.fy,n.fy,f),0,0,0,0,1);use=[k.lay]}
          else{wipe(k.lay,n.lay,[k.fx,k.fy],[n.fx,n.fy],rect.w,rect.h,f,n.dir);use=[k.lay,n.lay]}
        }else{
          if(peek.t<1){peek.t=Math.min(1,peek.t+dt*2.6);busy=true}
          if(peek.prev&&peek.t<1){wipe(peek.prev,peek.img,[.5,.5],[.5,.5],rect.w,rect.h,peek.t,peek.dir>0?'u':'d');use=[peek.prev,peek.img]}
          else{paint(peek.img,rect.w,rect.h,.5,.5,0,0,0,0,1);use=[peek.img]}
        }
        for(q=0;q<lays.length;q++)if(use.indexOf(lays[q])<0)cls(lays[q],'on',false);
      }
      lastRect=rect;
      // Titel der herausgehobenen Produktionen fahren mit derselben Bewegung hinter eine Kante
      var first=-1;for(q=0;q<keys.length;q++)if(keys[q].el.getAttribute('data-slot')==='s1')first=q;
      scn.forEach(function(x,j){
        var dd=u-(first+j),y=dd<0?clamp((-dd-.06)/.36,0,1):-clamp((dd-.02)/(j===scn.length-1?.2:.34),0,1);
        y=y*Math.abs(y)*1.16;if(x.v===y)return;x.v=y;
        cls(x.el,'vis',Math.abs(y)<1.15);x.mi.forEach(function(m,z){m.style.transform='translate3d(0,'+(y*100).toFixed(2)+'%,0)'});
      });
      // Kopfzeile: randloses Fenster unter der Zeile schlägt den Abschnitt
      var tt=sectionTh(s);
      if(tt==='w'||tt==='i'){
        var rr=rect&&moving?rect:null;if(!rr&&!moving){var z=at(k,s);if(z.w>W*.98||tt==='i')rr=z}
        var full=rr&&rr.y<14&&rr.y+rr.h>40&&rr.x<W*.02&&rr.x+rr.w>W*.98;
        if(full&&(tt==='i'||/^(s1|wide)$/.test(k.el.getAttribute('data-slot'))||moving&&/^(s1|wide)$/.test(n.el.getAttribute('data-slot'))))tt='i';else if(tt==='i')tt='w';
      }
      setTh(tt);
      if(busy)kick();
    };
    var $$used;
    kick=function(){if(!raf)raf=requestAnimationFrame(frame)};
    addEventListener('scroll',kick,{passive:true});
    var lw=0,lh=0,rs=function(){if(H.clientWidth!==lw||wide()&&innerHeight!==lh){lw=H.clientWidth;lh=innerHeight;measure()}else kick()};
    addEventListener('resize',rs);addEventListener('load',measure);
    if(d.fonts&&d.fonts.ready)d.fonts.ready.then(measure);
    var mr=0;if(window.ResizeObserver)new ResizeObserver(function(){if(!mr)mr=requestAnimationFrame(function(){mr=0;measure()})}).observe(d.body);
    addEventListener('pageshow',function(){measure()});
    measure();u=target(scrollY);
    // Tastatur: Link in einer noch nicht sichtbaren Szene holt sie heran
    var toKey=function(id){var k=keys.filter(function(o){return o.el.getAttribute('data-slot')===id})[0];return k};
    scn.forEach(function(x,j){x.el.classList.add('js-s')});
    var show=$('.show');
    if(show){
      d.addEventListener('keydown',function(e){if(e.key!=='Tab')return;scn.forEach(function(x){x.el.style.visibility='visible'});setTimeout(function(){scn.forEach(function(x){x.el.style.visibility=''})},60)});
      scn.forEach(function(x,j){x.el.addEventListener('focusin',function(){if(!$('a',x.el).matches(':focus-visible'))return;var k=toKey('s'+(j+1));if(k)scrollTo({top:(k.s0+k.s1)/2,behavior:'auto'})})});
    }
    // Bilder der nächsten Haltepunkte früh laden, damit die Blende nie ins Leere läuft
    addEventListener('load',function(){setTimeout(function(){$$('.slot img,.lay img').forEach(function(i){i.loading='eager'})},300)});
  }

  $$('a[data-go]').forEach(function(a){a.addEventListener('click',function(e){
    if(!plain(e))return;var id=a.getAttribute('data-go'),im=id?$('[data-slot='+id+'] img'):$('img',a);name(im);
  })});

  // Kleine Bilder der Liste und der Galerie laden, sobald der Abschnitt naht (dann ist die Vorschau sofort da)
  ['.work','.bts'].forEach(function(q){var e=$(q);if(!e)return;var go=function(){$$('img',e).forEach(function(i){i.loading='eager'})};
    if(!window.IntersectionObserver)return go();
    var io=new IntersectionObserver(function(x){if(x.some(function(y){return y.isIntersecting})){io.disconnect();go()}},{rootMargin:'100% 0px'});io.observe(e)});

  // ---------- Produktionen: Filter, „Alle zeigen“, Vorschau am Mauszeiger ----------
  var list=$('.list');
  if(list){
    var rows=$$('.row',list),fb=$$('.filter button'),more=$('.more-btn');
    var openAll=function(){list.removeAttribute('data-collapsed');more.hidden=true};
    more.addEventListener('click',function(){openAll();var a=rows[12]&&$('a',rows[12]);if(a)a.focus({preventScroll:true})});
    fb.forEach(function(b){b.addEventListener('click',function(){
      var f=b.getAttribute('data-f');
      fb.forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false')});
      if(f!=='*')openAll();
      rows.forEach(function(r){r.hidden=!(f==='*'||r.getAttribute('data-sender')===f)});
      // Das ruhende Fenster zeigt immer ein Motiv aus der aktuellen Auswahl
      var v=rows.filter(function(r){return !r.hidden})[0],sl=$('[data-slot=list]');
      if(v&&sl)[sl._im||$('img',sl),sl._lay&&sl._lay._i].forEach(function(i){if(i){i.removeAttribute('srcset');i.src=v.getAttribute('data-img')}});
    })});
    var hov=live&&matchMedia('(hover:hover)').matches,lsl=$('[data-slot=list]'),pi=0,lastIdx=0;
    if(hov){
      rows.forEach(function(r,ri){
        r.addEventListener('mouseenter',function(){
          if(!wide())return;
          var src=r.getAttribute('data-img'),cur=pk[pi];
          if(!peek.img){cur._i.src=lsl._im.currentSrc||lsl._im.src;peek.img=cur}
          if(peek.img._src!==src){
            var nx=pk[1-pi];nx._i.src=src;nx._src=src;peek.prev=peek.img;peek.img=nx;pi=1-pi;peek.t=0;peek.dir=ri>=lastIdx?1:-1;
            var l=lsl._im;l.removeAttribute('srcset');l.src=src;lsl._lay._i.removeAttribute('srcset');lsl._lay._i.src=src;
          }
          lastIdx=ri;if(!peek.on&&peek.h===0){peek.x=peek.tx;peek.y=peek.ty}peek.on=true;kick();
        });
      });
      list.addEventListener('mousemove',function(e){
        var w=Math.min(460,H.clientWidth*.29),h=w*.6;
        peek.tx=Math.min(e.clientX+32,H.clientWidth-w-14);peek.ty=clamp(e.clientY-h/2,hd.offsetHeight+8,innerHeight-h-14);
        kick();
      },{passive:true});
      list.addEventListener('mouseleave',function(){peek.on=false;kick()});
    }
    rows.forEach(function(r){var a=$('a',r);if(a)a.addEventListener('click',function(e){
      if(!plain(e))return;
      var th=$('.c-th img',r);
      if(th&&th.offsetWidth){name(th);return}
      if(live&&lastRect){ // Fenster am Mauszeiger: sichtbares Rechteck als echtes Bild übergeben
        var g=new Image();g.className='ghost';g.src=r.getAttribute('data-img');g.alt='';
        g.style.cssText='position:fixed;z-index:41;object-fit:cover;max-width:none;left:'+lastRect.x+'px;top:'+lastRect.y+'px;width:'+lastRect.w+'px;height:'+lastRect.h+'px';
        d.body.appendChild(g);name(g);
      }else{var si=$('[data-slot=list] img');if(si&&si.offsetWidth)name(si)}
    })});
  }

  // ---------- Bilder vom Set ----------
  var gal=$('.gal');
  if(gal){
    var gb=$$('.gb',gal),lb=$('.lb'),li=$('img',lb),lc=$('.lb-c',lb),cur=0,back=null;
    $$('[data-g]').forEach(function(b){b.addEventListener('click',function(){gal.scrollBy({left:+b.getAttribute('data-g')*gal.clientWidth*.6,behavior:R?'auto':'smooth'})})});
    var chk=function(){var n=$('.bts-n');if(n)n.style.display=gal.scrollWidth>gal.clientWidth+4?'':'none'};
    addEventListener('load',chk);addEventListener('resize',chk);chk();
    var show=function(i){cur=(i+gb.length)%gb.length;var t=$('img',gb[cur]);li.width=t.getAttribute('width');li.height=t.getAttribute('height');li.src=gb[cur].getAttribute('data-full');li.alt=t.alt;lc.textContent=gb.length>1?(cur+1)+' von '+gb.length:''};
    // Das Bild wächst aus seinem Platz in der Reihe heraus und kehrt dorthin zurück
    var grow=function(rev,cb){
      if(R||!li.animate){if(cb)cb();return}
      var a=gb[cur].getBoundingClientRect(),b=li.getBoundingClientRect();if(!b.width){if(cb)cb();return}
      var f='translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+a.width/b.width+')';
      var an=li.animate([{transform:f},{transform:'none'}],{duration:rev?420:560,easing:'cubic-bezier(.65,0,.15,1)',direction:rev?'reverse':'normal'});
      lb.animate([{backgroundColor:'rgba(0,0,0,0)'},{backgroundColor:'#000'}],{duration:rev?420:560,direction:rev?'reverse':'normal'});
      if(cb)an.onfinish=cb;
    };
    var opn=function(i){back=gb[i];show(i);lb.hidden=false;H.classList.add('lb-on');grow(false);$('.lb-x',lb).focus({preventScroll:true})};
    var cls2=function(){var b=gb[cur].getBoundingClientRect();if(b.left<0||b.right>innerWidth)gb[cur].scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});grow(true,function(){lb.hidden=true;H.classList.remove('lb-on');gb[cur].focus({preventScroll:true})})};
    gb.forEach(function(b,i){b.addEventListener('click',function(){opn(i)})});
    $('.lb-x',lb).addEventListener('click',cls2);
    var pv=$('.lb-p',lb),nx=$('.lb-n',lb);
    if(pv){pv.addEventListener('click',function(){show(cur-1)});nx.addEventListener('click',function(){show(cur+1)})}
    lb.addEventListener('click',function(e){if(e.target===lb)cls2()});
    d.addEventListener('keydown',function(e){
      if(lb.hidden)return;
      if(e.key==='Escape')cls2();else if(e.key==='ArrowLeft')show(cur-1);else if(e.key==='ArrowRight')show(cur+1);
      else if(e.key==='Tab'){var f=$$('button',lb),i=f.indexOf(d.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
    });
    var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
    lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>45&&gb.length>1)show(cur+(dx<0?1:-1))});
  }
})();
