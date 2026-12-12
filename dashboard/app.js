// v162 render+charts+theme; math in lib/model.ts. Dark: OS
// prefers-color-scheme, toggle pins [data-theme]+localStorage.
const root=document.documentElement;
try{root.dataset.theme=localStorage.getItem("tr-theme")||
(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");}
catch{root.dataset.theme="light";}
(function(){
const data=window.RADAR_DATA||{},radar=data.radar||{},rows=radar.rows||[],
lanes=radar.lane_counts||{},ledger=radar.ledger||[],model=window.MODEL_API||{};
const FLOOR=(data.meta&&data.meta.floor_usd)||5e7;
const TOTAL=rows.reduce((s,r)=>s+r.implied,0);
const tot="$"+TOTAL.toLocaleString("en-US");
const esc=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const usd=v=>{const n=Number(v)||0,a=Math.abs(n);
return (n<0?"-":"")+"$"+(a>=1e9?(a/1e9).toFixed(2)+"B":a>=1e6?(a/1e6).toFixed(1)+"M"
:a>=1e3?(a/1e3).toFixed(1)+"k":a.toFixed(2));};
const pct=v=>v==null?"—":(v>=0?"+":"")+(+v).toFixed(1)+"%";
const share=v=>(v*100).toFixed(2)+"%",op=r=>Math.round(r.odds*100);
const $=id=>document.getElementById(id);
const age=r=>r.age_days==null?"est.":(r.age_days/365).toFixed(1)+"y";
const badge=r=>{const a=model.actionFor(r);
return `<span class="badge ${a.label.startsWith("TEST")?"TEST":a.label}" title="${esc(a.why)}">${esc(a.label)}</span>`;};
const stat=(l,v,n)=>`<div class="stat"><span>${l}</span><b>${v}</b><small>${n}</small></div>`;
const below=ledger.filter(x=>x.tvl<FLOOR),
belowIn=lane=>below.filter(x=>x.lane===lane).length,
clamped=rows.filter(r=>Math.abs(r.change_7d||0)>20).length,
watchN=rows.filter(r=>r.watchlist).length;
const live=ledger.find(x=>x.slug==="bittensor-dtao");
function sortRows(list,key){
const f={implied:"implied",tvl:"tvl",odds:"odds",net:"net_per_hour",growth:"change_7d"}[key];
return list.slice().sort(f?(a,b)=>(b[f]??-1e9)-(a[f]??-1e9):(a,b)=>a.rank-b.rank);}
function formula(){
const top=rows[0],f=model.formulaParts(top);
return `<section class="formula"><h2>How numbers are made</h2><p class="equation">implied = TVL &times; launch-share &times; odds(age, clamped 7d)</p><p>${radar.comps_n} comps; odds family/size/share, 7d &minus;20%..+20% (${clamped} rows), cap 2%..90%.</p><div class="examples"><div class="example pre"><h3>#1 ${esc(top.name)}</h3><p>${usd(f.tvl)} &times; ${share(f.launchShare)} = ${usd(f.launchValue)}<br>&times; ${share(f.odds)} odds (age ${f.ageYears.toFixed(1)}y, 7d ${pct(f.growthRaw)}&rarr;${pct(f.growthClamped)}) = <b>${usd(f.implied)}</b>.</p></div><div class="example live"><h3>Live: ${esc(live.name)}</h3><p>${usd(live.tvl)} TVL, TAO trades, odds 100%, <b>no implied/rank/farm</b>.</p></div></div></section>`;}
const tx=(x,y,t)=>`<text x="${x}" y="${y}">${t}</text>`;
const ln=(a,b,c,d)=>`<line x1="${a}" x2="${c}" y1="${b}" y2="${d}"/>`;
function charts(){
const top=rows.slice(0,10),max=top[0].implied;
const bars=top.map((r,i)=>{const y=2+i*18,w=Math.round(148*r.implied/max);
return tx(0,y+11,esc(r.name.slice(0,17)))+`<rect x="116" y="${y}" width="${w}" height="13" rx="3"><title>${esc(r.name)} ${usd(r.implied)}, odds ${op(r)}%</title></rect>`+tx(122+w,y+11,usd(r.implied));}).join("");
const bGrid=[0,.5,1].map(f=>ln(116+148*f,0,116+148*f,178)+tx(104+148*f,194,f?usd(max*f):"$0")).join("");
const dated=rows.filter(r=>r.age_days!=null);
const dots=dated.map(r=>`<circle cx="${34+Math.min(6,r.age_days/365)*50}" cy="${176-r.odds*160}" r="2.6"><title>${esc(r.name)} odds ${op(r)}%, ${(r.age_days/365).toFixed(1)}y</title></circle>`).join("");
const vGrid=[0,2,4,6].map(v=>ln(34+v*50,16,34+v*50,176)+tx(28+v*50,194,v+"y")).join("")+tx(0,12,"odds &uarr;")+tx(306,12,"age &rarr;");
const grid=[25,50,75].map(v=>ln(34,176-v*1.6,334,176-v*1.6)+tx(0,180-v*1.6,v+"%")).join("");
const spec=[["Pre-token",lanes.ranked,"#0e7c6b"],["Live",lanes.token,"#c98a1b"],["Priced",lanes.priced,"#3b6ea5"],["Aside",lanes.aside,"#b0a58c"]];
let acc=0;
const donut=spec.map(([l,n,c])=>{const fr=n/radar.scanned;
const seg=`<circle cx="70" cy="80" r="52" fill="none" stroke="${c}" stroke-width="26" stroke-dasharray="${(fr*327).toFixed(1)} 327" stroke-dashoffset="${(-acc*327+82).toFixed(1)}"><title>${l} ${n}/${radar.scanned} (${Math.round(fr*100)}%)</title></circle>`;
acc+=fr;return seg;}).join("");
const legend=spec.map(([l,n,c],i)=>tx(148,40+i*30,`<tspan fill="${c}">&#9632;</tspan> ${l} ${n} (${Math.round(100*n/radar.scanned)}%)`)).join("");
const panel=(t,svg)=>`<figure class="chart"><figcaption>${t}</figcaption><svg viewBox="0 0 360 198" role="img"><title>${esc(t)}</title>${svg}</svg></figure>`;
return `<section class="charts">${panel("Implied, top 10/"+rows.length,bGrid+bars)}`+panel(`Odds vs age (${dated.length} dated, ${rows.length-dated.length} undated out)`,grid+vGrid+dots)+panel(`${radar.scanned} scanned by lane`,donut+legend+`<text x="70" y="84" text-anchor="middle" class="donut-n">${radar.scanned}</text>`+`<text x="70" y="104" text-anchor="middle">scanned</text>`)+"</section>";}
function picks(){
const bestNet=rows.reduce((a,r)=>r.net_per_hour>a.net_per_hour?r:a);
const bestPaid=rows.filter(r=>r.net_per_hour>0).reduce((a,r)=>r.implied>a.implied?r:a);
const card=(why,r)=>`<article class="pick" data-slug="${esc(r.slug)}"><span>${why}</span><h3>#${r.rank} ${esc(r.name)}</h3>${badge(r)}<b>${usd(r.implied)}</b><small>odds ${op(r)}% · net $${r.net_per_hour.toFixed(2)}/h · ${esc(r.category)}</small></article>`;
return `<section class="picks">${card("Biggest implied",rows[0])}${card("Best net/hour",bestNet)}${card("Biggest net-positive",bestPaid)}</section>`;}
function header(){
const ageDays=Math.max(0,Math.round((Date.now()-Date.parse(data.meta.as_of))/864e5));
const dark=root.dataset.theme==="dark";
return `<section class="hero"><button id="theme" aria-label="Theme">${dark?"☀ Light":"☾ Dark"}</button><h1>Token Radar</h1><p class="sub">Pre-token protocols worth farming, costed plan/row.</p><p class="snap"><b>Snapshot ${esc(data.meta.as_of)}</b> (${esc(data.meta.source)}, ${ageDays}d old), frozen, no live fetch; seal=board.json. Refresh: snapshot.json + rerun main.ts. Watchlist ${watchN}/40; ${radar.scanned} protocols, none <$5.0M.</p></section><section class="stats">${stat("Ranked",rows.length,watchN+" watchlist, 20 off-list, 138 early")}${stat("Total implied","$"+(TOTAL/1e6).toFixed(1)+"M",tot+" sealed")}${stat("Coverage",radar.scanned,`${lanes.ranked} pre-token · ${lanes.token} live · ${lanes.priced} priced · ${lanes.aside} aside`)}${stat("Below $"+FLOOR/1e6+"M",below.length,`${belowIn("ranked")} ranked · ${belowIn("token")} live · ${belowIn("priced")} priced · ${belowIn("aside")} aside`)}</section>${charts()}${picks()}${formula()}`;}
function controls(state){
const tabs=[["board","Board",rows.length],["token","Live token",lanes.token],["priced","Priced",lanes.priced],["aside","Aside",lanes.aside],["model","Model",""]];
const opts="all:All ranked|watch:Watchlist|FARM|TEST + SCALE|WATCH|SKIP"
.split("|").map(x=>{const[v,l]=x.split(":");
return `<option value="${v}"${state.f===v?" selected":""}>${l||v}</option>`;}).join("");
return `<nav class="tabs">${tabs.map(([k,l,n])=>`<button data-tab="${k}"${state.t===k?' class="on"':""}>${l}${n===""?"":" "+n}</button>`).join("")}<input id="q" type="search" placeholder="Search" value="${esc(state.q)}">${state.t==="board"?`<select id="filter" aria-label="Filter">${opts}</select>`:""}<span class="seal" id="seal">checking…</span></nav>`;}
function board(state){
const q=state.q.toLowerCase();
const list=sortRows(rows.filter(r=>(!q||(r.name+" "+r.category+" "+r.slug).toLowerCase().includes(q))&&
(state.f==="all"||(state.f==="watch"?r.watchlist:model.actionFor(r).label===state.f))),state.s);
const shown=state.all?list:list.slice(0,40);
const th=(k,l,cls)=>`<th class="sortable ${cls||""}" data-sort="${k}">${l}${state.s===k?" &#9660;":" &#8597;"}</th>`;
const body=shown.map(r=>`<tr class="row" data-slug="${esc(r.slug)}"><td>${r.rank}</td><td><span class="name">${esc(r.name)}</span><br><span class="meta">${esc(r.category)} ·${esc((r.chains||[]).slice(0,2).join(", "))} · age ${age(r)}</span></td><td>${badge(r)}<br><span class="meta">$10k: ${esc(r.verdict)}</span></td><td class="num"><b>${usd(r.implied)}</b><br><span class="meta">likely ${usd(r.range_lo)}&ndash;${usd(r.range_hi)}</span></td><td class="num">${usd(r.tvl)}</td><td class="num ${r.change_7d<0?"neg":"pos"}">${pct(r.change_7d)}</td><td class="num">${op(r)}%</td><td class="num ${r.net_per_hour<0?"neg":"pos"}">$${r.net_per_hour.toFixed(2)}/h</td></tr>`).join("");
return `<div class="tablewrap"><table><thead><tr>${th("rank","#")}<th>Protocol</th><th>Action</th>${th("implied","Implied","num")}${th("tvl","TVL","num")}${th("growth","7d","num")}${th("odds","Odds","num")}${th("net","Net/h $10k","num")}</tr></thead><tbody>${body}</tbody></table></div><p class="note">${shown.length}/${list.length} shown; sort=heading, row=plan.${state.all||shown.length===list.length?"":`<button id="more">Show all ${list.length}</button>`}</p>`;}
function detail(row){
const steps=model.farmSteps(row),f=model.formulaParts(row),farm=row.farm;
return `<section class="panel drawer" id="detail"><h2>#${row.rank} ${esc(row.name)} &mdash; ${badge(row)}</h2><p>${esc(model.actionFor(row).why)}. ${esc(row.verdict_reason)}</p><p class="recompute"><b>Recomputed</b> ${usd(f.tvl)} &times; ${share(f.launchShare)} &times;${share(f.odds)} odds(age ${f.ageYears==null?"est.":f.ageYears.toFixed(1)+"y"}, 7d ${pct(f.growthRaw)}&rarr;${pct(f.growthClamped)}) = <b>${usd(f.implied)}</b>. Likely ${usd(row.range_lo)}&ndash;${usd(row.range_hi)}; token/12m ${Math.round((row.p12||0)*100)}%.</p><h3>Plan: ${steps.length} steps, ${farm.days}d, capital ${usd(farm.capital)}, fees ${usd(farm.fees)} (gas ${usd(farm.gas_fees)}), ${farm.hours}h</h3><div class="tablewrap"><table><thead><tr><th>Step</th><th>Do this</th><th class="num">Time</th><th class="num">Tx</th><th class="num">Cost</th></tr></thead><tbody>${steps.map(s=>`<tr><td>${s.n}<br><span class="meta">day ${s.day}</span></td><td>${esc(s.text.replace(/^Step \d+ \([^)]*\): /,""))}</td><td class="num">${s.minutes}m</td><td class="num">${s.tx}</td><td class="num">$${s.cost.toFixed(2)}</td></tr>`).join("")}</tbody></table></div><p class="note">7.5% slice ${usd(row.slice)}; net ${usd(row.net)} (${row.net_per_hour.toFixed(2)}/h); steps=board.json.</p></section>`;}
const whyHere=x=>x.lane==="token"?"Token trades"
:x.reason==="Traded"?"Comparable, in fit":x.reason==="Traded prod"
?"Priced product, not fitted"
:esc(x.reason.replace("Aside: ","").replace("product ","Product "));
function lane(state){
const list=ledger.filter(x=>x.lane===state.t).sort((a,b)=>b.tvl-a.tvl);
const q=state.q.toLowerCase(),d=radar.lane_detail||{};
const filtered=list.filter(x=>!q||(x.name+" "+x.category).toLowerCase().includes(q));
const shown=state.all?filtered:filtered.slice(0,60);
const intro=state.t==="token"
?`Incl. Bittensor dTAO (${usd(live.tvl)}); ${belowIn("token")} below floor.`
:state.t==="priced"?`${radar.comps_n} comps fit launch-share; rest product.`
:`Out: ${d.aside_product} product, ${d.aside_versioned} versioned, ${d.aside_wrapped} wrapped.`;
return `<h2>${{token:"Live token",priced:"Priced",aside:"Set aside"}[state.t]} &mdash; ${list.length}</h2><p class="note">${intro}</p><div class="tablewrap"><table><thead><tr><th>Protocol</th><th>Category</th><th class="num">TVL</th><th>Why here</th></tr></thead><tbody>${shown.map(x=>`<tr><td><span class="name">${esc(x.name)}</span></td><td>${esc(x.category)}</td><td class="num">${usd(x.tvl)}</td><td>${whyHere(x)}</td></tr>`).join("")}</tbody></table></div><p class="note">${shown.length}/${filtered.length}, by TVL.${state.all||shown.length===filtered.length?"":`<button id="more">Show all ${filtered.length}</button>`}</p>`;}
function modelPanel(){
const v=radar.value_ladder||[],o=radar.odds_ladder||[];
const kept=l=>l.filter(x=>x.kept).pop()||{};
return `<section class="panel"><h2>Model, plainly</h2><p><b>Launch-share:</b> ${radar.comps_n} comps base/size/category; held-out &times;${kept(v).loo}/&times;${kept(v).wf} vs flat.</p><p><b>Odds:</b> ${radar.peers_n} peers; age, age&sup2;, family/size, <b>7d clamped &minus;20%..+20%</b>, share; Brier ${kept(o).b10}/${kept(o).bwf} vs base ${(o[0]||{}).b10}/${(o[0]||{}).bwf}.</p><p><b>Coverage:</b> ${lanes.ranked}+${lanes.token}+${lanes.priced}+${lanes.aside} = ${radar.scanned}; ${below.length} below $${FLOOR/1e6}M, none <$5.0M. <b>Rendering:</b> esc() + DOM API, no innerHTML; theme toggle in header.</p><p><b>Checks:</b> ${(radar.checks||[]).map(c=>`${esc(c.label)} ${esc(c.value)}${c.ok?" ✓":" ✗"}`).join(" · ")}. Total <b>${tot}</b>.</p></section>`;}
function sealOf(rebuilt){
const fnv=t=>{let h=2166136261;
for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);
return (h>>>0).toString(16).padStart(8,"0");};
return fnv(rebuilt.map(r=>[r.slug,r.rank,r.implied,r.verdict,r.odds,r.launch_value,r.tvl,r.range_lo,r.range_hi,r.net_per_hour,r.farm.fees,fnv(r.farm.steps.map(s=>s.text).join("~"))].join(":")).join("|")+`|${lanes.ranked}/${lanes.priced}/${lanes.token}/${lanes.aside}|${radar.watchlist.length}|${TOTAL}`);}
function verify(){
const el=$("seal");
try{el.textContent=sealOf(model.recomputeBoard(data.snapshot||{}))===data.meta.seal
?"page recompute = board.json ✓":"board mismatch ✗";}
catch(e){el.textContent="board check failed ✗";}}
const hash=location.hash.replace("#","");
const state={t:["token","priced","aside","model"].includes(hash)?hash:"board",q:"",s:"rank",f:"all",all:false,sel:rows.some(r=>r.slug===hash)?hash:rows[0].slug};
function render(){
const sel=rows.find(r=>r.slug===state.sel)||rows[0];
// esc()/numeric only, inert DOMParser parse, DOM swap.
const html=header()+controls(state)+(state.t==="board"?board(state)+detail(sel)
:state.t==="model"?modelPanel():lane(state));
$("app").replaceChildren(...new DOMParser().parseFromString(html,"text/html").body.childNodes);
const on=(s,fn)=>document.querySelectorAll(s).forEach(el=>el.onclick=()=>fn(el));
on("#theme",b=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";
try{localStorage.setItem("tr-theme",root.dataset.theme);}catch{}
b.textContent=root.dataset.theme==="dark"?"☀ Light":"☾ Dark";});
on("[data-tab]",b=>{state.t=b.dataset.tab;state.all=false;render();});
on("th.sortable",th=>{state.s=th.dataset.sort;render();});
on("tr.row,.pick",tr=>{state.sel=tr.dataset.slug;
history.replaceState(null,"","#"+state.sel);
render();$("detail").scrollIntoView();});
const q=$("q");
q.oninput=()=>{state.q=q.value;render();
const n=$("q");n.focus();n.setSelectionRange(n.value.length,n.value.length);};
const filter=$("filter");
if(filter)filter.onchange=e=>{state.f=e.target.value;state.all=false;render();};
const more=$("more");
if(more)more.onclick=()=>{state.all=true;render();};
setTimeout(verify,30);}
render();
})();
