"use strict";
window.showCulture = function(host) {
 if (typeof window.closeCulture === "function") window.closeCulture();
 host.replaceChildren(document.getElementById("cultureTemplate").content.cloneNode(true));
 const root=host.querySelector("#cultureView"), detail=document.getElementById("cultureDetail");
 const D=window.CULTURE_DATA, el=id=>id==="detail"?detail:root.querySelector("#"+id)||detail.querySelector("#"+id);
 if(!D || !Array.isArray(D.items)){el("stats").textContent="文化目录未加载，请刷新或重新打开网页。";return;}
 const items=D.items, cats=["全部","雷州歌","学雷州话","雷州俚语","短视频","雷剧与戏曲","故事与乡音","词典与文献","方言与文化","待核素材"], size=24;
 let category="全部",page=0,onlySaved=false,activeUrl="";
 let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem("leiyu-culture-saved")||"[]"));}catch{}
 const make=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n;};
 const safe=s=>{try{const u=new URL(s);return u.protocol==="https:"?u:null;}catch{return null;}};
 function link(url,label="打开原平台"){const a=make("a",label);const u=safe(url);if(u){a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";}else{a.removeAttribute("href");a.textContent="来源地址待核";}return a;}
 // Only recognized official player domains are used. Everything else retains an external link.
 function player(r){const u=safe(r.url);if(!u)return null;const b=/^\/video\/(BV[0-9A-Za-z]{10})\/?$/.exec(u.pathname);if(u.hostname==="www.bilibili.com"&&b&&/embed|official_player/.test(r.mode))return {type:"embed",url:"https://player.bilibili.com/player.html?bvid="+b[1]+"&p=1&autoplay=0&danmaku=0"};
 const v=u.searchParams.get("v");if(u.hostname==="www.youtube.com"&&/^[A-Za-z0-9_-]{11}$/.test(v||"")&&/official_player/.test(r.mode))return {type:"embed",url:"https://www.youtube-nocookie.com/embed/"+v};
 if(/\.pdf$/i.test(u.pathname)&&/publisher_pdf|open_access_paper/.test(r.mode)&&/^(pdf\.hanspub\.org|www\.ling\.sinica\.edu\.tw)$/.test(u.hostname))return {type:"pdf",url:u.href};
 return null;}
 function duration(s){return s?Math.floor(s/60)+":"+String(s%60).padStart(2,"0"):"时长待核";}
 function review(r){if(/official_text_verified|bibliographic_metadata_verified|full_text_parsed|abstract_verified|web_text_parsed/.test(r.review))return "文献／文字已登记";return "候选 · 语言或内容待核";}
 function modeLabel(r){const p=player(r);return p?(p.type==="pdf"?"站内阅读（原站 PDF）":"站内观看（官方嵌入）"):/source_page_audio_player|official_player_link|article_player|zjwtv_player/.test(r.mode)?"原站音视频播放器":"原站浏览";}
 function toggle(id){if(saved.has(id))saved.delete(id);else saved.add(id);try{localStorage.setItem("leiyu-culture-saved",JSON.stringify([...saved]));}catch{}render();}
 function fillSelect(id,values){const n=el(id);n.append(new Option("全部",""));for(const v of values)n.append(new Option(v,v));}
 fillSelect("platform",[...new Set(items.map(r=>r.platform))].sort((a,b)=>a.localeCompare(b,"zh")));
 fillSelect("dialect",[...new Set(items.map(r=>r.dialect||"待核"))].sort((a,b)=>a.localeCompare(b,"zh")));
 const nEmbed=items.filter(r=>player(r)?.type==="embed").length,nPdf=items.filter(r=>player(r)?.type==="pdf").length;
 for(const [n,label] of [[items.length,"档案卡片"],[nEmbed,"官方视频嵌入入口"],[nPdf,"站内阅读入口"]]){const s=make("span");s.append(make("b",String(n)),document.createTextNode(label));el("stats").append(s);}
 // Replace the initial loading text without removing the statistics just built.
 if(el("stats").firstChild?.nodeType===3)el("stats").firstChild.remove();
 const tabButtons=new Map();for(const c of cats){const b=make("button",c+" "+(c==="全部"?items.length:items.filter(r=>r.categories.includes(c)).length));b.type="button";b.onclick=()=>{category=c;page=0;render();};tabButtons.set(c,b);el("categories").append(b);}
 function card(r){const a=make("div","","card"),head=make("div","","cardhead");head.append(make("span",r.categories.join(" · ")));const star=make("button",saved.has(r.id)?"★":"☆");star.type="button";star.setAttribute("aria-label",saved.has(r.id)?"取消收藏 "+r.title:"收藏 "+r.title);star.setAttribute("aria-pressed",String(saved.has(r.id)));star.onclick=()=>toggle(r.id);head.append(star);
 a.append(head,make("h3",r.title),make("p",[r.platform,r.creator||"创作者待核",r.date||"日期待核",r.seconds?duration(r.seconds):""].filter(Boolean).join(" · "),"meta"),make("p",r.summary||"来源已登记，内容待核。"),make("p",(r.dialect||"方言点待核")+" · "+review(r)+(r.related.length?" · 含 "+r.related.length+" 条关联记录":""),"meta"));
 const actions=make("div","","actions"),b=make("button",player(r)?"查看／播放":"资料详情","primary");b.type="button";b.onclick=()=>open(r);actions.append(b,link(r.url));a.append(actions);return a;}
 function render(){for(const [c,b]of tabButtons)b.setAttribute("aria-pressed",String(c===category));el("favorites").setAttribute("aria-pressed",String(onlySaved));el("favorites").textContent=(onlySaved?"★":"☆")+" 只看收藏";
 const q=el("query").value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean),pl=el("platform").value,d=el("dialect").value,m=el("mode").value,s=el("sort").value;
 let rows=items.filter(r=>(category==="全部"||r.categories.includes(category))&&(!pl||r.platform===pl)&&(!d||(r.dialect||"待核")===d)&&(!m||(player(r)?.type||"link")===m)&&(!onlySaved||saved.has(r.id))&&q.every(k=>[r.title,r.id,r.platform,r.creator,r.date,r.summary,r.dialect,r.evidence,r.subcategory,...r.categories,...r.related.flatMap(x=>[x.title,x.summary,x.subcategory]),...r.recordIds].join(" ").toLocaleLowerCase().includes(k)));
 if(s==="date")rows.sort((a,b)=>(b.date||"").localeCompare(a.date||""));if(s==="duration")rows.sort((a,b)=>b.seconds-a.seconds);
 page=Math.max(0,Math.min(page,Math.ceil(rows.length/size)-1));el("sectionTitle").textContent=category==="全部"?"全部文化素材":category;el("count").textContent=rows.length+" 条匹配 · "+(rows.length?page*size+1:0)+"–"+Math.min(rows.length,(page+1)*size);
 el("cards").replaceChildren(...rows.slice(page*size,(page+1)*size).map(card));if(!rows.length)el("cards").append(make("p","没有匹配资料，试试更换关键词或清除筛选。","empty"));
 const prev=make("button","上一页"),next=make("button","下一页");prev.disabled=page===0;next.disabled=(page+1)*size>=rows.length;prev.onclick=()=>{page--;render();el("sectionTitle").scrollIntoView();};next.onclick=()=>{page++;render();el("sectionTitle").scrollIntoView();};el("paging").replaceChildren(prev,make("span",rows.length?(page+1)+" / "+Math.ceil(rows.length/size):"0 / 0"),next);}
 function panel(title){const p=make("div","","panel");p.append(make("h3",title));return p;}
 function release(){if(activeUrl){URL.revokeObjectURL(activeUrl);activeUrl="";}el("detailBody").replaceChildren();}
 function open(r){release();const box=el("detailBody");box.append(make("h2",r.title),make("p",r.summary||"来源待进一步核对。"));const dl=make("dl");for(const [k,v]of [["档案编号",r.recordIds.join(" / ")],["栏目",r.categories.join(" / ")+" · "+r.subcategory],["来源平台",r.platform],["作者／上传者",r.creator||"待核"],["发布日期",r.date||"待核"],["方言点",r.dialect||"待核"],["时长",duration(r.seconds)],["语言证据",r.evidence||"待核"],["审核状态",review(r)+"（"+r.review+"）"],["浏览方式",modeLabel(r)],["权利备注",r.rights],["逐字稿／原件","本目录未核实独立文件或人工逐字稿；不提供虚假下载。"]])dl.append(make("dt",k),make("dd",v));box.append(dl);
 const p=panel("原始来源与播放");p.append(link(r.url,"打开原始页面 ↗"),make("p","若站内播放器无法加载、要求登录或不允许嵌入，请直接打开原始页面。","small"));
 const source=player(r);if(source){const load=make("button",source.type==="pdf"?"加载原站 PDF":"加载官方视频","primary");load.onclick=()=>{const f=make("iframe");f.title=r.title;f.referrerPolicy="strict-origin-when-cross-origin";f.allow="fullscreen; encrypted-media; picture-in-picture";f.allowFullscreen=true;if(source.type==="pdf")f.className="pdf";f.src=source.url;load.replaceWith(f);};p.append(load);}
 else p.append(make("p","该来源使用原站入口；不抓取第三方私有媒体流。"));
 box.append(p);
 if(r.related.length){const rel=panel("同一来源下的关联作品／记录");for(const x of r.related){rel.append(make("h4",x.title),make("p",x.summary||"内容待核。"));}box.append(rel);}
 const local=panel("本机已有音频或视频（可选）");local.append(make("p","选择你已有的文件即可在本站界面试听或观看；不上传、不自动归档、不绑定为已核验素材。"));const input=make("input");input.type="file";input.accept="audio/*,video/*";const stage=make("div");input.onchange=()=>{if(activeUrl)URL.revokeObjectURL(activeUrl);activeUrl="";stage.replaceChildren();const f=input.files[0];if(!f)return;if(!/^(audio|video)\//.test(f.type)&&!/\.(mp3|wav|m4a|ogg|flac|aac|mp4|webm|mov)$/i.test(f.name)){stage.textContent="请选择音频或视频。";return;}activeUrl=URL.createObjectURL(f);const media=make(/^video\//.test(f.type)||/\.(mp4|webm|mov)$/i.test(f.name)?"video":"audio");media.controls=true;media.src=activeUrl;media.onerror=()=>{stage.append(make("p","浏览器无法解码此文件。"));};stage.append(make("p",f.name),media);};local.append(input,stage);box.append(local);
 const feedback=panel("出处引用与纠错／下架");const field=make("textarea");field.rows=4;field.style.width="100%";field.readOnly=true;field.value=r.title+"\n档案编号："+r.recordIds.join(" / ")+"\n来源："+r.url+"\n纠错／权利问题：";const copy=make("button","复制出处与纠错模板");copy.onclick=async()=>{try{await navigator.clipboard.writeText(field.value);copy.textContent="已复制";}catch{field.focus();field.select();copy.textContent="请手动复制";}};feedback.append(field,copy,make("p","复制后交给项目维护者；本站暂未接入在线举报后台。","small"));box.append(feedback);const dialog=el("detail");if(!dialog.open)dialog.showModal();dialog.scrollTop=0;}
 el("close").onclick=()=>el("detail").close();el("detail").onclose=release;
 window.closeCulture=()=>{if(detail.open)detail.close();release();};
 for(const id of ["query","platform","dialect","mode","sort"])el(id).addEventListener(id==="query"?"input":"change",()=>{page=0;render();});
 el("favorites").onclick=()=>{onlySaved=!onlySaved;page=0;render();};el("reset").onclick=()=>{category="全部";onlySaved=false;page=0;for(const id of ["query","platform","dialect","mode"])el(id).value="";el("sort").value="default";render();};render();
};
