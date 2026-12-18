const introScreen = document.querySelector('#welcome');
const refreshed = performance.getEntriesByType('navigation')[0]?.type === 'reload';
if (introScreen?.showModal && (!location.hash || refreshed)) {
  introScreen.showModal();
  introScreen.oncancel = e => e.preventDefault();
  setupIntro(introScreen);
}

function setupIntro(screen) {
  const canvas = screen.querySelector('canvas'), ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w,h,points,frame,last=0,mouse;
  const random = Math.random;
  function resize() {
    w=screen.clientWidth; h=screen.clientHeight;
    const scale=Math.min(devicePixelRatio,2);
    canvas.width=w*scale; canvas.height=h*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    points=Array.from({length:Math.min(174,Math.ceil(w*h/9600))},()=>({
      x:random()*w,y:random()*h,dx:0,dy:0,phase:random()*6.28,light:0
    }));
  }
  function move(e) {
    mouse={x:e.clientX,y:e.clientY,time:performance.now()};
    if(reduced) draw(mouse.time);
  }
  function draw(now) {
    const dt=Math.min(3,(now-last)/16.67 || 1);
    last=now;
    ctx.clearRect(0,0,w,h);
    const t=reduced?0:now*.00032;
    const radius=Math.min(210,w*.41);
    for(const p of points) {
      const x=p.x+Math.sin(t+p.phase)*19,y=p.y+Math.cos(t*1.26+p.phase)*18;
      const distance=mouse?Math.hypot(mouse.x-x,mouse.y-y):Infinity;
      const influence=mouse && now-mouse.time<100 ? Math.max(0,1-distance/radius):0;
      p.light=Math.max(influence**.55,p.light*Math.exp(-dt/36));
      const pull=reduced?0:influence*.77;
      const ease=1-Math.exp(-dt*.12);
      p.dx+=(((mouse?.x??x)-x)*pull-p.dx)*ease;
      p.dy+=(((mouse?.y??y)-y)*pull-p.dy)*ease;
      p.u=x+p.dx;p.v=y+p.dy;
    }
    ctx.lineWidth=.8;ctx.strokeStyle='#c4afea';ctx.fillStyle='#e2d6ff';
    for(const p of points) {
      const near=[];
      for(const q of points) {
        const d=(p.u-q.u)**2+(p.v-q.v)**2;
        if(q!==p && d<16900) near.push({q,d});
      }
      near.sort((a,b)=>a.d-b.d);
      for(const {q,d} of near.slice(0,3)) {
        if(q.u<p.u) continue;
        ctx.globalAlpha=(.035+.65*Math.sqrt(p.light*q.light))*(1-d/16900);
        ctx.beginPath();ctx.moveTo(p.u,p.v);ctx.lineTo(q.u,q.v);ctx.stroke();
      }
      ctx.globalAlpha=.07+.85*p.light;
      ctx.beginPath();ctx.arc(p.u,p.v,1.092+2.964*p.light,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    if(!reduced) frame=requestAnimationFrame(draw);
  }
  function finish() {
    screen.close();

  }
  function enter() {
    if(screen.classList.contains('leaving')) return;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize',resize);
    screen.removeEventListener('pointermove',move);
    if(reduced) return finish();
    const logo=screen.querySelector('img'), box=logo.getBoundingClientRect();
    const pieces=[];
    const size=Math.max(5,Math.ceil(Math.sqrt(w*h/30000)));
    const delay=(x,y)=>.44*Math.hypot((x-w*.5)/w,(y-h*.46)/h)+.12*random()+.04*Math.sin(x/54+y/37);
    for(let y=0;y<h;y+=size) for(let x=0;x<w;x+=size)
      pieces.push({x,y,start:delay(x,y),speed:random()});
    const fragments=[];
    const step=Math.max(3,Math.ceil(box.width/125));
    for(let y=0;y<box.height;y+=step) for(let x=0;x<box.width;x+=step)
      fragments.push({x,y,start:random()*.19+x/box.width*.09,dx:(random()-.42)*w*.42,dy:(random()-.64)*h*.44});
    const start=performance.now();
    screen.classList.add('leaving');
    function dissolve(now) {
      const t=(now-start)/1100;
      if(t>=1) return finish();
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle='#000';
      for(const a of pieces) {
        const f=Math.max(0,(t-a.start)/(.22+a.speed*.25));
        if(f>=1) continue;
        ctx.globalAlpha=1-f;
        ctx.fillRect(a.x+f*f*16,a.y-f*f*32,size+1,size+1);
      }
      if(logo.naturalWidth) {
        const ratio=logo.naturalWidth/box.width;
        for(const a of fragments) {
          const f=Math.max(0,(t-a.start)/.68);
          if(f>=1) continue;
          ctx.globalAlpha=1-f;
          ctx.drawImage(logo,a.x*ratio,a.y*ratio,step*ratio,step*ratio,
            box.left+a.x+a.dx*f*f,box.top+a.y+a.dy*f*f,step*(1-f*.7),step*(1-f*.7));
        }
      }
      requestAnimationFrame(dissolve);
    }
    dissolve(start);
  }
  screen.querySelector('button').onclick=enter;
  window.addEventListener('resize',resize);
  screen.addEventListener('pointermove',move);
  resize();draw(performance.now());
}
