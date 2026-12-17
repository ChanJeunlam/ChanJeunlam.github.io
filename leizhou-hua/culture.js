"use strict";
window.showCulture = function(host) {
 if(typeof window.closeCulture==="function")window.closeCulture();
 host.replaceChildren(document.getElementById("cultureTemplate").content.cloneNode(true));
 const root=host.querySelector("#cultureView"), detail=document.getElementById("cultureDetail");
 const el=id=>id==="detail"?detail:root.querySelector("#"+id)||detail.querySelector("#"+id);
 const items=window.CULTURE_DATA?.items||[];
 const cats=["全部","雷州歌","雷剧与戏曲","故事与乡音","学雷州话","雷州俚语","短视频","语保档案","词典与文献","方言与文化","待核素材"];
 const palette={"雷州歌":["#843f35","#d5a362","歌"],"雷剧与戏曲":["#572f3e","#d99d65","戏"],"故事与乡音":["#245f58","#94c1a6","乡"],"学雷州话":["#356477","#a6c8c4","语"],"雷州俚语":["#79613d","#e4bf81","俚"],"短视频":["#594d72","#bea6d4","影"],"语保档案":["#35556b","#8eb8cd","录"],"词典与文献":["#785a3c","#d9bf90","书"],"方言与文化":["#476750","#adc29b","俗"],"待核素材":["#596765","#b5c5bf","声"]};
 let category="全部",page=0;const size=24;
 const make=(tag,t,cls)=>{const e=document.createElement(tag);if(t)e.textContent=t;if(cls)e.className=cls;return e;};
 const safe=s=>{try{const u=new URL(s);return u.protocol==="https:"?u:null;}catch{return null;}};
 const link=(r,label)=>{const a=make("a",label);const u=safe(r.url);if(u){a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";}return a;};
 const duration=s=>s?Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"):"";
 function player(r){const u=safe(r.url);if(!u)return null;const b=/^\/video\/(BV[0-9A-Za-z]{10})\/?$/.exec(u.pathname);if(u.hostname==="www.bilibili.com"&&b&&/embed|official_player/.test(r.mode))return {type:"embed",url:"https://player.bilibili.com/player.html?bvid="+b[1]+"&p="+(u.searchParams.get("p")||1)+"&autoplay=1&muted=0&danmaku=0"};const v=u.searchParams.get("v");if(u.hostname==="www.youtube.com"&&/^[A-Za-z0-9_-]{11}$/.test(v||"")&&/official_player/.test(r.mode))return {type:"embed",url:"https://www.youtube-nocookie.com/embed/"+v+"?autoplay=1"};if(/\.pdf$/i.test(u.pathname)&&/publisher_pdf|open_access_paper/.test(r.mode)&&/^(pdf\.hanspub\.org|www\.ling\.sinica\.edu\.tw)$/.test(u.hostname))return {type:"pdf",url:u.href};return null;}
 // Source-provided thumbnails where available; category artwork is always local and never presented as a source screenshot.
 const coverCache=new Map();
 function picture(r,box){const u=safe(r.url);const p=palette[r.categories.find(c=>c===category)||r.category]||palette["待核素材"];
 box.style.setProperty("--cover-dark",p[0]);box.style.setProperty("--cover-light",p[1]);box.append(make("span",p[2],"culture-glyph"),make("span",r.categories[0],"culture-cover-label"));
 function image(src){const u=safe(src);if(!u||!/(^|\.)(hdslb\.com|ytimg\.com|omnycontent\.com)$/.test(u.hostname))return;const img=make("img");img.alt="";img.loading="lazy";img.referrerPolicy="no-referrer";img.onload=()=>box.classList.add("has-image");img.onerror=()=>img.remove();img.src=u.href;box.prepend(img);}
 if(r.cover)image(r.cover);else if(u?.hostname==="www.youtube.com"&&/^[A-Za-z0-9_-]{11}$/.test(u.searchParams.get("v")||""))image("https://i.ytimg.com/vi/"+u.searchParams.get("v")+"/hqdefault.jpg");
 else if(u?.hostname==="www.bilibili.com"){
 const b=/^\/video\/(BV[0-9A-Za-z]{10})\/?$/.exec(u.pathname);if(!b)return;
 const load=()=>{if(!coverCache.has(b[1]))coverCache.set(b[1],fetch("https://api.bilibili.com/x/web-interface/view?bvid="+b[1],{credentials:"omit",signal:AbortSignal.timeout?AbortSignal.timeout(4000):undefined}).then(r=>r.ok?r.json():null).then(j=>j?.data?.pic||"").catch(()=>""));coverCache.get(b[1]).then(src=>{if(src&&box.isConnected)image(src.replace(/^http:/,"https:"));});};
 if(typeof IntersectionObserver==="function"){const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();load();}},{rootMargin:"150px"});obs.observe(box);}else load();
 }}
 function release(){el("detailBody").replaceChildren();}
 function open(r){release();const box=el("detailBody"),p=player(r);box.append(make("h2",r.title),make("p",[r.platform,r.creator,r.date,duration(r.seconds)].filter(Boolean).join(" · "),"meta"));if(p){const frame=make("iframe");frame.title=r.title;frame.allow="autoplay; fullscreen; encrypted-media; picture-in-picture";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";if(p.type==="pdf")frame.className="pdf";frame.src=p.url;box.append(frame);}
 const actions=make("div","","culture-actions");actions.append(link(r,p?"在原平台打开 ↗":"打开原文 ↗"));box.append(actions);
 if(r.related?.length){const group=make("div","","culture-related");group.append(make("h3","相关内容"));for(const x of r.related)group.append(make("p",x.title));box.append(group);}
 if(r.dialect&&r.dialect!=="unknown")box.append(make("p",r.dialect,"meta"));
 if(!detail.open)detail.showModal();detail.scrollTop=0;}
 function card(r){const a=make("div","","card"),p=player(r),thumb=make(p?"button":"a","","culture-thumb");if(p){thumb.type="button";thumb.onclick=()=>open(r);}else{const u=safe(r.url);if(u){thumb.href=u.href;thumb.target="_blank";thumb.rel="noopener noreferrer";}}thumb.setAttribute("aria-label",(p?.type==="pdf"?"阅读 ":"打开 ")+r.title);picture(r,thumb);
 thumb.append(make("span",p?.type==="pdf"?"阅":p?"▶":"↗","culture-play"),make("span",duration(r.seconds)||r.platform,"culture-duration"));
 const title=make(p?"button":"a",r.title,"culture-title");if(p){title.type="button";title.onclick=()=>open(r);}else{title.href=r.url;title.target="_blank";title.rel="noopener noreferrer";}
 const info=make("div","","culture-info");info.append(title,make("p",[r.creator||r.platform,r.creator?r.platform:"",r.date].filter(Boolean).join(" · "),"meta"));const foot=make("div","","culture-actions");foot.append(link(r,"原平台 ↗"));if(r.related?.length)foot.append(make("button","相关内容 "+r.related.length));if(r.related?.length)foot.lastChild.onclick=()=>open(r);info.append(foot);a.append(thumb,info);return a;}
 function select(id,values,label){const n=el(id);n.append(new Option(label,""));for(const v of values)n.append(new Option(v,v));}
 select("platform",[...new Set(items.map(r=>r.platform))].sort(),"全部平台");select("creatorFilter",[...new Set(items.map(r=>r.creator).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"zh")),"全部创作者");select("dialect",[...new Set(items.map(r=>r.dialect).filter(Boolean))].sort(),"全部方言点");
 const tabs=new Map();for(const c of cats){const b=make("button",c);b.type="button";b.onclick=()=>{category=c;page=0;render();};tabs.set(c,b);el("categories").append(b);}
 const priority=r=>/WEB-LEIJU|BILI-NEW|OMNY|PORTAL-AUDIO|PORTAL-SLANG|PORTAL-B17/.test(r.id)?0:r.categories.includes("雷剧与戏曲")||r.categories.includes("雷州歌")||r.categories.includes("语保档案")?1:2;
 function render(){for(const [c,b]of tabs)b.setAttribute("aria-pressed",String(c===category));
 const q=el("query").value.trim().toLowerCase().split(/\s+/).filter(Boolean),pl=el("platform").value,cr=el("creatorFilter").value,d=el("dialect").value,m=el("mode").value,s=el("sort").value;
 let rows=items.filter(r=>(category==="全部"||r.categories.includes(category))&&(!pl||r.platform===pl)&&(!cr||r.creator===cr)&&(!d||r.dialect===d)&&(!m||(player(r)?.type||"link")===m)&&q.every(k=>[r.title,r.id,r.creator,r.platform,r.dialect,r.summary,...r.categories,...r.recordIds,...r.related.map(x=>x.title)].join(" ").toLowerCase().includes(k)));
 if(s==="date")rows.sort((a,b)=>(b.date||"").localeCompare(a.date||""));else if(s==="duration")rows.sort((a,b)=>b.seconds-a.seconds);else if(!q.length&&category==="全部")rows.sort((a,b)=>priority(a)-priority(b));else if(!q.length&&category==="短视频")rows.sort((a,b)=>Number(b.id.startsWith("DY-"))-Number(a.id.startsWith("DY-")));
 page=Math.max(0,Math.min(page,Math.ceil(rows.length/size)-1));el("sectionTitle").textContent=category==="全部"?(q.length?"搜索结果":"精选推荐"):category;el("cards").replaceChildren(...rows.slice(page*size,(page+1)*size).map(card));if(!rows.length)el("cards").append(make("p","暂无相关内容，试试其他关键词。","empty"));
 const prev=make("button","上一页"),next=make("button","下一页");prev.disabled=page===0;next.disabled=(page+1)*size>=rows.length;prev.onclick=()=>{page--;render();el("sectionTitle").scrollIntoView();};next.onclick=()=>{page++;render();el("sectionTitle").scrollIntoView();};el("paging").replaceChildren(prev,make("span",rows.length?(page+1)+" / "+Math.ceil(rows.length/size):"0 / 0"),next);}
 el("close").onclick=()=>detail.close();detail.onclose=release;window.closeCulture=()=>{if(detail.open)detail.close();release();};
 for(const id of ["query","platform","creatorFilter","dialect","mode","sort"])el(id).addEventListener(id==="query"?"input":"change",()=>{page=0;render();});render();
};