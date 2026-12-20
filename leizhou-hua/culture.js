"use strict";
window.showCulture = function(host) {
 if(typeof window.closeCulture==="function")window.closeCulture();
 host.replaceChildren(document.getElementById("cultureTemplate").content.cloneNode(true));
 const root=host.querySelector("#cultureView"), detail=document.getElementById("cultureDetail");
 const el=id=>id==="detail"?detail:root.querySelector("#"+id)||detail.querySelector("#"+id);
 const items=window.CULTURE_DATA?.items||[];
 const order=new Map(items.map((r,i)=>[r.id,i]));
 const cats=["全部","雷州话教学","俗语与俚语","日常生活","搞笑短剧","雷歌与雷剧","童谣与故事","语保与方言","文献与民俗","其他乡音"];
 const palette={"雷州话教学":["#dbe8db","#376a55","book"],"俗语与俚语":["#f0e3ce","#906b36","chat"],"日常生活":["#e4e8d7","#5c7451","camera"],"搞笑短剧":["#eadfed","#78608b","camera"],"雷歌与雷剧":["#f0e0d5","#92513f","music"],"童谣与故事":["#e0e9ef","#487489","headphones"],"语保与方言":["#dfe9e8","#3d7775","mic"],"文献与民俗":["#eee6d8","#806543","book"],"其他乡音":["#e5e7e4","#6b7971","headphones"]};
 let category="全部",page=0,sub="",mediaSub="",cuePage=0;const size=24;
 const make=(tag,t,cls)=>{const e=document.createElement(tag);if(t)e.textContent=t;if(cls)e.className=cls;return e;};
 const safe=s=>{try{const u=new URL(s);return u.protocol==="https:"?u:null;}catch{return null;}};
 const link=(r,label)=>{const a=make("a",label);const u=safe(r.url);if(u){a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";}return a;};
 const duration=s=>s?Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"):"";
 function player(r){const u=safe(r.url);if(!u)return null;const b=/^\/video\/(BV[0-9A-Za-z]{10})\/?$/.exec(u.pathname);if(u.hostname==="www.bilibili.com"&&b&&/embed|official_player/.test(r.mode))return {type:"embed",url:"https://player.bilibili.com/player.html?bvid="+b[1]+"&p="+(u.searchParams.get("p")||1)+"&autoplay=1&muted=0&danmaku=0"};const dy=/^\/(?:m\/)?video\/(\d{19})\/?$/.exec(u.pathname);if(["www.douyin.com","jingxuan.douyin.com"].includes(u.hostname)&&dy)return {type:"embed",url:"https://open.douyin.com/player/video?vid="+dy[1]+"&autoplay=0",platform:"douyin"};const v=u.searchParams.get("v");if(u.hostname==="www.youtube.com"&&/^[A-Za-z0-9_-]{11}$/.test(v||"")&&/official_player/.test(r.mode))return {type:"embed",url:"https://www.youtube-nocookie.com/embed/"+v+"?autoplay=1"};if(/\.pdf$/i.test(u.pathname)&&/publisher_pdf|open_access_paper/.test(r.mode)&&/^(pdf\.hanspub\.org|www\.ling\.sinica\.edu\.tw)$/.test(u.hostname))return {type:"pdf",url:u.href};return null;}
 // No automatic iframe requests on initial render or scroll. Original images first.
 const covers=window.CULTURE_COVERS||{};
 const queue=[];
 let active=0,offline=false;
 const missed=new Set(),discovered=new Map();
 function pump(){
   while(active<3&&queue.length){
     const {id,shell,apply}=queue.shift();
     if(!shell.isConnected||offline||missed.has(id))continue;if(discovered.has(id)){apply(discovered.get(id));continue;}
     active++;
     const controller=new AbortController();
     const timer=setTimeout(()=>controller.abort(),3200);
     fetch("https://leizhou-hua.vercel.app/api/cover?id="+encodeURIComponent(id),
       {credentials:"omit",referrerPolicy:"no-referrer",signal:controller.signal})
       .then(async res=>{
         if(!res.ok){missed.add(id);if(res.status===404&&!res.headers.get("cache-control")?.includes("s-maxage=1800"))offline=true;return;}
         const u=safe((await res.json()).url);
         if(u&&imageHost.test(u.hostname)&&shell.isConnected){discovered.set(id,u.href);apply(u.href)}
       }).catch(()=>{missed.add(id);}).finally(()=>{clearTimeout(timer);active--;pump();});
   }
 }
 const coverObserver=window.IntersectionObserver?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){coverObserver.unobserve(e.target);e.target.loadCover?.();}},{rootMargin:"240px"}):null;
 const imageHost=/(^|\.)(hdslb\.com|ytimg\.com|omnycontent\.com|douyinpic\.com|douyincdn\.com|byteimg\.com|itc\.cn|zjwtv\.com|nfapp\.southcn\.com)$/;
 let preview=null,hoverTimer=null;
 function clearPreview(){clearTimeout(hoverTimer);hoverTimer=null;if(preview){clearTimeout(preview.timer);preview.frame.remove();preview.shell.removeAttribute("aria-busy");preview.shell.classList.remove("has-preview");preview=null;}}
 function showPreview(r,shell){clearPreview();if(!shell.isConnected||document.hidden||detail.open)return;const p=player(r);if(p?.type!=="embed")return;const u=new URL(p.url);u.searchParams.set("autoplay","0");if(u.hostname==="player.bilibili.com")u.searchParams.set("muted","1");if(u.hostname==="www.youtube-nocookie.com")u.searchParams.set("mute","1");const frame=make("iframe","","culture-preview-frame");frame.title="原片预览："+r.title;frame.tabIndex=-1;frame.setAttribute("aria-hidden","true");frame.allow="autoplay 'none'; fullscreen 'none'";frame.referrerPolicy="strict-origin-when-cross-origin";frame.src=u.href;frame.style.opacity="0";
 shell.setAttribute("aria-busy","true");
 frame.onload=()=>{if(preview?.frame!==frame)return;clearTimeout(preview.timer);shell.removeAttribute("aria-busy");frame.style.opacity="1";shell.classList.add("has-preview");};
 const timeout=()=>{if(preview?.frame!==frame)return;clearPreview();const button=shell.querySelector(".culture-preview-action");if(button)button.textContent="重试预览";};
 frame.onerror=timeout;preview={frame,shell,timer:setTimeout(timeout,4500)};shell.append(frame);}
 const visibility=()=>{if(document.hidden)clearPreview();};document.addEventListener("visibilitychange",visibility);
 function picture(r,box,shell,position=0){
 const p=palette[category]||palette[r.category]||palette["其他乡音"];box.style.setProperty("--cover-dark",p[1]);box.style.setProperty("--cover-light",p[0]);const original=safe(r.url),source=player(r);
 // Never use players as thumbnails. Keep a readable title visible throughout a slow load.
 const title=make("span",r.title.replace(/#[^# ]+#/g," ").trim().slice(0,32)||r.title,"tileTitle");
 box.append(title);
 const label=make("span",r.platform+" · "+(r.creator||r.category||"乡音"),"culture-cover-label");box.append(label);
 // Do not leave a large blank rectangle if the source has no image or a CDN refuses the request.
 shell.classList.add("no-cover");shell.dataset.coverStatus="missing";
 const possible=[covers[r.id],r.cover,...(Array.isArray(r.coverAlternates)?r.coverAlternates:[]),original?.hostname==="www.youtube.com"&&/^[A-Za-z0-9_-]{11}$/.test(original.searchParams.get("v")||"")?"https://i.ytimg.com/vi/"+original.searchParams.get("v")+"/hqdefault.jpg":null];
 const urls=[...new Set(possible.filter(x=>typeof x==="string"&&x))].filter(x=>{if(/^culture-thumbs\/[A-Za-z0-9_-]+\.(?:webp|jpg|png)$/.test(x))return true;const u=safe(x);return u&&imageHost.test(u.hostname);});
 const videoId=original?.pathname.match(/^\/(?:m\/)?video\/(BV[0-9A-Za-z]{10}|[0-9]{19})\/?$/)?.[1];
 const canDiscover=videoId&&["chanjeunlam.github.io","leizhou-hua.vercel.app"].includes(location.hostname);
 if(urls.length||canDiscover){
   shell.loadCover=()=>{
     let index=0,lookedUp=false;
     function attempt(){
       if(!shell.isConnected)return;
       if(index===urls.length){
         shell.dataset.coverStatus="missing";
         if(canDiscover&&!lookedUp){
           lookedUp=true;
           queue.push({id:videoId,shell,apply:url=>{if(!urls.includes(url)){urls.push(url);attempt();}}});
           pump();
         }
         return;
       }
       const img=make("img"),url=urls[index++];
       img.alt="";img.referrerPolicy="no-referrer";img.decoding="async";
       img.fetchPriority=position<2?"high":"low";
       shell.dataset.coverStatus="loading";
       const timeout=setTimeout(fail,2100);
       function done(){clearTimeout(timeout);img.onload=img.onerror=null;}
       function fail(){done();img.removeAttribute("src");attempt();}
       img.onerror=fail;
       img.onload=()=>{
         if(img.naturalWidth<32)return fail();
         done();if(!shell.isConnected)return;
         box.prepend(img);box.classList.add("has-image");shell.classList.remove("no-cover");
         shell.dataset.coverStatus="loaded";
       };
       img.src=url;
     }
     attempt();
   };
   if(coverObserver)coverObserver.observe(shell);else setTimeout(shell.loadCover,0);
 }
 // A single explicit preview can be requested with a button, never automatically on scroll or mouse movement.
 if(source?.type==="embed"){const b=make("button","预览","culture-preview-action");b.type="button";b.setAttribute("aria-label","预览："+r.title);b.onclick=()=>{if(preview?.shell===shell){clearPreview();return;}showPreview(r,shell);};shell.append(b);}
 }
 function release(){el("detailBody").replaceChildren();}
 function open(r){clearPreview();release();const box=el("detailBody"),p=player(r);box.append(make("h2",r.title),make("p",[r.platform,r.creator,r.date,duration(r.seconds)].filter(Boolean).join(" · "),"meta"));if(p){const frame=make("iframe");frame.title=r.title;frame.allow="autoplay; fullscreen; encrypted-media; picture-in-picture";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";if(p.type==="pdf")frame.className="pdf";if(p.platform==="douyin"){frame.className="douyin-player";frame.referrerPolicy="strict-origin-when-cross-origin";}frame.src=p.url;box.append(frame);}
 const actions=make("div","","culture-actions");actions.append(link(r,p?"在原平台打开 ↗":"打开原文 ↗"));box.append(actions);
 if(r.parts?.length){const group=make("div","","culture-related");group.append(make("h3","分段播放"));for(const part of r.parts){const b=make("button",part.title+" · "+duration(part.seconds));b.onclick=()=>{const u=new URL(r.url);u.searchParams.set("p",part.p);open({...r,url:u.href,seconds:part.seconds});};group.append(b);}box.append(group);}
 if(r.related?.length){const group=make("div","","culture-related");group.append(make("h3","相关内容"));for(const x of r.related)group.append(make("p",x.title));box.append(group);}
 if(r.dialect&&r.dialect!=="unknown")box.append(make("p",r.dialect,"meta"));
 if(!detail.open)detail.showModal();detail.scrollTop=0;}
 function card(r,position=0){const a=make("div","","card"),p=player(r),thumb=make(p?"button":"a","","culture-thumb");if(p){thumb.type="button";thumb.onclick=()=>open(r);}else{const u=safe(r.url);if(u){thumb.href=u.href;thumb.target="_blank";thumb.rel="noopener noreferrer";}}thumb.setAttribute("aria-label",(p?.type==="pdf"?"阅读 ":"打开 ")+r.title);const shell=make("div","","culture-preview-shell");shell.append(thumb);picture(r,thumb,shell,position);
 thumb.append(make("span",p?.type==="pdf"?"阅":p?"▶":"↗","culture-play"),make("span",duration(r.seconds)||r.platform,"culture-duration"));
 const title=make(p?"button":"a",r.title,"culture-title");if(p){title.type="button";title.onclick=()=>open(r);}else{title.href=r.url;title.target="_blank";title.rel="noopener noreferrer";}
 const info=make("div","","culture-info");info.append(title,make("p",[r.creator||r.platform,r.creator?r.platform:"",r.date].filter(Boolean).join(" · "),"meta"));const foot=make("div","","culture-actions");foot.append(link(r,"原平台 ↗"));if(r.related?.length)foot.append(make("button","相关内容 "+r.related.length));if(r.related?.length)foot.lastChild.onclick=()=>open(r);const bv=r.url.match(/BV[a-zA-Z0-9]{10}/)?.[0];
 if(bv&&typeof segmentGroups!=="undefined"){
 const ix=segmentGroups.findIndex(g=>g[0]===bv);
 if(ix>=0&&typeof manageAudio!=="undefined"&&manageAudio){const listen=make("button","分段听");listen.onclick=()=>{segmentChoice=ix;window.render(7);const panel=document.querySelector(".continuous");panel.open=true;panel.scrollIntoView({block:"start"})};foot.append(listen);}
 const track=audioTitles.findIndex(t=>t[0]===bv);
 if(myTracks.has(track)){const local=make("button","听本机音轨");local.onclick=()=>playTrack(track);foot.append(local)}
 } info.append(foot);a.append(shell,info);return a;}
 function select(id,values,label){const n=el(id);n.append(new Option(label,""));for(const v of values)n.append(new Option(id==="creatorFilter"?v+"（"+items.filter(r=>r.creator===v).length+"）":v,v));}
 el("sort").value="ingested"; select("platform",[...new Set(items.map(r=>r.platform))].sort(),"全部平台");select("creatorFilter",[...new Set(items.map(r=>r.creator).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"zh")),"全部创作者");select("dialect",[...new Set(items.map(r=>r.dialect).filter(Boolean))].sort(),"全部方言点");
 const tabs=new Map();for(const c of cats){const b=make("button",c);b.type="button";b.onclick=()=>{if(category!==c){for(const id of ["query","platform","creatorFilter","dialect","mode"])el(id).value="";}category=c;page=0;cuePage=0;sub="";mediaSub="";render();};tabs.set(c,b);el("categories").append(b);}
 const priority=r=>r.cover||covers[r.id]?0:r.categories.includes("雷州话教学")||r.categories.includes("俗语与俚语")||r.categories.includes("日常生活")||r.categories.includes("搞笑短剧")?1:2;
 function learningAndSlang(q,pl,cr,d,m){
 const panel=el("cultureHighlights");panel.replaceChildren();
 if(category==="雷州话教学"&&!pl&&!cr&&!d&&!m&&typeof cueRows!=="undefined"){
 const section=make("div","","culture-learn");section.append(make("h3","跟原声学雷州话"));
 const topics=make("div","","culture-topics");for(const [v,label]of [["","全部例句"],...lessonIndex.sources.map((s,i)=>[String(i),s[1]])]){const b=make("button",label);b.setAttribute("aria-pressed",String(sub===v));b.onclick=()=>{sub=v;cuePage=0;render();};topics.append(b);}section.append(topics);
 const rows=matchLessons(q.join(" "),sub===""?-1:Number(sub));const grid=make("div","","culture-cues");for(const c of rows.slice(cuePage*12,(cuePage+1)*12)){const b=make("button","","culture-cue");b.append(make("b",c.text),make("small",[c.gloss,c.topic,stamp(c.start)].filter(Boolean).join(" · ")));b.onclick=()=>{clearPreview();hearLesson(c.i,true);};grid.append(b);}section.append(grid);
 if(rows.length>12){const more=make("button","下一组例句");more.disabled=(cuePage+1)*12>=rows.length;more.onclick=()=>{cuePage++;render();};const prev=make("button","上一组");prev.disabled=cuePage===0;prev.onclick=()=>{cuePage--;render();};section.append(prev,jumpNode(cuePage+1,Math.ceil(rows.length/12),i=>{cuePage=i;render()}),more);}panel.append(section);
 }
 if(category==="俗语与俚语"&&!pl&&!cr&&!d&&!m){
 const section=make("div","","culture-learn");section.append(make("h3","雷州话俗语小辞典"));const grid=make("div","","culture-phrases");
 for(const r of window.CULTURE_DATA.phrases||[]){if(!q.every(k=>(r.title+r.meaning).toLowerCase().includes(k)))continue;const a=make("div","","culture-phrase");a.append(make("h4",r.title),make("p",r.meaning),link(r,r.source+" ↗"));grid.append(a);}section.append(grid);panel.append(section);
 }
 }
 function render(){if(coverObserver)coverObserver.disconnect();for(const [c,b]of tabs)b.setAttribute("aria-pressed",String(c===category));
 const normalizeSearch=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,''); const creatorSearch=r=>/武山(?:讲|教)雷州话/.test(r.creator||'')?'武山 武山教雷州话 武山讲雷州话 武当 武当教雷州话 武当讲雷州话':''; const q=el("query").value.trim().split(/\s+/).map(normalizeSearch).filter(Boolean),pl=el("platform").value,cr=el("creatorFilter").value,d=el("dialect").value,m=el("mode").value,s=el("sort").value;
 learningAndSlang(q,pl,cr,d,m);
 const subRow=el("cultureSub");subRow.replaceChildren();if(["雷歌与雷剧","雷州话教学"].includes(category)){const names=[...new Set(items.filter(r=>r.categories.includes(category)).map(r=>r.subcategory).filter(Boolean))];for(const v of ["",...names]){const b=make("button",v||"全部内容");b.setAttribute("aria-pressed",String(mediaSub===v));b.onclick=()=>{mediaSub=v;page=0;render();};subRow.append(b);}}
 let rows=items.filter(r=>(category==="全部"||r.categories.includes(category))&&(!mediaSub||r.subcategory===mediaSub)&&(!pl||r.platform===pl)&&(!cr||r.creator===cr)&&(!d||r.dialect===d)&&(!m||(player(r)?.type||"link")===m)&&q.every(k=>[r.title,r.id,r.creator,creatorSearch(r),r.platform,r.dialect,r.summary,r.subcategory,...r.categories,... (r.recordIds || [r.id]),... (r.related || []).map(x=>x.title)].some(v=>normalizeSearch(v).includes(k))));
 if(s==="covers")rows.sort((a,b)=>Number(Boolean(covers[b.id]||b.cover))-Number(Boolean(covers[a.id]||a.cover)));else if(s==="ingested")rows.sort((a,b)=>(b.ingestedAt||"").localeCompare(a.ingestedAt||"")||(b.ingestBatch||0)-(a.ingestBatch||0)||order.get(b.id)-order.get(a.id));else if(s==="date")rows.sort((a,b)=>(b.date||"").localeCompare(a.date||""));else if(s==="duration")rows.sort((a,b)=>b.seconds-a.seconds);else if(!q.length&&category==="全部")rows.sort((a,b)=>priority(a)-priority(b));else if(!q.length&&["日常生活","文献与民俗"].includes(category))rows.sort((a,b)=>order.get(b.id)-order.get(a.id));
 const pageSize=size;page=Math.max(0,Math.min(page,Math.ceil(rows.length/pageSize)-1));el("sectionTitle").textContent=(category==="全部"?(q.length?"搜索结果":"精选推荐"):category)+" · "+rows.length+" 条";clearPreview();el("cards").replaceChildren(...rows.slice(page*pageSize,(page+1)*pageSize).map(card));if(!rows.length)el("cards").append(make("p","暂无相关内容，试试其他关键词。","empty"));
 const prev=make("button","上一页"),next=make("button","下一页");prev.disabled=page===0;next.disabled=(page+1)*pageSize>=rows.length;prev.onclick=()=>{page--;render();el("sectionTitle").scrollIntoView();};next.onclick=()=>{page++;render();el("sectionTitle").scrollIntoView();};el("paging").hidden=rows.length<=pageSize;el("paging").replaceChildren(prev,rows.length>pageSize?jumpNode(page+1,Math.ceil(rows.length/pageSize),i=>{page=i;render();el("sectionTitle").scrollIntoView()}):"",next);}
 window.captureCultureState=()=>({category,mediaSub,values:Object.fromEntries(["query","platform","creatorFilter","dialect","mode","sort"].map(id=>[id,el(id).value]))});
 window.restoreCultureState=state=>{if(!state)return;category=state.category||"全部";mediaSub=state.mediaSub||"";for(const [id,v] of Object.entries(state.values||{})){const n=el(id);if(n){n.value=v;if(id==="sort"&&!n.value)n.value="ingested";}}page=0;render();};
 el("close").onclick=()=>detail.close();detail.onclose=release;window.closeCulture=()=>{clearPreview();if(coverObserver)coverObserver.disconnect();document.removeEventListener("visibilitychange",visibility);detail.onclose=null;if(detail.open)detail.close();release();};
 for(const id of ["query","platform","creatorFilter","dialect","mode","sort"])el(id).addEventListener(id==="query"?"input":"change",()=>{page=0;cuePage=0;render();});render();
};