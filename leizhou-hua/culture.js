"use strict";
window.showCulture = function(host) {
 if(typeof window.closeCulture==="function")window.closeCulture();
 host.replaceChildren(document.getElementById("cultureTemplate").content.cloneNode(true));
 const root=host.querySelector("#cultureView"), detail=document.getElementById("cultureDetail");
 const el=id=>id==="detail"?detail:root.querySelector("#"+id)||detail.querySelector("#"+id);
 const items=window.CULTURE_DATA?.items||[];
 const cats=["全部","雷州话教学","俗语与俚语","日常生活","搞笑短剧","雷歌与雷剧","童谣与故事","语保与方言","文献与民俗","其他乡音"];
 const palette={"雷州话教学":["#dbe8db","#376a55","book"],"俗语与俚语":["#f0e3ce","#906b36","chat"],"日常生活":["#e4e8d7","#5c7451","camera"],"搞笑短剧":["#eadfed","#78608b","camera"],"雷歌与雷剧":["#f0e0d5","#92513f","music"],"童谣与故事":["#e0e9ef","#487489","headphones"],"语保与方言":["#dfe9e8","#3d7775","mic"],"文献与民俗":["#eee6d8","#806543","book"],"其他乡音":["#e5e7e4","#6b7971","headphones"]};
 let category="全部",page=0,sub="",mediaSub="",cuePage=0;const size=24;
 const make=(tag,t,cls)=>{const e=document.createElement(tag);if(t)e.textContent=t;if(cls)e.className=cls;return e;};
 const safe=s=>{try{const u=new URL(s);return u.protocol==="https:"?u:null;}catch{return null;}};
 const link=(r,label)=>{const a=make("a",label);const u=safe(r.url);if(u){a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";}return a;};
 const duration=s=>s?Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"):"";
 function player(r){const u=safe(r.url);if(!u)return null;const b=/^\/video\/(BV[0-9A-Za-z]{10})\/?$/.exec(u.pathname);if(u.hostname==="www.bilibili.com"&&b&&/embed|official_player/.test(r.mode))return {type:"embed",url:"https://player.bilibili.com/player.html?bvid="+b[1]+"&p="+(u.searchParams.get("p")||1)+"&autoplay=1&muted=0&danmaku=0"};const v=u.searchParams.get("v");if(u.hostname==="www.youtube.com"&&/^[A-Za-z0-9_-]{11}$/.test(v||"")&&/official_player/.test(r.mode))return {type:"embed",url:"https://www.youtube-nocookie.com/embed/"+v+"?autoplay=1"};if(/\.pdf$/i.test(u.pathname)&&/publisher_pdf|open_access_paper/.test(r.mode)&&/^(pdf\.hanspub\.org|www\.ling\.sinica\.edu\.tw)$/.test(u.hostname))return {type:"pdf",url:u.href};return null;}
 // Source-provided thumbnails where available; category artwork is always local and never presented as a source screenshot.
 // Static source thumbnail metadata: never fetch cross-origin video APIs from a visitor's browser.
 const covers=window.CULTURE_COVERS||{};
 const iconPaths={book:"M4 5h7v14H4z M13 5h7v14h-7z",chat:"M3 4h18v12H9l-5 4v-4H3z",camera:"M3 7h13v10H3z M16 10l5-3v10l-5-3z",music:"M9 17V5l11-2v12 M9 17a3 2 0 1 1-6 0a3 2 0 1 1 6 0 M20 15a3 2 0 1 1-6 0a3 2 0 1 1 6 0",headphones:"M4 14v-3a8 8 0 0 1 16 0v3 M4 12h4v8H4z M16 12h4v8h-4z",mic:"M9 3h6v11H9z M5 11a7 7 0 0 0 14 0 M12 18v4"};
 function picture(r,box){
 const u=safe(r.url),p=palette[category]||palette[r.category]||palette["其他乡音"];
 box.style.setProperty("--cover-dark",p[1]);box.style.setProperty("--cover-light",p[0]);
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("class","culture-media-icon");svg.setAttribute("aria-hidden","true");const path=document.createElementNS(svg.namespaceURI,"path");path.setAttribute("d",iconPaths[p[2]]);path.setAttribute("fill","none");path.setAttribute("stroke","currentColor");path.setAttribute("stroke-width","1.4");path.setAttribute("stroke-linejoin","round");path.setAttribute("stroke-linecap","round");svg.append(path);
 box.append(svg,make("span","暂无原始封面","culture-cover-label"));
 function image(src){const v=safe(src);if(!v||!/(^|\.)(hdslb\.com|ytimg\.com|omnycontent\.com|douyinpic\.com|douyincdn\.com|byteimg\.com|itc\.cn|zjwtv\.com|nfapp\.southcn\.com)$/.test(v.hostname))return;const img=make("img");img.alt="";img.loading="lazy";img.referrerPolicy="no-referrer";img.onload=()=>box.classList.add("has-image");img.onerror=()=>img.remove();img.src=v.href;box.prepend(img);}
 const cover=covers[r.id]||r.cover;if(cover)image(cover);else if(u?.hostname==="www.youtube.com"&&/^[A-Za-z0-9_-]{11}$/.test(u.searchParams.get("v")||""))image("https://i.ytimg.com/vi/"+u.searchParams.get("v")+"/hqdefault.jpg");
 }
 function release(){el("detailBody").replaceChildren();}
 function open(r){release();const box=el("detailBody"),p=player(r);box.append(make("h2",r.title),make("p",[r.platform,r.creator,r.date,duration(r.seconds)].filter(Boolean).join(" · "),"meta"));if(p){const frame=make("iframe");frame.title=r.title;frame.allow="autoplay; fullscreen; encrypted-media; picture-in-picture";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";if(p.type==="pdf")frame.className="pdf";frame.src=p.url;box.append(frame);}
 const actions=make("div","","culture-actions");actions.append(link(r,p?"在原平台打开 ↗":"打开原文 ↗"));box.append(actions);
 if(r.parts?.length){const group=make("div","","culture-related");group.append(make("h3","分段播放"));for(const part of r.parts){const b=make("button",part.title+" · "+duration(part.seconds));b.onclick=()=>{const u=new URL(r.url);u.searchParams.set("p",part.p);open({...r,url:u.href,seconds:part.seconds});};group.append(b);}box.append(group);}
 if(r.related?.length){const group=make("div","","culture-related");group.append(make("h3","相关内容"));for(const x of r.related)group.append(make("p",x.title));box.append(group);}
 if(r.dialect&&r.dialect!=="unknown")box.append(make("p",r.dialect,"meta"));
 if(!detail.open)detail.showModal();detail.scrollTop=0;}
 function card(r){const a=make("div","","card"),p=player(r),thumb=make(p?"button":"a","","culture-thumb");if(p){thumb.type="button";thumb.onclick=()=>open(r);}else{const u=safe(r.url);if(u){thumb.href=u.href;thumb.target="_blank";thumb.rel="noopener noreferrer";}}thumb.setAttribute("aria-label",(p?.type==="pdf"?"阅读 ":"打开 ")+r.title);picture(r,thumb);
 thumb.append(make("span",p?.type==="pdf"?"阅":p?"▶":"↗","culture-play"),make("span",duration(r.seconds)||r.platform,"culture-duration"));
 const title=make(p?"button":"a",r.title,"culture-title");if(p){title.type="button";title.onclick=()=>open(r);}else{title.href=r.url;title.target="_blank";title.rel="noopener noreferrer";}
 const info=make("div","","culture-info");info.append(title,make("p",[r.creator||r.platform,r.creator?r.platform:"",r.date].filter(Boolean).join(" · "),"meta"));const foot=make("div","","culture-actions");foot.append(link(r,"原平台 ↗"));if(r.related?.length)foot.append(make("button","相关内容 "+r.related.length));if(r.related?.length)foot.lastChild.onclick=()=>open(r);info.append(foot);a.append(thumb,info);return a;}
 function select(id,values,label){const n=el(id);n.append(new Option(label,""));for(const v of values)n.append(new Option(v,v));}
 select("platform",[...new Set(items.map(r=>r.platform))].sort(),"全部平台");select("creatorFilter",[...new Set(items.map(r=>r.creator).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"zh")),"全部创作者");select("dialect",[...new Set(items.map(r=>r.dialect).filter(Boolean))].sort(),"全部方言点");
 const tabs=new Map();for(const c of cats){const b=make("button",c);b.type="button";b.onclick=()=>{category=c;page=0;cuePage=0;sub="";mediaSub="";render();};tabs.set(c,b);el("categories").append(b);}
 const priority=r=>r.categories.includes("雷州话教学")||r.categories.includes("俗语与俚语")?0:r.cover||covers[r.id]?1:2;
 function learningAndSlang(q,pl,cr,d,m){
 const panel=el("cultureHighlights");panel.replaceChildren();
 if(category==="全部"&&!q.length&&!pl&&!cr&&!d&&!m){
 
 }
 if(category==="雷州话教学"&&!pl&&!cr&&!d&&!m&&typeof cueRows!=="undefined"){
 const section=make("div","","culture-learn");section.append(make("h3","跟原声学雷州话"));
 const topics=make("div","","culture-topics");for(const [v,label]of [["","全部例句"],...lessonIndex.sources.map((s,i)=>[String(i),s[1]])]){const b=make("button",label);b.setAttribute("aria-pressed",String(sub===v));b.onclick=()=>{sub=v;cuePage=0;render();};topics.append(b);}section.append(topics);
 const rows=matchLessons(q.join(" "),sub===""?-1:Number(sub));const grid=make("div","","culture-cues");for(const c of rows.slice(cuePage*12,(cuePage+1)*12)){const b=make("button","","culture-cue");b.append(make("b",c.text),make("small",[c.gloss,c.topic,stamp(c.start)].filter(Boolean).join(" · ")));b.onclick=()=>hearLesson(c.i,true);grid.append(b);}section.append(grid);
 if(rows.length>12){const more=make("button","下一组例句");more.disabled=(cuePage+1)*12>=rows.length;more.onclick=()=>{cuePage++;render();};const prev=make("button","上一组");prev.disabled=cuePage===0;prev.onclick=()=>{cuePage--;render();};section.append(prev,more);}panel.append(section);
 }
 if(category==="俗语与俚语"&&!pl&&!cr&&!d&&!m){
 const section=make("div","","culture-learn");section.append(make("h3","雷州话俗语小辞典"));const grid=make("div","","culture-phrases");
 for(const r of window.CULTURE_DATA.phrases||[]){if(!q.every(k=>(r.title+r.meaning).toLowerCase().includes(k)))continue;const a=make("div","","culture-phrase");a.append(make("h4",r.title),make("p",r.meaning),link(r,r.source+" ↗"));grid.append(a);}section.append(grid);panel.append(section);
 }
 }
 function render(){for(const [c,b]of tabs)b.setAttribute("aria-pressed",String(c===category));
 const q=el("query").value.trim().toLowerCase().split(/\s+/).filter(Boolean),pl=el("platform").value,cr=el("creatorFilter").value,d=el("dialect").value,m=el("mode").value,s=el("sort").value;
 learningAndSlang(q,pl,cr,d,m);
 const subRow=el("cultureSub");subRow.replaceChildren();if(["雷歌与雷剧","雷州话教学"].includes(category)){const names=[...new Set(items.filter(r=>r.categories.includes(category)).map(r=>r.subcategory).filter(Boolean))];for(const v of ["",...names]){const b=make("button",v||"全部内容");b.setAttribute("aria-pressed",String(mediaSub===v));b.onclick=()=>{mediaSub=v;page=0;render();};subRow.append(b);}}
 let rows=items.filter(r=>(category==="全部"||r.categories.includes(category))&&(!mediaSub||r.subcategory===mediaSub)&&(!pl||r.platform===pl)&&(!cr||r.creator===cr)&&(!d||r.dialect===d)&&(!m||(player(r)?.type||"link")===m)&&q.every(k=>[r.title,r.id,r.creator,r.platform,r.dialect,r.summary,r.subcategory,...r.categories,...r.recordIds,...r.related.map(x=>x.title)].join(" ").toLowerCase().includes(k)));
 if(s==="date")rows.sort((a,b)=>(b.date||"").localeCompare(a.date||""));else if(s==="duration")rows.sort((a,b)=>b.seconds-a.seconds);else if(!q.length&&category==="全部")rows.sort((a,b)=>priority(a)-priority(b));else if(!q.length&&category==="日常生活")rows.sort((a,b)=>Number(b.id.startsWith("DY-"))-Number(a.id.startsWith("DY-")));
 page=Math.max(0,Math.min(page,Math.ceil(rows.length/size)-1));el("sectionTitle").textContent=category==="全部"?(q.length?"搜索结果":"精选推荐"):category;el("cards").replaceChildren(...rows.slice(page*size,(page+1)*size).map(card));if(!rows.length)el("cards").append(make("p","暂无相关内容，试试其他关键词。","empty"));
 const prev=make("button","上一页"),next=make("button","下一页");prev.disabled=page===0;next.disabled=(page+1)*size>=rows.length;prev.onclick=()=>{page--;render();el("sectionTitle").scrollIntoView();};next.onclick=()=>{page++;render();el("sectionTitle").scrollIntoView();};el("paging").replaceChildren(prev,make("span",rows.length?(page+1)+" / "+Math.ceil(rows.length/size):"0 / 0"),next);}
 el("close").onclick=()=>detail.close();detail.onclose=release;window.closeCulture=()=>{if(detail.open)detail.close();release();};
 for(const id of ["query","platform","creatorFilter","dialect","mode","sort"])el(id).addEventListener(id==="query"?"input":"change",()=>{page=0;cuePage=0;render();});render();
};