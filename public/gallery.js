let releaseMedia = () => {};
function loadVideo(video, tile) {
  const controller = new AbortController();
  const bar = document.createElement('div');
  bar.className = 'video-tools';
  const status = document.createElement('span');
  status.setAttribute('role','status');
  status.textContent = 'Loading video…';
  let localURL;
  function skip(seconds) {
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = true;
    button.textContent = seconds < 0 ? '−10 s' : '+10 s';
    button.setAttribute('aria-label', seconds < 0 ? 'Back 10 seconds' : 'Forward 10 seconds');
    button.onclick = () => {
      video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + seconds));
    };
    return button;
  }
  const back = skip(-10), ahead = skip(10);
  bar.append(back, status, ahead);
  stage.after(bar);
  video.controls = video.playsInline = video.autoplay = true;
  video.poster = tile.querySelector('img').src;
  const clock = t => Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0');
  function update() {
    if (!Number.isFinite(video.duration)) return;
    back.disabled = ahead.disabled = false;
    status.textContent = clock(video.currentTime) + ' / ' + clock(video.duration);
  }
  video.onloadedmetadata = video.ontimeupdate = update;
  function failed() {
    if (controller.signal.aborted) return;
    const link = document.createElement('a');
    link.href = tile.href;
    link.textContent = 'Open MP4';
    status.replaceChildren(link);
  }
  video.onerror = failed;
  releaseMedia = () => {
    controller.abort();
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (localURL) URL.revokeObjectURL(localURL);
    bar.remove();
  };
  // Pages can return the full file for range requests. A local blob supports seeking.
  if (location.protocol === 'file:') { video.src = tile.href; return; }
  (async () => {
    const response = await fetch(tile.href,{signal:controller.signal});
    if (!response.ok) throw Error('Video unavailable');
    const total = Number(response.headers.get('Content-Length'));
    let blob;
    if (response.body && total) {
      const reader = response.body.getReader(), parts = [];
      let received = 0;
      for (;;) {
        const {done,value} = await reader.read();
        if (done) break;
        parts.push(value);
        received += value.length;
        status.textContent = 'Loading ' + Math.min(100,Math.floor(received*100/total)) + '%';
      }
      blob = new Blob(parts,{type:'video/mp4'});
    } else blob = await response.blob();
    if (controller.signal.aborted) return;
    localURL = URL.createObjectURL(blob);
    video.src = localURL;
  })().catch(failed);
}


const tiles = [...document.querySelectorAll('.tile')];
const viewer = document.querySelector('dialog');
const stage = document.querySelector('#stage');
let current;
function show(i) { releaseMedia(); releaseMedia = () => {};
 current=(i+tiles.length)%tiles.length;
 const tile=tiles[current], video=tile.href.endsWith('.mp4');
 const name=tile.querySelector('div').firstChild.textContent;
 const media=document.createElement(video?'video':'img');
 if(video) loadVideo(media,tile); else media.src=tile.href;  stage.className=tile.classList.contains('paper')?'paper':'';
 stage.replaceChildren(media);
 document.querySelector('#caption').textContent=name+' · '+(current+1)+' / '+tiles.length;
 if(!viewer.open)viewer.showModal();
}
tiles.forEach((a,i)=>a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();show(i)}});
document.querySelector('#prev').onclick=()=>show(current-1);
document.querySelector('#next').onclick=()=>show(current+1);
document.querySelector('#close').onclick=()=>viewer.close();
viewer.onclose=()=>{ if(!viewer.open){ releaseMedia(); releaseMedia=()=>{}; stage.replaceChildren(); } };
viewer.onkeydown=e=>{
 if(e.target.tagName==='VIDEO')return;
 if(e.key==='ArrowLeft')show(current-1);
 if(e.key==='ArrowRight')show(current+1);
};
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
