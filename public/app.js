const menu = document.querySelector('nav');
const toggle = document.querySelector('#toggle');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.textContent = open ? 'Close ×' : 'Menu ☰';
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
const sections = [...document.querySelectorAll('main > section')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const header = document.querySelector('header');
const design = document.getElementById('design');
let previous;
function highlight() {
  const limit = document.documentElement.scrollHeight - innerHeight;
  const bottom = scrollY >= limit - 2;
  header.style.setProperty('--progress', Math.min(1,scrollY/Math.max(1,limit)));
  let current = sections.filter(s => s.getBoundingClientRect().top <= header.offsetHeight + 45).pop() || sections[0];
  // Short final sections can have identical scroll destinations.
  if (bottom) {
    const designFits = design.getBoundingClientRect().top >= header.offsetHeight - 3;
    current = location.hash === '#design' && designFits ? design : sections.at(-1);
  }
  if (current === previous) return;
  previous = current;
  for (const link of menu.children) {
    const active = link.hash === '#' + current.id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
for(const type of ['scroll','resize','hashchange','pageshow','load']) window.addEventListener(type,highlight,{passive:true});
new ResizeObserver(highlight).observe(document.querySelector('main'));
highlight();

const reveal = new IntersectionObserver(entries => {
  let order=0;
  for(const entry of entries) {
    if(!entry.isIntersecting) continue;
    const el=entry.target;
    reveal.unobserve(el);
    if(!motion.matches) el.animate([
      {opacity:.18,translate:'0 16px'},
      {opacity:1,translate:'0 0'}
    ],{duration:480,delay:Math.min(order++,4)*55,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
  }
},{rootMargin:'0px 0px -24px 0px'});
document.querySelectorAll('main article, #skills > ul > li, .portrait, #about p, #collections .tile, #contact div').forEach(el=>reveal.observe(el));
menu.addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(!link || motion.matches) return;
  const heading=document.querySelector(link.hash+' h2');
  if(heading) heading.animate([{color:'#c4aaff'},{color:'#faf9ff'}],{duration:900});
});

// Store the original ribbon in 3D and project it again as the pointer moves.
const ribbon = document.querySelector('#home canvas');
const ctx = ribbon.getContext('2d');
const {sin,cos,PI} = Math;
const strands = [];
for(let i=0;i<560;i++){
  const t=i*2*PI/560, twist=1.5*t+.48;
  const points=[];
  for(let j=0;j<105;j++){
    const v=j/104*2*PI;
    const r=306+135*cos(v)*cos(twist)-65*sin(v)*sin(twist)+36*sin(3*t);
    const z=135*cos(v)*sin(twist)+65*sin(v)*cos(twist)+98*cos(3*t+.6);
    const x=r*cos(t), y=r*sin(t)*.78+z*.62;
    points.push(x*.86+y*.51,y*.86-x*.51,z*.78-r*sin(t)*.62);
  }
  strands.push({points, hue:Math.round(258+14*sin(t))});
}
const palette=Array.from({length:29},(_,h)=>Array.from({length:33},(_,i)=>
  'hsla('+(244+h)+',100%,'+(51+i*21/32)+'%,'+(.24+i*.59/32)+')'));
let yaw=0,pitch=0,goalX=0,goalY=0,frame=0;
function paintRibbon(moving){
  const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch);
  ctx.clearRect(0,0,1100,1100);
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<strands.length;i+=moving?2:1){
    const {points:p,hue}=strands[i];
    let previous=-1;
    for(let j=0;j<p.length;j+=3){
      const x=a*p[j]+b*p[j+2], z=a*p[j+2]-b*p[j];
      const y=c*p[j+1]-d*z;
      const depth=Math.max(0,Math.min(32,Math.round(16+(d*p[j+1]+c*z)/25)));
      if(depth!==previous){ctx.fillStyle=palette[hue-244][depth];previous=depth;}
      const size=(1+depth*2.7/32)*(moving?1.41:1);
      ctx.fillRect(550+x,550+y,size,size);
    }
  }
}
function rotateRibbon(){
  yaw+=(goalX-yaw)*.18;
  pitch+=(goalY-pitch)*.18;
  const moving=Math.abs(goalX-yaw)+Math.abs(goalY-pitch)>.002;
  if(!moving){yaw=goalX;pitch=goalY;}
  paintRibbon(moving);
  frame=moving?requestAnimationFrame(rotateRibbon):0;
}
function aim(x,y){
  goalX=x;goalY=y;
  if(!frame)frame=requestAnimationFrame(rotateRibbon);
}
function pointRibbon(point){
  const box=ribbon.getBoundingClientRect();
  const x=(point.clientX-box.left)/box.width-.5;
  const y=(point.clientY-box.top)/box.height-.5;
  aim(Math.max(-1.4,Math.min(1.4,x*2.8)),Math.max(-1.25,Math.min(1.25,-y*2.5)));
}
let dragging=false;
ribbon.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch' && !motion.matches) pointRibbon(e);
});
ribbon.addEventListener('pointerleave',e=>{
  if(e.pointerType!=='touch' && !dragging) aim(0,0);
});
// Reserve the middle of the artwork for rotation. Keep edges free for page scrolling.
function endDrag(){
  if(dragging) aim(0,0);
  dragging=false;
}
ribbon.addEventListener('touchstart',e=>{
  if(e.touches.length!==1 || motion.matches) return endDrag();
  const box=ribbon.getBoundingClientRect(), finger=e.touches[0];
  const x=(finger.clientX-box.left)/box.width-.5;
  const y=(finger.clientY-box.top)/box.height-.5;
  dragging=Math.hypot(x,y)<.39;
  if(dragging) pointRibbon(finger);
},{passive:true});
ribbon.addEventListener('touchmove',e=>{
  if(!dragging) return;
  if(!e.cancelable || e.touches.length!==1) return endDrag();
  e.preventDefault();
  pointRibbon(e.touches[0]);
},{passive:false});
for(const type of ['touchend','touchcancel']) ribbon.addEventListener(type,endDrag);
paintRibbon(false);
const browse = document.querySelector('#browse');
function setCollections(open) {
  browse.setAttribute('aria-expanded', String(open));
  browse.textContent = open ? 'Hide categories' : 'View all 8 categories';
}
setCollections(new URLSearchParams(location.search).get('collections') === 'open');
browse.onclick = () => setCollections(browse.getAttribute('aria-expanded') !== 'true');

// Trace a slightly irregular path just outside the portrait's rounded corners.
const portrait = document.querySelector('#about .portrait');
const rim = portrait.querySelector('rect');
const sparks = portrait.querySelectorAll('path');
new ResizeObserver(() => {
  const length = rim.getTotalLength();
  if (!length) return;
  const count = Math.ceil(length / 2);
  sparks.forEach((arc, layer) => {
    let path = '';
    for (let i = 0; i < count; i++) {
      const s = i * length / count;
      const p = rim.getPointAtLength(s);
      const q = rim.getPointAtLength(s + 1);
      const offset = (Math.random() - .5) * (layer ? 5 + 10 * Math.random() ** 6 : 2.3);
      path += (i ? 'L' : 'M') + (p.x + offset * (q.y - p.y)).toFixed(1) +
        ' ' + (p.y - offset * (q.x - p.x)).toFixed(1);
    }
    arc.setAttribute('d', path + 'Z');
  });
}).observe(portrait);
