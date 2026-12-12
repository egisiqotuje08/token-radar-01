// Token Radar v162: identical bytes in build (board.json) and page
// (a-model.js); seal proves board.json. implied = TVL x
// launch-share (92 comps base/size/category) x odds (logistic:
// age, age^2, family, size, 7d clamped [-20%,+20%], share; [2%,90%]).
// Live token: odds 100%, no implied/rank/farm. Readable layer, then
// engine (audit map at ENGINE MAP below).
// formulaParts: recompute a row.
function formulaParts(row) {
  const g = row.change_7d == null ? null : Number(row.change_7d);
  return { tvl: row.tvl, launchShare: row.launch_value / row.tvl,
    launchValue: row.launch_value, odds: row.odds, growthRaw: g,
    ageYears: row.age_days == null ? null : row.age_days / 365,
    growthClamped: g == null ? null : Math.max(-20, Math.min(20, g)),
    implied: Math.round(row.launch_value * row.odds) };
}
function impliedOf(row) { return formulaParts(row).implied; }

// actionFor: action now, not $10k verdict.
function actionFor(row) {
  if (row.verdict === "Farm") return { label: "FARM", why: "clears $25/h, odds, range, timing at $10k" };
  if (row.net_per_hour > 0) return { label: "TEST + SCALE", why: "net/hour positive, under $25/h gate" };
  if (row.implied >= 1e7 || (row.implied >= 5e6 && row.odds >= 0.5))
    return { label: "WATCH", why: "$10 test only; no $10k until net/hour positive" };
  return { label: "SKIP", why: "implied/odds too low for fees/carry" };
}
// farmSteps: numbered plan.
function farmSteps(row) {
  const farm = row.farm;
  const chain = (row.chains && row.chains[0]) || "the listed chain";
  const surface = (farm.exec && farm.exec.sf) || row.name + " on " + chain;
  const action = actionFor(row).label;
  const deploy = action === "FARM" || action === "TEST + SCALE";
  const money = (v) => (v < 0 ? "-$" : "$") + Math.abs(Number(v)).toLocaleString("en-US");
  const plan = {
    SETUP: "Fresh " + chain + " wallet; defillama.com/protocol/" + row.slug + " confirm TVL/chain+pool/rate, $10 test in/out. Abort on fail/gas >1.5x.",
    QUALIFY: deploy
      ? "Deploy " + money(farm.capital) + " into " + surface + ": $4,800 d1, $3,200 d3, <10% pool TVL; abort slippage >30bp."
      : "No deploy " + money(farm.capital) + " yet: net " + money(row.net) + " (" + row.net_per_hour + "/h) after fees/carry. $10 test, weekly trigger.",
    AUDIT: "Re-check TVL/7d (" + Number(row.change_7d || 0).toFixed(1) + "%); exit watch TVL -25%/growth <-20% x2.",
    "SECOND SURFACE": "Quote 2nd " + row.name + " surface, " + chain + " ($2,000 reserve); use if it beats first after gas.",
    TRACK: "Log TVL/growth/share weekly x12; abort if drop < daily carry.",
    CADENCE: deploy
      ? "Top up/rebalance weeks 3,5,7,9,11 to keep " + money(farm.capital) + " deployed; >=80% in main pool."
      : "Trigger check weeks 3,5,7,9,11. Deploy only if net/hour turns positive at $10k.",
    HOLD: "Hold to day " + farm.days + " (odds " + Math.round(row.odds * 100) + "%). Do not add capital.",
    "SNAPSHOT LOG": "Log balances days 21-35 to prove any airdrop snapshot.",
    CLAIM: "If token launches: claim week 10, sell slice (" + money(row.slice) + " at 7.5% drop), log realised vs implied " + money(row.implied) + ".",
    EXIT: "Exit by day " + farm.days + " if net/hour <$5 or TVL -25%.",
    STRESS: "Stress -50% implied, 2x gas; continue only inside fee budget.",
    HEDGE: "Quote hedge; take only if cheaper than expected slice " + money(row.slice) + ".",
    "LIQ CHECK": "Confirm full exit within 30bp slippage before adding capital.",
    REBALANCE: "Rebalance to target; cap capital " + money(farm.capital) + ".",
    REDEEM: "Test partial redeem: withdrawal timing/lock before claiming.",
    "EARLY-EXIT": "If TVL/growth triggers fired, exit now, not day " + farm.days + ".",
  };
  return farm.steps.map((step, i) => ({
    n: i + 1, day: step.day, tag: step.tag, minutes: step.minutes,
    tx: step.tx, cost: step.cost, gas: farm.gas_fees,
    text: "Step " + (i + 1) + " (day " + step.day + ", " + step.minutes + " min, " + step.tx + " tx, $" + step.cost.toFixed(2) + "): " + (plan[step.tag] || step.action),
  }));
}
// Attach readable layer to API.
function attachReadableLayer() {
  const api = { formulaParts, impliedOf, actionFor, farmSteps };
  if (typeof module !== "undefined" && module.exports) Object.assign(module.exports, api);
  if (typeof window !== "undefined" && window.MODEL_API) Object.assign(window.MODEL_API, api);
}
// ENGINE MAP (name->role): helpers e=len s/m=fmt r=imul n=round o=abs
// a=exp l/i=max/min c=log u=floor d=sign f=assign p=values g=locale v=clamp
// $=median O=quantile M=days D=hash-noise L=lin-solve P=dot S=slug-sort
// lanes T/F/B=token?/status/01 z=aside-reason K/U=family/cat N=counts
// W/Y=logTVL/log-share G/Q=growth/clamped j/H/V=ages; value ee/te=log-age/
// chains se/re=ridge oe=feats le=fit ie=predict ue/pe/ge/me=eval/LOO/walk/
// noise be=PRNG ce=median-err; odds ve=feats we=spans Ae=cached xe=fit-
// logistic Se=logit Ee=refit-excl Oe=odds Ne/We=calibrate/sigmoid Te=AUC
// Re=Brier Ke/Ue=folds; ranges Ye=honesty et=step-cands tt=farmPlan
// st=net/h rt=audit nt=comps ot=contribs lt=board ct=step-valid ut=ledger
// dt=context/fits/checks ft=time-feats at=implied je=scenario Ge=gas
const API=function(){"use strict";const e=e=>e.length,t=Object.fromEntries,s=e=>e.toFixed(1),r=Math.imul,n=Math.round,o=Math.abs,a=Math.exp,l=Math.max,i=Math.min,c=Math.log,u=Math.floor,d=Math.sign,
f=Object.assign,p=Object.values,g=e=>e.toLocaleString("en-US"),m=e=>e.toFixed(2),h=e=>B(e),_=e=>null==e.change_7d,b=e=>e.mcap_usd>0;var v=(e,t,s)=>l(t,i(s,e)),w=e=>n(100*e)/100;const y=e=>n(100*e),
k=(e,t)=>t.tvl_usd>=e.floor&&!e.watch.has(t.slug),A=e=>s(100*e);var C=e=>n(1e3*e)/1e3,x=e=>n(1e4*e)/1e4,S=(e,t)=>e.slug<t.slug?-1:1;
function $(t){if(!e(t))return 0;const s=de(t,(e,t)=>e-t),r=u(e(s)/2);return e(s)%2?s[r]:(s[r-1]+s[r])/2}const E=e=>({q10:O(e,.1),q25:O(e,.25),q75:O(e,.75),q90:O(e,.9)});
function O(t,s){if(!e(t))return 0;const r=v(s,0,1)*(e(t)-1),n=u(r),o=Math.ceil(r);return t[n]+(t[o]-t[n])*(r-n)}
function M(e,t){const s=Date.parse(e),r=Date.parse(t);return _e(s)&&_e(r)?u((s-r)/864e5):null}
function D(t,s){let n=2166136261;const o=t+"#"+s;for(let t=0;t<e(o);t++)n=r(n^o.charCodeAt(t),16777619);return(n>>>0)%2e3/1e3-1}
function L(t,s){const r=e(s);if(!r)return[];const n=t.map((e,t)=>e.slice().concat([s[t]]));for(let e=0;e<r;e++){let t=e;for(let s=e+1;s<r;s++)o(n[s][e])>o(n[t][e])&&(t=s);if(t!=e){const s=n[e];
n[e]=n[t],n[t]=s}const s=n[e][e];if(_e(s)&&!(o(s)<1e-15))for(let t=e+1;t<r;t++){const o=n[t][e]/s;if(o){n[t][e]=0;for(let s=e+1;s<=r;s++)n[t][s]-=o*n[e][s]}}}const a=Array(r).fill(0);for(let e=r-1;
e>=0;e--){let t=n[e][r];for(let s=e+1;s<r;s++)t-=n[e][s]*a[s];const s=n[e][e];_e(s)&&o(s)>=1e-15&&(a[e]=t/s)}return a}
function P(t,s){let r=0;for(let n=0;n<e(t);n++)r+=t[n]*s[n];return r}const q={Bridge:1,"Canonical Bridge":1,"Liquid Staking":1,"Liquid Restaking":1,"Restaked BTC":1,CEX:1},I=["Binance","Coinbase",
"Bybit","Kraken","Bitget","OKX","Bitfinex","Gemini"],R={};
function T(e){return e.slug==="bittensor-dtao"||!(!e.gecko_id&&!e.symbol)||b(e)}var F=e=>T(e)?"recorded":"none-recorded";
function B(e){return T(e)?1:0}
// -- LANES: ranked/live/priced/aside
function z(e){if(q[e.category])return"product ("+e.category+")";const t=e.name||"";if(/\s([Vv]\d+|\d+\.\d+)\b/.test(t))return"versioned form";if(/\b(wrapped|staked|staking)\b/i.test(t))return"wrapped/staked form";
for(const e of I)if(0==t.indexOf(e))return"exchange ("+e+")";return null}var K=e=>R[e.category||""]||"Other",U=e=>e.category||"None";
function N(t){const s={ranked_watchlist:0,ranked_offlist:0,ranked_early:0,priced_comp:e(t.cm),aside_product:0,aside_versioned:0,aside_wrapped:0,us:0,ug:0,ub:0};for(const e of t.all){const r=t.lanes[e.slug];
"token"==r.lane&&s[e.symbol&&e.gecko_id?"ub":e.symbol?"us":"ug"]++,"ranked"==r.lane?s[t.watch.has(e.slug)?"ranked_watchlist":k(t,e)?"ranked_offlist":"ranked_early"]++:"aside"==r.lane&&s[r.reason.startsWith("Aside: product (")?
"aside_product":r.reason.indexOf("versioned")>=0?"aside_versioned":"aside_wrapped"]++}return s}var W=e=>c(e.tvl_usd/1e8),Y=e=>c(e.mcap_usd/e.tvl_usd),G=(e,t)=>_(t)?X(e,t)??e.famGrowth[K(t)]??0:
t.change_7d,Q=(e,t)=>v(G(e,t),-20,20);"Curators|Risk Curators|Onchain Capital Allocator;Yield|Yield|Yield Aggregator|Leveraged Farming;Lending|Lending|Uncollateralized Lending;CDP|CDP;Dexs|Dexs|Liquidity Manager;Basis|Basis Trading;Prediction|Prediction Market;RWA|RWA;Staking|Liquid Staking|Liquid Restaking|Restaking|Staking Pool;Chain|Chain;Privacy|Privacy;Payments|Payments;Derivatives|Derivatives|Options".split(";").forEach(e=>{
const[t,...s]=e.split("|");s.forEach(e=>R[e]=t)});const j=(e,t)=>e.aCh[t.slug],H=e=>e.mdnAgeDays,V=(e,t)=>e.famAge[K(t)]??H(e),X=(e,t)=>e.growthOv&&e.growthOv[t.slug],Z=(e,t)=>e.famAgeI[K(t)]||
e.ageI0,J=(e,t)=>e.famGrowthI[K(t)]||e.grI0;
// -- VALUE MODEL: ridge launch-share, 92 comps
function ee(e,t){const s=e.ageOv&&null!=e.ageOv[t.slug]?e.ageOv[t.slug]:j(e,t);return c(l(30,null==s?V(e,t):s)/365)}var te=t=>c(l(1,e(t.chains||[]))),se=(e,t,s)=>re(e,t,s,e.map(()=>1));
function re(t,s,r,n){const o=e(t)?e(t[0]):0,a=Array.from({length:o},()=>Array(o).fill(0)),l=Array(o).fill(0);for(let r=0;r<e(t);r++){const e=t[r],i=n[r],c=s[r]*i;for(let t=0;t<o;t++){if(!e[t])continue;
l[t]+=e[t]*c;const s=e[t]*i;for(let r=t;r<o;r++)e[r]&&(a[t][r]+=s*e[r])}}for(let e=0;e<o;e++){for(let t=e+1;t<o;t++)a[t][e]=a[e][t];a[e][e]+=r[e]||0}return L(a,l)}const ne=["growthcap","age",
"ageyoung","chn"];
function oe(e,t,s,r){const n=e=>De(s,e),o=ee(e,t),a=[1,W(t)];if(n("growthcap")&&a.push(Q(e,t)),n("age")&&a.push(o),n("ageyoung")&&a.push(l(0,-o)),n("chn")&&a.push(te(t)),n("cat"))for(const e of r)a.push(U(t)==e?
1:0);return n("noise")&&a.push(D(t.slug,s.noiseSeed||1)),a}
function ae(e,t){let s=2;for(const r of ne)if(De(e,r)){if(r==t)return s;s++}return-1}
function le(t,s,r,n,a,c){const u=De(r,"cat")?de([...new Set(s.map(U))]):[],d=r.join("|")+"#"+u.join("|")+"#"+(r.noiseSeed||0);t._vf??={};const f=t._vf[d]??={},p=s.map(e=>{const s=e.slug+"|"+
U(e);return f[s]||(f[s]=oe(t,e,r,u))}),g=s.map(Le),m=[0,0];for(const e of ne)De(r,e)&&m.push(n[e]||1);De(r,"cat")&&m.push(...u.map(()=>n.cat||128)),De(r,"noise")&&m.push(1);const h=De(r,"huber")?
function(e,t,s,r){let n=r?r.slice():se(e,t,s);for(let r=0;r<12;r++){const r=t.map((t,s)=>t-P(n,e[s])),a=$(r),c=1.994097*$(r.map(e=>o(e-a)));if(c<=1e-9)break;n=re(e,t,s,r.map(e=>i(1,c/l(o(e),
1e-15))))}return{w:n}}(p,g,m,c&&e(c)==e(m)?c:null).w:se(p,g,m);let _=null;if(a){_={};const e={};for(const n of s){const s=U(n),o=e[s]||(e[s]=[0,0]);o[0]+=Y(n)-P(h,oe(t,n,r,u)),o[1]++}for(const t in e)_[t]=e[t][1]>=8?
e[t][0]/(e[t][1]+a):0}return{w:h,terms:r.slice(),catKeys:u,pp:_}}var ie=(e,t,s)=>P(t.w,oe(e,s,t.terms,t.catKeys))+(t.pp&&t.pp[U(s)]||0),ce=e=>$(e.map(e=>a(o(e))));
function ue(t,s,r,n,o,a){const l=[];for(const[e,i]of o){const o=le(t,e,s,r,n,a);a||(a=o.w);for(const e of i)l.push(ie(t,o,e)-Y(e))}return{miss:ce(l),errs:l,n:e(l)}}const de=(e,t)=>e.slice().sort(t),
fe=(e,t)=>e.listed_at<t.listed_at?-1:e.listed_at>t.listed_at?1:S(e,t);
function pe(e,t,s,r,n){const o=le(e,t,s,r,n);return ue(e,s,r,n,t.map((e,s)=>[t.filter((e,t)=>t!=s),[e]]),o.w)}
function ge(t,s,r,n,o){const a=de(s.filter(Pe),fe),l=[];for(let t=30;t<e(a);t+=2)l.push([a.slice(0,t),a.slice(t,t+2)]);return ue(t,r,n,o,l,null)}
function me(t,s,r,n,o,a){const l=le(t,s,r,n,o),i="size"==a?1:"noise"==a?e(l.w)-1:ae(r,a);if(i<0)return null;const c=d(l.w[i]),f=be(he);let p=0;for(let a=0;a<200;a++){const a=le(t,s.map(()=>s[u(f()*e(s))]),
r,n,o,l.w);d(a.w[i])==c&&p++}return w(p/200)}const he=20261114,_e=Number.isFinite;
function be(e){let t=e>>>0;return function(){t=t+1831565813>>>0;let e=t;return e=r(e^e>>>15,1|e),e^=e+r(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296}}
// -- ODDS MODEL: calibrated logistic
function ve(t,s,r,n,o,a){const i=ee(t,s),d=function(e,t){return v(G(e,t),-50,100)/100}(t,s),f=e=>De(r,e),p=[1];if(f("age")&&p.push(i),f("age2")&&p.push(i*i),f("ageyoung")&&p.push(l(0,-i)),f("fam"))for(const e of n)p.push(K(s)==e?
1:0);if(f("cat"))for(const e of o)p.push(U(s)==e?1:0);if(f("size")&&p.push(W(s)),f("growth")&&p.push(d),f("chn")&&p.push(te(s)),f("catshare")&&p.push(((e,t)=>{const s=e[U(t)]||[0,0],r=e["F:"+
K(t)]||[0,0];return.6*(s[1]+2)/(s[0]+4)+.4*(r[1]+2)/(r[0]+4)})(a,s)),f("relsize")){const t=a["T:"+U(s)]||[];p.push(e(t)?W(s)-c(l(1,t[u(e(t)/2)])/1e8):0)}return f("size2")&&p.push(W(s)*W(s)),
f("offlist")&&p.push(k(t,s)?1:0),f("offsize")&&p.push((k(t,s)?1:0)*W(s)),f("noise")&&p.push(D(s.slug,r.noiseSeed||1)),p}
function we(t,s,r){const n={};let o=1;for(const a of Ce){if(!De(t,a))continue;const l="fam"==a?e(s):"cat"==a?e(r):1;n[l>1?a+"#":a]=l>1?[o,o+l]:o,o+=l}return n}const ye=new WeakMap;let ke=0;
function Ae(t,s,r,n,o,a){if(null!=t.growthOv||null!=t.ageOv)return ve(t,s,r,n,o,a);const l=r.join("|")+"#"+(r.noiseSeed||0)+"#"+e(n)+"/"+e(o)+"#"+(a?ye.get(a)||(ye.set(a,++ke),ke):0);t._of??={
};const i=t._of[l]??={};return i[s.slug]||(i[s.slug]=ve(t,s,r,n,o,a))}const Ce=["age","age2","ageyoung","fam","cat","size","growth","chn","catshare","relsize","size2","offlist","offsize","noise"];
function xe(t,s,r,n,c){t._famAll||(t._famAll=de([...new Set(t.pr.map(K))]),t._catAll=de([...new Set(t.pr.map(U))]));const u=De(r,"fam")?t._famAll:[],d=De(r,"cat")?t._catAll:[],f=function(e){
const t={},s={};for(const r of e){const e=U(r),n=t[e]||(t[e]=[0,0]);n[0]++,T(r)&&n[1]++;const o=t["F:"+K(r)]||(t["F:"+K(r)]=[0,0]);o[0]++,T(r)&&o[1]++,(s[e]||(s[e]=[])).push(r.tvl_usd)}for(const e in s)t["T:"+
e]=de(s[e],Me);return t}(s),p=s.map(e=>Ae(t,e,r,u,d,f)),g=s.map(e=>(c||h)(e)),m=[0];for(const t of Ce){if(!De(r,t))continue;const s="fam"==t?e(u):"cat"==t?e(d):1,n="fam"==t?16:"cat"==t?32:.5;
for(let e=0;e<s;e++)m.push(n)}const _=function(t,s,r,n){const c=e(t)?e(t[0]):0;let u=Array(c).fill(0);if(n)for(let t=0;t<i(c,e(n));t++)u[t]=n[t];const d=t.map(e=>{const t=[];for(let s=0;s<c;
s++)e[s]&&t.push(s);return t});for(let n=0;n<12;n++){const n=Array.from({length:c},()=>Array(c).fill(0)),i=Array(c).fill(0);for(let r=0;r<e(t);r++){const o=t[r],l=d[r];let c=0;for(const e of l)c+=u[e]*o[e];
c=v(c,-30,30);const f=1/(1+a(-c)),p=f*(1-f),g=s[r]-f;for(let t=0;t<e(l);t++){const s=l[t];i[s]+=o[s]*g;const r=p*o[s];for(let a=t;a<e(l);a++)n[s][l[a]]+=r*o[l[a]]}}for(let e=0;e<c;e++)for(let t=e+
1;t<c;t++)n[t][e]=n[e][t];for(let e=0;e<c;e++)n[e][e]+=r[e]||0,i[e]-=(r[e]||0)*u[e];const f=L(n,i);let p=0;for(let e=0;e<c;e++)u[e]+=f[e],p=l(p,o(f[e]));if(p<1e-5)break}return u}(p,g,m,n);return{
w:_,terms:r.slice(),famKeys:u,catKeys:d,m:f,base:qe(g)/l(1,e(g)),cal:{a:1,b:0}}}
function Se(t,s,r){if(!e(s.terms)){const e=v(s.base,.02,.9);return c(e/(1-e))}return v(P(s.w,Ae(t,r,s.terms,s.famKeys,s.catKeys,s.m)),-30,30)}const $e=e=>new Set(e.map(e=>e.slug));
function Ee(e,t,s,r){const n=t.filter(e=>e.slug!=r.slug),o=xe(e,n,s.terms);return o.cal=s.oof?Ne(n.map(e=>s.oof[e.slug]),n.map(h)):s.cal,o}
function Oe(e,t,s){const r=(t=t.fit||t).cal.a*Se(e,t,s)+t.cal.b;return v(1/(1+a(-v(r,-30,30))),.02,.9)}const Me=(e,t)=>e-t,De=(e,t)=>e.includes(t),Le=Y,Pe=e=>e.listed_at,qe=e=>e.reduce((e,t)=>e+
t,0),Ie=(t,s)=>t.reduce((e,t)=>e+s(t),0)/e(t);var Re=(t,s)=>t.reduce((e,t,r)=>e+(t-s[r])*(t-s[r]),0)/e(t);
function Te(t,s){const r=de(t.map((e,t)=>[e,s[t]]),(e,t)=>e[0]-t[0]),n=Array(e(r));let o=0;for(;o<e(r);){let t=o+1;for(;t<e(r)&&r[t][0]==r[o][0];)t++;for(let e=o;e<t;e++)n[e]=(o+t+1)/2;o=t}const a=qe(s),
l=e(s)-a;if(!a||!l)return.5;let i=0;return r.forEach((e,t)=>{1==e[1]&&(i+=n[t])}),(i-a*(a+1)/2)/(a*l)}
function Fe(e,t,s,r,n){const o=Se(e,t,s);r.lg.push(o),r.ps.push(v(1/(1+a(-o)),.02,.9)),r.ys.push((n||h)(s)),r.sl.push(s.slug)}
function Be(e){return{brier:Re(e.ps,e.ys),auc:Te(e.ps,e.ys),logits:e.lg,y:e.ys,sl:e.sl}}
function ze(e,t,s,r){const n={ps:[],ys:[],lg:[],sl:[]},o=[];let a=null;for(const[l,i]of s){const s=xe(e,l,t,a,r);a=s.w,o.push(s.w),i.forEach(t=>Fe(e,s,t,n,r))}return{...Be(n),fw:o}}
function Ke(e,t,s){const r=de(e.pr,S),n=[];for(let e=0;e<10;e++)n.push([r.filter((t,s)=>s%10!=e),r.filter((t,s)=>s%10==e)]);return ze(e,t,n,s)}
function Ue(t,s){const r=de(t.pr,fe),n=[];for(let t=100;t<e(r);t+=6)n.push([r.slice(0,t),r.slice(t,t+6)]);return ze(t,s,n)}
function Ne(t,s){let r=1,n=0;for(let o=0;o<12;o++){let o=0,a=0,l=1e-8,i=0,c=1e-8;for(let u=0;u<e(t);u++){const e=t[u],d=We(e,{a:r,b:n}),f=d-s[u],p=d*(1-d);o+=f*e,a+=f,l+=p*e*e,i+=p*e,c+=p}const u=l*c-i*i;
if(!u)break;r-=(c*o-i*a)/u,n-=(l*a-i*o)/u}return{a:r,b:n}}
function We(e,t){return v(1/(1+a(-v(t.a*e+t.b,-30,30))),.02,.9)}
// -- RANGES + STEP CANDIDATES
function Ye(t,s,r,n,l){const i=(t,s,r,n,o)=>e(t)?w(e(t.filter((e,t)=>{const l=a(-e),i=s[t]||[1,1,1,1];return l>=a(-n)*(o?i[2]:i[0])&&l<=a(-r)*(o?i[3]:i[1])}))/e(t)):0,u=t=>e(t)?w(e(t.filter(e=>o(e)<=c(3)))/e(t)):
0;return{loo_2575:i(t,n,r.q25,r.q75,!1),loo_1090:i(t,n,r.q10,r.q90,!0),loo_3x:u(t),wf_2575:i(s,l,r.q25,r.q75,!1),wf_1090:i(s,l,r.q10,r.q90,!0),wf_3x:u(s),n_loo:e(t),n_wf:e(s)}}const Ge={Ethereum:
2.5,Polygon:.02,Solana:.01,Binance:.08,Avalanche:.1,Mantle:.03,Sui:.02,Aptos:.02,Near:.02,Bitcoin:1.5};"Base|Arbitrum|Optimism|Linea|Scroll|Blast|Unichain|Monad|Tron|zkSync Era".split("|").forEach(e=>Ge[e]=.05);
const Qe=e=>Ge[e]??.25,je={ticket:1e4,drop:.075,tbill:.04,farmRate:25,weeks:12,kappa:.5},He="Leveraged Farming",Ve=t("Curators|vault|Deposit|vault|dep d2;;Dexs|swap pool|LP|route|USDC pair;;Lending|supply market|Supply|market|supply; cap#c;;CDP|mint vault|Mint|mint|collat#a; <40%;;Basis|basis vault|Basis on|hedge|L/S perp; roll<0;;Prediction|market|Buy YES|market|YES; resolve;;RWA|asset pool|Buy|asset|held;;Yield|vault|Deposit|vault|dep d2;;Staking|staking pool|Stake|validators|delegate; unbond#hd;;Derivatives|perp market|Trade|pair|hedged; fund;;Chain|app hub|Use|app|txs x3; bridge#c;;Payments|payment route|Pay|route|pay#c; B d14;;Privacy|shielded pool|Shield|shield|shielded; d28;;Other|app surface|Use|surface|$10 test".split(";;").map(e=>{
const[t,s,r,n,o]=e.split("|");return[t,[s,r,n,o]]})),Xe=t("Curators|dep held;;Dexs|LP≥80%;;Lending|health>2;;CDP|LTV<40%;;Basis|hedge≥80%;;Prediction|hold;;RWA|held;;Yield|dep held;;Staking|delegate d7;;Derivatives|hedge≥80%;;Chain|wkly txs;;Payments|wkly pay;;Privacy|shielded;;Other|txs≥3/wk".split(";;").map(e=>e.split("|"))),
Ze=t("Farm|Yield;;Stablecoin Wrapper|Yield;;CeDeFi|Yield;;Decentralized BTC|RWA;;Anchor BTC|RWA;;Dual-Token Stablecoin|CDP;;CDP Manager|CDP;;Cross Chain Bridge|Chain;;Collateral Markets|Lending;;Crypto Card Issuer|Payments;;Indexes|RWA;;Interest Rate Derivatives|Derivatives".split(";;").map(e=>e.split("|"))),
Je=t("Liquidity Manager|vault;;Leveraged Farming|vault;;Options|market;;Bridge|route;;Uncollateralized Lending|pool;;Insurance|pool;;Governance Incentives|hub;;OTC Marketplace|OTC desk;;CDP Manager|CDP".split(";;").map(e=>e.split("|")));
function et(e,t,s,r,o,a,l,c,u,d,f,p,h,_,b,v,w){const k=e.change_7d,A=[["EARLY-EXIT",null!=k&&k<=-20,"Early-exit d7: $"+g(c)+" hold "+f,7,0,-k||0],["HEDGE",null!=k&&k<=-10||"Derivatives"==r||
"Basis"==r,"Hedge d14: ≥80% $"+g(c)+"; cut TVL<"+f,14,1,null!=k&&k<=-10?-k:12],["LIQ CHECK",o<1e7,"Liq d5: guard $"+g(u)+"; abort<$"+g(5*c),5,0,i(1e7/o*10,50)],["STRESS",t<.6,"Stress d21: "+
y(t)+"% $"+g(s||0)+"; abort<60%",21,0,100*(.6-t)],["REBALANCE",!!(_&&Qe(_)>2*b),"Rebalance d10: "+w+" $"+m(b)+" vs "+v+" $"+m(Qe(v))+"; shift $"+g(n(.25*c))+" >2x",10,1,_?Qe(_)/b*5:0],["REDEEM",
"RWA"==r||"Payments"==r,"Redeem d14: $"+g(n(.05*c))+" "+p,14,1,8]].filter(e=>e[1]).sort((e,t)=>t[5]-e[5]);return[A.slice(0,4),A.slice(4).map(e=>e[0].split(" ")[0])]}
// -- FARM PLAN: tt() costed steps/row
function tt(t,r,a,i,c,pz){const u=r.name||r.slug,d=r.tvl_usd,f=(e=>((e.chains||[])[0]?e.chains:["Ethereum"]).reduce((e,t)=>Qe(t)<Qe(e)?t:e))(r),p=Qe(f),h=j(t,r),b=null==h?45:h>=730?30:h>=365?
45:60,v=l(84,b+24),k=i>=.75?21:i>=.6?24:28,C=r.change_7d<=-10?v-14:v,x=Ze[r.category||""]||K(r),S=r.category||"Other",$=Ve[x]||Ve.Other,E=Je[S]||$[0],O=(r.chains||[])[0]?r.chains:[f],M=de(O.filter(e=>e!=f),
(e,t)=>Qe(e)-Qe(t))[0]||null,D=M||f,L=r.slug+"@"+f,P=r.slug+"@"+D+"#2",q=u+" "+E+" on "+f,I=u+" "+($[2]||E)+" on "+D,R=[$[1]+" "+q+" ("+L+")","Add "+I+" ("+P+")"],F="OTC Marketplace"==S?"quote filled":
"Insurance"==S?"cover held":"Governance Incentives"==S?"delegate+vote wkly":Xe[x]||Xe.Other,B={Basis:5e3,Derivatives:5e3,Staking:8400}[x]||8e3,z=null==h?"age?":s(h/365)+"y",N=_(r)?"7d?":"7d "+
(r.change_7d>=0?"+":"")+s(r.change_7d)+"%",W=u+": $"+s(d/1e6)+"M, "+N+", "+z+", "+f+".",Y="",G="implied $"+g(a||0),Q=O,H=M,V=e(Q),X=V>1?"via "+f+" ("+Q.slice(0,3).join("+")+(V>3?"+"+(V-3):"")+
")":"1ch "+f,Z=_(r)?"7d?":r.change_7d<=-10?"falling: halve":r.change_7d>=10?"rising":"flat",J=U(r),ee=de(t.all.filter(e=>U(e)==J),(e,t)=>t.tvl_usd-e.tvl_usd),te=ee.findIndex(e=>e.slug==r.slug)+
1,se=de([ee[te-2],ee[te]].filter(Boolean),(e,t)=>o(e.tvl_usd-d)-o(t.tvl_usd-d))[0],re=ee.filter(e=>e.listed_at&&"aside"!=t.lanes[e.slug].lane),ne=e(re)?y(e(re.filter(T))/e(re)):0,oe=e=>"$"+s(e*d/1e6)+
"M",ae=_(r)?.75:r.change_7d<=-10?.85:r.change_7d>=10?.7:.75,le=oe(ae),ie=(oe(ae+.15),new Date(Date.parse(t.asOf)+864e5*v).toISOString().slice(0,10)),ce=n(B*(null!=r.change_7d&&r.change_7d<=-10?.3:
.6)),ue=B-ce,fe=je.ticket,pe="SECOND SURFACE",ge=te<=3?30:20,me=B*ge,he=ne>=50&&d>=5e7?"strong":ne>=25?"mid":"weak",_e=(100*B/d).toFixed(3),be=ne<25?2:1,ve=ne<25?1:2,we=[["SETUP",(f+" $"+m(p)+
"/tx; "+(t.watch.has(r.slug)?"watchlist":d>=5e7?"off-list":"early")+"; "+X+"; $10 test "+L+"; exp "+ie+"; D1 verify defillama.com/protocol/"+r.slug+": slug+chain+TVL>=$"+g(me)+" else abort").slice(0,
600),0,1],["QUALIFY",S+": "+R[0]+"; "+$[3].replace(/#(\w)/g,(e,t)=>({p:"$"+g(me),c:"$"+g(n(.25*B)),a:"$"+g(B),h:b}[t]))+"; $"+g(B)+" ($"+g(ce)+" d1+$"+g(ue)+" d3); "+Z+("Dexs"==x?"; abort if swap >30bps":
"")+"; "+_e+"% TVL; "+F+"; guard>=$"+g(me)+" ("+ge+"x) abort; odds "+y(i)+"%"+Y,be,2],["AUDIT",("Audit d"+ve+" age"+h+"d cat#"+te+"/"+e(ee)+" ("+ne+"%); exit<"+le+(ne>=50?" Freq pts":ne>=25?
" Mid APR":" Rare APR")+"; peer "+(se?se.slug+" $"+s(se.tvl_usd/1e6)+"M":"none")+(s=>{const r=Math.round(100*e(t.all.filter(e=>(e.chains||[]).includes(f)&&e.tvl_usd<d))/Math.max(1,s));return"; route "+
f+" p"+r+" (n="+s+") guard "+ge+"x fb "+D})(e(t.all.filter(e=>(e.chains||[]).includes(f))))).slice(0,600),ve,0],[pe,R[1]+"; $"+g(fe-B)+" reserve $"+m(Qe(D))+"/tx on "+D+" ("+V+"ch listed"+(H&&
Qe(H)>4*p?"; gas x"+s(Qe(H)/p)+" — delayed":"")+(H?")":"; same chain)"),H&&Qe(H)>4*p?7:3,2,null,H?Qe(D):p],["TRACK","Log "+L+(p>=1?" biwklyx6":" wklyx12")+"; d21"+(se?"; peer "+se.slug+" "+s((d-se.tvl_usd)/1e6)+
"M":""),p>=1?14:7,0],["CADENCE","Repeat "+(_(r)||Math.abs(r.change_7d)<10?"wk3,5,7,9,11":r.change_7d>=10?"wk2,4,6,8,10":"wk4,6,8,10,12")+" to $"+g(B)+" "+q+"; tr2 $"+g(n(B*i))+" at odds "+y(i)+
"%; keep "+F+" ("+_e+"%)",14,10],["HOLD","Hold "+b+"d; odds "+y(i)+"%"+Y+"; lock d"+(i>=.6?v-14:v),21,1],["SNAPSHOT LOG","Snap "+L+" d"+k+"-"+(k+14),k,0],["CLAIM","Claim "+L+" wkly d"+(v-14)+
" x3 "+G+" @"+y(i)+"%; sell",v-14,6],["EXIT","Unwind "+q+" <$5/h/TVL<"+le+"; "+G+"; revoke "+ie,C,2]],[ye,ke]=et(r,i,a,x,d,0,0,B,me,0,le,q,0,H,p,D,f);e(ke)&&(we[0][1]+="; deferred "+ke.join("+"));
const Ae=e(ye),Ce=ye.map(e=>e[0].split(" ")[0].toLowerCase());for(const e of ye)we.push([e[0],e[2],e[3],e[4]||0,20,"REBALANCE"==e[0]?l(p,Qe(D)):void 0]);we.sort((e,t)=>e[2]-t[2]);const xe={Dexs:
5,Derivatives:3,Basis:3,Prediction:25,Chain:5}[x]||{[He]:5,Options:3,"OTC Marketplace":10}[S]||0,Se="Lending"==x?{frac:.25,rate:.05,label:"borrow"}:"CDP"==x?{frac:.4,rate:.02,label:"stab"}:S==He?
{frac:.5,rate:.06,label:"borrow"}:null,$e={Dexs:[40,"IL"],Staking:[15,"slash"],Lending:[10,"baddebt"],Derivatives:[15,"funding"],Prediction:[20,"resol"],Chain:[10,"bridge"]}[x]||("OTC Marketplace"==S?
[15,"escrow"]:null);let Ee=0,Oe=0,Me=0,De=0;const Le="Chain"==x||"Bridge"==S;let Pe=0,qe=0;const Ie=we.map((t,s)=>{const r=(e=>{const t="QUALIFY"==e;let s=0,r=0;const n=[],o=(Le&&"SETUP"==e)+
(H&&e==pe)+("EXIT"==e?+Le+(H?1:0):0);if(o&&(s+=2.5*o,Ee+=2.5*o,n.push("bridge $"+m(2.5*o))),xe&&(t||"CADENCE"==e||"Prediction"!=x&&"EXIT"==e)){const t="CADENCE"==e?5:1,s=xe*t*B/1e4;r+=s,Oe+=s,
n.push("slip "+xe+"bps"+(t>1?"x5":"")+" $"+m(s))}if(Se&&t){const e=Se.frac*fe*Se.rate*b/365;r+=e,Me+=e,n.push(Se.label+" "+y(Se.rate)+"% $"+m(e))}if($e&&t){const e=$e[0]*fe/1e4;r+=e,De+=e,n.push($e[1]+
" hc "+$e[0]+"bps $"+m(e))}return{flat:s,ex:r,pt:n,bg:o}})(t[0]);Pe+=w(r.ex)+r.flat;const n=t[3]*(t[5]??p);qe+=n;const o=w(n+r.flat+r.ex),a="$"+m(o)+(e(r.pt)?" (gas $"+m(n)+"+"+r.pt.join("+")+
")":" gas"),l=null!=t[4]?t[4]:"TRACK"==t[0]?120-15*Ae:"SNAPSHOT LOG"==t[0]?50-5*Ae:"AUDIT"==t[0]?20:10+5*t[3]+5*r.bg,i=t[1]+". "+l+"min, "+t[3]+"tx, "+a+".";return{tag:t[0],action:i,text:W+" Day "+
t[2]+" · "+i,day:t[2],minutes:l,tx:t[3],cost:o}});let Re=0;for(const e of Ie)Re+=e.minutes;const Te=w(qe),Fe=w(Pe),Be=w(Te+Fe),ze={steps:Ie,fees:Be,alloc:B,capital:B,days:v,lock_days:v,lock_hours:
24*v,gas_fees:Te,extra_fees:Fe,bridge_fees:w(Ee),slip_fees:w(Oe),borrow_fees:w(Me),risk_fees:w(De),minutes:Re,hours:w(Re/60),exec:{ch:f,gas:m(p),cr:te,cn:e(ee),crate:ne,nc:V,pm:me,exp:ie,cf:
he}},Ke=st({tvl:d,implied:a||0,odds:i,range_lo:c,p12:pz},ze,je),Ue={};for(const e of Ie)Ue[e.tag]=e;"Skip"==Ke.verdict&&(Ue.QUALIFY.action="SKIP $10k: "+Ue.QUALIFY.action,Ue.QUALIFY.text=W+" Day "+
Ue.QUALIFY.day+" · "+Ue.QUALIFY.action);const Ne=(e,t)=>{e.text+=t,e.action+=t};Ne(Ue.SETUP," Shape "+e(Ie)+" ("+(Ae?"core+"+Ce.join("+"):"core")+")");const We=(Be+Ke.carry+je.farmRate*ze.hours)/v,
Ye=We/B*1e4;ze.exec.sf=q,ze.exec.pc=w(Ye),Ne(Ue.AUDIT," Pace >=$"+m(We)+"/d "+q),"Marginal"==Ke.verdict&&Ne(Ue.QUALIFY,(Ke.net_per_hour>=25?" Near $"+m(Ke.net_per_hour)+"/h; blocked "+(i<.6?
"odds "+y(i)+"% <60%":Ke.timing<=0?"timing $"+m(Ke.timing)+"/h ≤0":"P25 $"+m(Ke.nph_lo)+"/h")+" ("+Ke.stress_cells+"/6)":" Near: $"+m(Ke.net_per_hour)+"/h gap $"+m(25-Ke.net_per_hour)+" (P25 $"+
m(Ke.nph_lo)+"/h, "+Ke.stress_cells+"/6)")+(null==Ke.req_ticket?"no ticket; add "+P+" if odds>=60% d21":"req $"+g(Ke.req_ticket)+" clears: $"+g(ce)+" d1 + $"+g(ue)+" d3 "+P+" d21")),"Farm"==Ke.verdict&&
Ne(Ue.QUALIFY," Clears gates (req $"+g(Ke.req_ticket)+", P25 $"+m(Ke.nph_lo)+"/h, "+Ke.stress_cells+"/6)");const Ge=" Abort <$"+m(Ke.slice/v)+"/d d21";return Ne(Ue.TRACK,Ge),Ne(Ue.CADENCE,Ge),
Ne(Ue.CLAIM," R$"+n(Ke.slice)+" slice @7.5% ($"+n(Ke.slice/l(i,.01))+", P25 $"+n((c||0)*je.drop*Ke.sh)+"). Net $"+g(Ke.net)+" ($"+m(Ke.net_per_hour)+"/h); yield=slice (no APR field)"),Ne(Ue.AUDIT,
" BE"+(null==Ke.pays_from?"n/a":A(Ke.pays_from)+"%")+"."),Ne(Ue.EXIT," "+(null==Ke.req_ticket?"None ≤$1M clears.":"$"+g(Ke.req_ticket)+" clears all gates.")),ze}
// -- NET/HOUR + AUDIT + COMPS
function st(e,t,s){const r=t.capital||s.ticket,n=s.kappa*e.tvl,o=s.tbill*s.weeks/52,a=t.fees,l=t.hours,c=e.implied,u=e.range_lo,d=(t.alloc||r)/r,f=e=>e*(1-3*(1-d)/84),p=f(r)/(f(r)+n),g=c*s.drop*p,
m=r*o,h=t.gas_fees,_=t.extra_fees||0,b=e=>h+_*e/1e4,v=w(w(g)-a-w(m)),y=v/l,k=null==u?null:.05*u*p-a,A=null==e.odds||e.odds>=.6,C=null==k||k>0,pz=e.p12,Tm=null==pz||(g*pz-a-m)/l>0,S=y>=s.farmRate&&
A&&C&&Tm?"Farm":v>0?"Marginal":"Skip",$=c*p,E=$>0?x((a+m)/$):null,O=$>0?x((a+m+s.farmRate*l)/$):null,M=((e,t,s)=>{if(e(t))return t;for(;s<1e6&&!e(s);)t=s,s=i(1e6,1.15*s);if(!e(s))return null;
for(let r=0;r<40;r++){const r=(t+s)/2;e(r)?s=r:t=r}return Math.ceil(s)})(e=>{const t=(e=>c*s.drop*f(e)/(f(e)+n)-b(e)-e*o)(e),r=null==u?1:.05*u*f(e)/(f(e)+n)-b(e);return t/l>=s.farmRate&&A&&r>0&&
(null==pz||(c*s.drop*f(e)/(f(e)+n)*pz-b(e)-e*o)/l>0)},100,115);let D=0,L=null;if(null!=u){L=w(w(u*s.drop*p)-a-w(m));for(const e of[.02,.05,.1])for(const t of[u,c])t*e*p-a-m>0&&D++}const P="Farm"==S&&
null!=L&&w(.02*e.range_lo*p)-t.fees-w(m)>0&&D>=5;return{slice:w(g),sh:p,carry:w(m),net:v,net_per_hour:w(y),net_per_lockhour:w(v/(t.lock_hours||24*l)),verdict:S,pays_from:E,clears_from:O,req_ticket:
M,nph_lo:null==L?null:w(L/t.hours),robust:P,stress_cells:D,timing:w((g*(pz||0)-a-m)/l)}}
function rt(t,s,r,o,i,c,u,d){const f=[],p=(e,t,s,r)=>f.push({step:e,field:t,mult:s,usd:r}),g=a(r.w[0]),m=a(r.w[1]*W(s));p("TVL","tvl_usd @"+t.asOf,null,s.tvl_usd),p("Base",e(t.cm)+" comps",x(g),
n(s.tvl_usd*g)),p("Size",C(r.w[1])+"xln $"+n(s.tvl_usd/1e6)+"M/100M",x(m),n(s.tvl_usd*g*m));let h=s.tvl_usd*g*m;const _=ee(t,s),b={growthcap:Q(t,s),age:_,ageyoung:l(0,-_),chn:te(s)},v=e=>o.ladder.find(t=>t.id==e)||
{},k=e=>v(e).term||e,A=e=>" LOO "+(null==e.loo_from?"n/a":"x"+e.loo_from+"->x"+e.loo)+" WF "+(null==e.wf_from?"n/a":"x"+e.wf_from+"->x"+e.wf);for(const e of ne){const t=v(e),s=ae(r.terms,e),
l=s>=0?r.w[s]:0,i="c"+x(l)+" λ"+(o.lambdas[e]||"-")+A(t)+" s"+(null==t.sign?"n/a":y(t.sign)+"%");if(De(r.terms,e)){const t=a(l*b[e]);h*=t,p(k(e),i,x(t),n(h))}else p(k(e)+" · not kept",i,1,n(h))}
if(De(r.terms,"cat")){const t=r.catKeys.indexOf(U(s)),l=t>=0?r.w[2+e(ne.filter(e=>De(r.terms,e)))+t]:0,i=v("cat"),c=a(l);h*=c,p("Cat ridge",U(s)+" mult x"+C(c)+" λ"+(o.lambdas.cat||128)+A(i)+
" s"+(null==i.sign?"n/a":y(i.sign)+"%"),x(c),n(h))}return p("Launch","TVLxmult",null,w(c)),p("Odds","Platt",x(i),null),p("Implied",w(c)+" x "+x(i),null,u),f}
function nt(e,t,s){return de(e.cm,(e,s)=>o(c(e.tvl_usd/t.tvl_usd))-o(c(s.tvl_usd/t.tvl_usd))||S(e,s)).slice(0,5).map(t=>({name:t.name,tvl:t.tvl_usd,ratio:x(t.mcap_usd/t.tvl_usd),fit_said:n(t.tvl_usd*a(ie(e,
s,t)))}))}
function ot(t,s,r){const o=ve(t,s,r.terms,r.famKeys,r.catKeys,r.m),l=[];let i=1;const c=(e,t)=>{l.push({term:e,input:t,mult:C(a(r.w[i]*o[i]))}),i++},u=j(t,s),d=Z(t,s),f=J(t,s),p=r.terms;De(p,
"age")&&c("Age",null==u?"[P25-P75] "+w(d[0]/365)+"-"+w(d[1]/365)+"y, c "+w(V(t,s)/365)+"y":w(u/365)+"y"),De(p,"age2")&&c("Age2","(ln y)^2"),De(p,"ageyoung")&&c("U1y hinge","max(0,-ln y)");for(const[e,
t,s,n]of[["fam",r.famKeys,"Family ","ridge 16"],["cat",r.catKeys,"Category ","ridge 32"]])if(De(p,e))for(const e of t)c(s+e,n);return De(p,"size")&&c("Size","$"+n(s.tvl_usd/1e6)+"M"),De(p,"growth")&&
c("Growth",_(s)?"[P25-P75] "+w(f[0])+"-"+w(f[1])+"%, c "+w(t.famGrowth[K(s)]??0)+"%":w(s.change_7d)+"% obs"),De(p,"chn")&&c("Chains",e(s.chains||[])+" chains"),De(p,"catshare")&&c("Share",U(s)),
De(p,"relsize")&&c("Rel. size",U(s)),De(p,"size2")&&c("Size2","(ln $)^2"),De(p,"offlist")&&c("Off-list",k(t,s)?"off-list >=$50M":"watchlist/early"),De(p,"offsize")&&c("Off-list x size","off-list x ln size"),
l.unshift({term:"Base rate",input:e(t.pr)+" peers",mult:C(a(r.w[0]))}),l}var at=(e,t)=>n(e*t);
// -- BOARD ASSEMBLY: lt() ranks/verdicts
function lt(t,s,r,c,u,d,p){const h=t._tm||(t._tm=ft(t)),b=new Map;for(const e of t.all){const t=(e.symbol||"").toUpperCase();t&&b.set(t,[...b.get(t)||[],e.slug])}const v=t.pr,y=$e(v),C=t.ranked.map(o=>{
const g=o.tvl_usd*a(ie(t,s,o)),m=y.has(o.slug)?Ee(t,v,c,o):c,A=x(Oe(t,m,o)),C=at(g,A),S=t.aCh,$=x(Oe(t,m,f({},o,{change_7d:(o.change_7d||0)+5}))),E=S[o.slug],O=null==E?V(t,o):E,M=x(Oe(f({},t,
{growthOv:{},aCh:f({},S,{[o.slug]:O+365})}),m,o)),D=null==E?Z(t,o):null,L=_(o)?J(t,o):null;let P=A,q=A;if(D||L)for(const e of D||[E])for(const s of L||[o.change_7d]){const r=Oe(f({},t,{growthOv:
{},aCh:f({},S,{[o.slug]:e})}),m,f({},o,{change_7d:s}));P=i(P,r),q=l(q,r)}const I=d.oddsQ[o.slug],R=D||L?{q10:i(I.q10,P),q25:i(I.q25,P),q75:l(I.q75,q),q90:l(I.q90,q)}:I,T=D||L?q-P+1.25:1,B=n(g*a(-u.q75*T)*R.q25),
P12=x(h.p12(S[o.slug]??V(t,o))),z=tt(t,o,C,A,B,P12),K=st({tvl:o.tvl_usd,implied:C,odds:A,range_lo:B,p12:P12},z,p||je),U=t.watch.has(o.slug);return{slug:o.slug,p12:P12,collision:o.name.split(/[^A-Za-z0-9]+/).map(e=>e.toUpperCase()).find(t=>e(t)>=3&&
b.get(t)?.some(e=>e!=o.slug))||null,name:o.name,category:o.category,chains:o.chains||[],tvl:o.tvl_usd,change_7d:o.change_7d,age_days:S[o.slug],age_src:o.listed_at||null,imp:((null==E?"age":"")+
(_(o)?" growth":"")).trim(),imp_lo:x(P),imp_hi:x(q),age_iv:D?[w(D[0]/365),w(D[1]/365)]:null,gr_iv:L?[w(L[0]),w(L[1])]:null,watchlist:U,token_status:F(o),tier:U?"Watchlist":k(t,o)?"Off-list ≥$50M":
"Early",launch_value:w(g),odds:A,odds_basis:y.has(o.slug)?"LOO":"full-fit",odds_detail:{contribs:ot(t,o,m)},implied:C,range_lo:B,range_hi:n(g*a(-u.q25*T)*R.q75),range_lo90:n(g*a(-u.q90*T)*R.q10),
range_hi90:n(g*a(-u.q10*T)*R.q90),waterfall:rt(t,o,s,r,A,g,C),farm:z,slice:K.slice,carry:K.carry,net:K.net,net_per_hour:K.net_per_hour,net_per_lockhour:K.net_per_lockhour,verdict:K.verdict,pays_from:
K.pays_from,clears_from:K.clears_from,req_ticket:K.req_ticket,nph_lo:K.nph_lo,robust:K.robust,stress_cells:K.stress_cells,timing:K.timing,peers:nt(t,o,s),sens_growth:$,sens_age:M,odds_strict:
(t.oddsStrict||{})[o.slug]??null,odds_noage:(t.oddsNoAge||{})[o.slug]??null}});C.sort((e,t)=>t.implied-e.implied||S(e,t));const $=e=>C.slice().sort((t,s)=>s.launch_value*e(s)-t.launch_value*e(t)||
S(t,s));$(e=>e.odds_strict||e.odds).forEach((e,t)=>e.rs=t+1),$(e=>e.odds_noage??e.odds).forEach((e,t)=>e.rna=t+1);const E=e=>(e<0?"-$":"$")+g(o(n(e)));return C.forEach((e,t)=>{const s=E(e.slice),
r=E(e.net),n=E(e.farm.fees),o=E(e.net_per_hour);e.rank=t+1;const a=d.rankRange[e.slug]||{lo:e.rank,hi:e.rank};e.rank_lo=a.lo,e.rank_hi=a.hi,"Farm"==e.verdict?e.verdict_reason="FARM net "+r+" = drop "+
s+" - fees "+n+" - carry "+E(e.carry)+"; "+o+"/h base, timing $"+m(e.timing)+"/h>0, $"+m(e.net_per_lockhour)+"/lock-h ("+e.farm.lock_days+"d)."+(e.robust?" Robust "+E(e.nph_lo)+"/h, "+e.stress_cells+
"/6.":""):"Marginal"==e.verdict?e.verdict_reason="MARGINAL "+(e.net_per_hour<25?r+", "+o+"/h < $25/h; clears "+(null==e.clears_from?"n/a":A(e.clears_from)+"%")+(null==e.req_ticket?".":" or $"+
g(e.req_ticket)+"."):e.odds<.6?o+"/h; odds "+A(e.odds)+"% < 60%; watch.":e.timing<=0?o+"/h base; timing $"+m(e.timing)+"/h ≤0 base-only, not Farm.":o+"/h, odds "+A(e.odds)+"%, P25@5% < "+n+" fees; watch."):
e.verdict_reason="SKIP net "+r+" = drop "+s+" - fees "+n+" - carry "+E(e.carry)+"; "+o+"/h."+(null==e.req_ticket?" No ticket ≤$1M.":" $"+g(e.req_ticket)+" clears.")}),C}const it={CLAIM:"P25 $",
AUDIT:" BE",EXIT:"clears",TRACK:"Abort <$",CADENCE:"Abort <$"};
function ct(t){return t.cost>=0&&t.minutes>0&&e(t.text)>=20&&e(t.text)<=600&&t.text.includes(t.action)&&(!it[t.tag]||t.action.includes(it[t.tag]))}
function ut(e){return e.all.map(t=>{const s=e.lanes[t.slug];return{slug:t.slug,name:t.name,category:t.category,tvl:t.tvl_usd,lane:s.lane,reason:s.reason}})}
// -- CONTEXT/FITS/CHECKS: dt()
function dt(t){const s=function(e){const t=de(e.protocols,S),s=new Set(e.watchlist||[]),r={};for(const n of t){let t,o;const a=z(n);s.has(n.slug)&&!T(n)?(t="ranked",o="Watchlist"):T(n)?b(n)?
(t="priced",o=a?"Traded prod":"Traded"):(t="token",o="Recorded"):a?(t="aside",o="Aside: "+a):(t="ranked",o=s.has(n.slug)?"Watchlist":n.tvl_usd>=e.floor_usd?"Off-list":"Early"),r[n.slug]={lane:
t,reason:o}}const n=t.filter(e=>b(e)&&!q[e.category]&&!(e=>{const t=z(e);return t&&!t.startsWith("product")})(e)),o=t.filter(e=>"aside"!=r[e.slug].lane&&e.listed_at),a=t.filter(e=>"ranked"==r[e.slug].lane),
l={};for(const s of t)l[s.slug]=M(e.as_of,s.listed_at);const i=$(p(l).filter(e=>null!=e)),c={},u={},d={},f={};for(const e of t){const t=K(e);null!=l[e.slug]&&(c[t]=c[t]||[]).push(l[e.slug]),
_(e)||(u[t]=u[t]||[]).push(e.change_7d)}const g=e=>{const t=de(e,Me);return[O(t,.25),O(t,.75)]},m=g(p(l).filter(e=>null!=e)),h=g(t.filter(e=>!_(e)).map(e=>e.change_7d));for(const e in c)d[e]=g(c[e]);
for(const e in u)f[e]=g(u[e]);return[c,u].forEach(e=>{for(const t in e)e[t]=$(e[t])}),{asOf:e.as_of,all:t,watch:s,lanes:r,cm:n,pr:o,ranked:a,floor:e.floor_usd,aCh:l,mdnAgeDays:i,famAge:c,famGrowth:
u,famAgeI:d,famGrowthI:f,ageI0:m,grI0:h}}(t),r=function(t){const s=t.cm,r=ce(s.map((e,t)=>$(s.filter((e,s)=>s!=t).map(Le))-Y(e))),n=de(s.filter(Pe),fe),o=[];for(let t=30;t<e(n);t++)o.push($(n.slice(0,
t).map(Le))-Y(n[t]));const a=ce(o),l=[{term:"Flat median",loo:C(r),wf:C(a),kept:!0,verdict:"baseline"}];let i=[],c={},d=null,p=pe(t,s,i,c,d),g=ge(t,s,i,c,d);l.push({term:"Size curve",loo:C(p.miss),
wf:C(g.miss),loo_from:C(r),wf_from:C(a),kept:!0});const m=[128,512,2048],h="huber:Huber:1;cat:Category:32,64,128;growthcap:Growth;age:Age;ageyoung:U1y hinge;chn:Chains".split(";").map(e=>{const[t,
s,r]=e.split(":");return{id:t,label:s,grid:r?r.split(",").map(Number):m}});l[1].sign=me(t,s,[],{},null,"size");const _=(e,t)=>Math.sqrt(e.miss*t.miss),b=(e,t,s,r,n,o)=>l.push({term:e,id:t,loo:
C(s.miss),wf:C(r.miss),loo_from:C(p.miss),wf_from:C(g.miss),kept:n,sign:o});let v=_(p,g);for(const r of h){let n=null;const o=i.concat([r.id]);for(const e of r.grid){const a=f({},c,{[r.id]:e}
),l=pe(t,s,o,a,d),i=ge(t,s,o,a,d),u=_(l,i);(!n||u<n.score)&&(n={lam:e,loo:l,wf:i,score:u})}const a=n.loo.miss<p.miss&&n.wf.miss<g.miss,l=1-n.score/v;let m=null;if("cat"!=r.id&&(m=me(t,s,o,f({
},c,{[r.id]:n.lam}),d,r.id)),a&&l>=.02&&"cat"==r.id){const r=f({},c,{cat:n.lam}),a=s.map(U),l=be(he);let i=0;for(let c=0;c<16;c++){const c=a.slice();for(let t=e(c)-1;t>0;t--){const e=u(l()*(t+
1));[c[t],c[e]]=[c[e],c[t]]}const p=s.map((e,t)=>f({},e,{category:c[t]}));pe(t,p,o,r,d),ge(t,p,o,r,d).miss<n.wf.miss&&i++}m=w(1-i/16)}const h=a&&l>=.02&&(null==m||m>=.9);b(r.label,r.id,n.loo,
n.wf,h,m),h&&(i=i.concat([r.id]),c[r.id]=n.lam,p=n.loo,g=n.wf,v=n.score)}{const e=pe(t,s,i,c,16),r=ge(t,s,i,c,16),n=_(e,r),o=e.miss<p.miss&&r.miss<g.miss&&1-n/v>=.02;b("+ Pooling","pp",e,r,o,
null),o&&(d=16,p=e,g=r,v=n)}return{use:i,lambdas:c,ppK:d,ladder:l,looErrs:p.errs,wfErrs:g.errs}}(s),o=function(t){const s=Ke(t,[]),r=Ue(t,[]),n=(e,t,s,r,n)=>o.push({term:e,id:t,b10:x(s.brier),
auc10:x(s.auc),bwf:x(r.brier),aucwf:x(r.auc),kept:n}),o=[];n("Base rate",null,s,r,!0);let a=[],l=s,c=r;const f="Age|age;Age2|age2;Family|fam;Size|size;Growth 7d|growth;Share|catshare;Rel. size|relsize;Size2|size2;Chains|chn;Category|cat;U1y hinge|ageyoung".split(";").map(e=>e.split("|"));
for(const[e,s]of f){const r=a.concat([s]),i=Ke(t,r),u=Ue(t,r),f=xe(t,t.pr,r),p=we(r,f.famKeys,f.catKeys),g=p[s],m=p[s+"#"],h=null!=g?[g,g+1]:m;let _=0;for(let e=h[0];e<h[1];e++)_+=i.fw.reduce((t,
s)=>t+(d(s[e])==d(f.w[e])),0)/10;const b=_/(h[1]-h[0]),v=i.brier<l.brier&&u.brier<c.brier&&(l.brier-i.brier)/l.brier+(c.brier-u.brier)/c.brier>=.02&&b>=.9;n(e,s,i,u,v),o.at(-1).sign=w(b),v&&
(a=r,l=i,c=u)}const p=Ke(t,a),g=Ue(t,a),m=Ne(p.logits,p.y),h=xe(t,t.pr,a);h.cal=m,h.auc10=p.auc,h.aucwf=g.auc,h.oof={},p.sl.forEach((e,t)=>h.oof[e]=p.logits[t]);const _=p.logits.map(e=>We(e,
m)),{bins:y,...k}=function(t,s){const r=e(s),n=qe(s)/r;let o=0,a=0;const l=[];for(let c=0;c<10;c++){const d=t.map((e,t)=>t).filter(e=>i(9,u(10*t[e]))==c),f=e(d)?Ie(d,e=>t[e]):null,p=e(d)?Ie(d,
e=>s[e]):null;l.push({bin:c,n:e(d),pred:f&&C(f),obs:p&&C(p)}),e(d)&&(o+=e(d)/r*(f-p)*(f-p),a+=e(d)/r*(p-n)*(p-n))}return{reliability:x(o),resolution:x(a),uncertainty:x(n*(1-n)),brier:x(o-a+n*(1-n)),
bins:l}}(_,p.y),b=Re(function(e,t){const s=new Map(de(e.pr,S).map((e,t)=>[e.slug,t%10])),r=t.sl.map(e=>s.get(e)),n=[];if(r.some(e=>null==e))throw Error("Missing OOF slug");for(let e=0;e<10;e++){
const s=Ne(t.logits.filter((t,s)=>r[s]!=e),t.y.filter((t,s)=>r[s]!=e));t.logits.forEach((t,o)=>{r[o]==e&&(n[o]=We(t,s))})}return n}(t,p),p.y),v=Re(g.logits.map(e=>We(e,m)),g.y);return h.brier_decomp=k,
h.brier_bins=y,h.cal_b10=b,h.cal_bwf=v,{ladder:o,use:a,fit:h,tf:p,wf:g}}(s),l=le(s,s.cm,r.use,r.lambdas,r.ppK),c=o.fit,g=E(de(r.looErrs,Me)),m=function(t,s,r,o,l){const i=be(he),c=e=>u(i()*e),
d={},p={},g=t.ranked,m=t.cm,h=t.pr;for(const e of g.concat(m))p[e.slug]=[];for(const e of g)d[e.slug]=[];H(t);const b=g.concat(m).filter(e=>_(e)),v=g.concat(m).filter(e=>null==j(t,e)),w=e(m),
y=e(h);for(let e=0;e<200;e++){const e=m.map(()=>m[c(w)]),n=h.map(()=>h[c(y)]),u=f({},t,{mdnAgeDays:$(n.map(e=>j(t,e)).filter(e=>null!=e)),growthOv:{},ageOv:{}}),_=e=>e[0]+i()*(e[1]-e[0]);for(const e of b)u.growthOv[e.slug]=_(J(u,
e));for(const e of v)u.ageOv[e.slug]=_(Z(u,e));const k=le(u,e,s.use,s.lambdas,s.ppK,o.w),A=xe(u,n,r.use,l.w);A.cal=l.cal,g.map(e=>{const t=Oe(u,A,e);return p[e.slug].push(t),{slug:e.slug,v:e.tvl_usd*a(ie(u,
k,e))*t}}).sort((e,t)=>t.v-e.v||S(e,t)).forEach((e,t)=>{d[e.slug].push(t+1)});for(const e of m)p[e.slug].push(Oe(u,A,e))}const k={},A={};for(const e of g){const t=de(d[e.slug],Me);k[e.slug]={
lo:n(O(t,.05)),hi:n(O(t,.95))}}for(const e in p){const t=de(p[e],Me);A[e]=E(t)}return{rankRange:k,oddsQ:A}}(s,r,o,l,c);return{ctx:s,vs:r,os:o,vfit:l,ofit:c,bd:g,boot:m}}
function ft(t){let s=e=>Date.parse(e?.listed_at),r=t.all.filter(e=>e.listed_at).sort((e,t)=>s(e)-s(t)),n=[0,6,12,18,24,36,60,1e9],o=n.slice(1,7),a=[0,...o,120],l=(e,r=n.slice(1).map((e,t)=>[t,
t,0,0]))=>{for(let o of e){let e=r[n.findIndex(e=>e>(Date.parse(t.asOf)-s(o))/864e5/30.44)-1];e&&(e[2]+=+T(o),e[3]++)}return r},i=(t,s=[],r=Array(6).fill(0),n)=>{for(let r of l(t))if(r[3])for(s.push(r);
e(s)>1&&(n=s.at(-2))[2]/n[3]>r[2]/r[3];r=n)s.pop(),n[1]=r[1],n[2]+=r[2],n[3]+=r[3];for(let[e,t,n,o]of s)r.fill(n/o,e,t+1);return r.map((e,t)=>r[t]=Math.max(e,r[t-1]||0))},c=(e,t,s=a.findIndex(e=>e>=t),
r=[0,...e,e[5]],n=r[s-1])=>s<0?e[5]:s?n+(r[s]-n)*(t-a[s-1])/(a[s]-a[s-1]):0,u=e(r),d=(s(r[u-1>>1])+s(r[u>>1]))/2,f=r.filter(e=>s(e)>d),p=i(r.filter(e=>s(e)<=d)),g=i(r),m=0,h=0;for(let[e,,t,s]of l(f))s&&
(m+=Math.abs(s*c(p,(n[e]+n[e+1])/2)-t),h+=s);return{n:u,edges:o,F:g,p12:e=>{let t=e/30.44,s=c(g,t);return Math.max(0,Math.min(.95,s>=1?0:(c(g,t+12)-s)/(1-s)))},bt:{mae:x(m/(h||1)),n:e(f)}}}return{
buildRadar:function(t){const{ctx:s,vs:r,os:n,vfit:o,ofit:i,bd:c,boot:u}=dt(t),f=lt(s,o,r,i,c,u),m=e=>{const t=Oe(s,i,e),r=u.oddsQ[e.slug];return[r.q25,r.q75,r.q10,r.q90].map(e=>e/t)},h=s.cm.map(m),
_=de(s.cm.filter(Pe),fe).slice(30).map(m),b={ranked:0,priced:0,token:0,aside:0};for(const e of s.all)b[s.lanes[e.slug].lane]++;const v={Farm:0,Marginal:0,Skip:0};let k=f.find(e=>"Farm"==e.verdict)||
f[0];for(const e of f)v[e.verdict]++,"Farm"==e.verdict&&e.net_per_hour>k.net_per_hour&&(k=e);const A=function(e,t,s){const r=ce(t.looErrs),n=ce(t.wfErrs);let o=0,a=0;for(let l=1;l<=10;l++){const i=t.use.concat(["noise"]);
i.noiseSeed=l;const c=pe(e,e.cm,i,t.lambdas,t.ppK),u=ge(e,e.cm,i,t.lambdas,t.ppK);c.miss<r&&u.miss<n&&1-Math.sqrt(c.miss*u.miss/(r*n))>=.02&&me(e,e.cm,i,t.lambdas,t.ppK,"noise")>=.9&&o++;const d=s.use.concat(["noise"]);
d.noiseSeed=l;const f=Ke(e,d).brier,p=Ue(e,d).brier;f<s.tf.brier&&p<s.wf.brier&&(s.tf.brier-f)/s.tf.brier+(s.wf.brier-p)/s.wf.brier>=.02&&a++}return{vKept:o,oKept:a}}(s,r,n),S=f.filter(e=>e.imp),
E=f.filter(e=>!e.imp),O=f.slice(0,10).map(e=>e.slug),M=e=>e.range_hi/l(1,e.range_lo),D={imp_n:e(S),imp_top10:e(S.filter(e=>e.rank<=10)),noimp_overlap:e(E.slice(0,10).filter(e=>O.includes(e.slug))),
imp_width_med:C($(S.map(e=>e.imp_hi-e.imp_lo))),band_imp:w($(S.map(M))),band_obs:w($(E.map(M)))},L=(s._tm=s._tm||ft(s),{version:"radar-8",as_of:s.asOf,scanned:e(s.all),watchlist:(t.watchlist||
[]).slice(),lane_counts:b,lane_detail:N(s),comps_n:e(s.cm),peers_n:e(s.pr),rows:f,timing:{n:s._tm.n,edges:s._tm.edges,F:s._tm.F.map(x),bt:s._tm.bt},collisions:f.filter(e=>e.collision).map(e=>({
slug:e.slug,sym:e.collision})),ledger:ut(s),value_ladder:r.ladder,odds_ladder:n.ladder,odds_use:n.use.slice(),noise_value_kept:A.vKept,noise_odds_kept:A.oKept,odds_fit:{auc10:x(i.auc10),aucwf:
x(i.aucwf),cal_b10:x(i.cal_b10),cal_bwf:x(i.cal_bwf),brier_decomp:i.brier_decomp},value_fit:{mult100:C(a(o.w[0])),slope:C(o.w[1]),lam_cat:r.lambdas.cat||null},brier_bins:i.brier_bins,range_honesty:
Ye(r.looErrs,r.wfErrs,c,h,_),c2:D,verdict_counts:v,best_farm:k?{name:k.name,net_per_hour:k.net_per_hour}:null,total_implied:qe(f.map(e=>e.implied)),scenario:je,ctx:s});return L.checks=function(t,
s){const r=e(t.watchlist),n=e(s.filter(e=>e.watchlist)),o=new Set(t.ledger.map(e=>e.slug)),a=t.watchlist.every(e=>o.has(e)),l=s.every((e,t)=>e.rank==t+1&&(0==t||s[t-1].implied>=e.implied)),i=qe(s.map(e=>e.implied)),
c=s.every(t=>e(t.farm.steps)>=10&&e(t.farm.steps)<=14&&t.farm.steps.every(ct)&&Math.abs(t.farm.steps.reduce((e,t)=>e+t.cost,0)-t.farm.fees)<=.06&&t.farm.steps.reduce((e,t)=>e+t.minutes,0)==t.farm.minutes),
u=t.value_ladder.every(e=>!e.kept||null==e.id||null==e.sign||e.sign>=.9),d=t.lane_counts,f=qe(p(d))==t.scanned,m=De(t.odds_use,"age")&&De(t.odds_use,"growth")&&t.value_ladder[1].kept&&s.every(e=>e.odds_detail.contribs.some(e=>/age/i.test(e.term))&&
e.odds_detail.contribs.some(e=>/growth/i.test(e.term))),h=t.range_honesty||{},_=h.wf_2575>=.35&&h.wf_2575<=.65&&h.wf_1090>=.65&&h.wf_1090<=.92&&s.every(e=>e.range_lo90<e.range_lo&&e.range_lo<e.implied&&
e.implied<e.range_hi&&e.range_hi<e.range_hi90),b=(e,t,s,r)=>({key:e,ok:t,label:s,value:r});return[b("recompute",l&&i==t.total_implied,"Table","sealed $"+g(i)),b("ranks",l,"Ranks","1-"+e(s)+" mono"),
b("watch",a,"Watch",n+"/"+r+" ranked +"+(r-n)+" live (TAO trades)"),b("ledger",e(t.ledger)==t.scanned,"Ledger",e(t.ledger)+"/"+t.scanned),b("plans",c,"Plans",e(s)+""),b("gate",u,"Gate","≥90%"),
b("noise",t.noise_value_kept+t.noise_odds_kept==0,"Noise",t.noise_value_kept+t.noise_odds_kept+"/20"),b("ranges",_,"Ranges","WF "+y(h.wf_2575)+"/"+y(h.wf_1090)+" v50/80"),b("lanes",f,"Lanes",
d.ranked+"·"+d.token+"·"+d.priced+"·"+d.aside),b("signals",m,"Terms","size+cat")]}(L,f),L},recomputeBoard:function(e,t){const{ctx:s,vs:r,vfit:n,ofit:o,bd:a,boot:l}=dt(e);return lt(s,n,r,o,a,
l,f({},je,t||{}))},tokenOdds:Oe,impliedOf:at,farmPlan:tt,tokenStatus:F,SCENARIO:je}}();"undefined"!=typeof module&&module.exports&&(module.exports=API),"undefined"!=typeof window&&(window.MODEL_API=API);
attachReadableLayer();
