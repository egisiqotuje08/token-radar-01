//Radar
const API=function(){
"use strict"; const e=Math.round,t=Math.abs,n=Math.exp,s=Math.max,r=Math.min,o=Math.log,l=Math.floor,a=Math.sign,i=Object.assign,c=e=>e.toLocaleString("en-US"),u=e=>e.toFixed(2),d=e=>tokenTarget(e),f=e=>null==e.change_7d,g=e=>e.mcap_usd>0; function h(e,t,n){
return s(t,r(n,e)) } function p(t){
return e(100*t)/100 } const m=t=>e(100*t),_=(e,t)=>t.tvl_usd>=e.floor&&!e.watch.has(t.slug),v=e=>(100*e).toFixed(1); function b(t){
return e(1e3*t)/1e3 } function w(t){
return e(1e4*t)/1e4 } function y(e,t){
return e.slug<t.slug?-1:1 } function k(e){
if(!e.length)return 0; const t=se(e,(e,t)=>e-t),n=l(t.length/2); return t.length%2?t[n]:(t[n-1]+t[n])/2 } const A=e=>({
q10:C(e,.1),q25:C(e,.25),q75:C(e,.75),q90:C(e,.9) } ); function C(e,t){
if(!e.length)return 0; const n=h(t,0,1)*(e.length-1),s=l(n),r=Math.ceil(n); return e[s]+(e[r]-e[s])*(n-s) } function x(e,t){
const n=Date.parse(e),s=Date.parse(t); return ce(n)&&ce(s)?l((n-s)/864e5):null } function S(e,t){
let n=2166136261; const s=e+"#"+t; for(let e=0; e<s.length; e++)n=Math.imul(n^s.charCodeAt(e),16777619); return(n>>>0)%2e3/1e3-1 } function E(e,n){
const s=n.length; if(!s)return[]; const r=e.map((e,t)=>e.slice().concat([n[t]])); for(let e=0; e<s; e++){
let n=e; for(let o=e+1; o<s; o++)t(r[o][e])>t(r[n][e])&&(n=o); if(n!==e){
const t=r[e]; r[e]=r[n],r[n]=t } const o=r[e][e]; if(ce(o)&&!(t(o)<1e-15))for(let t=e+1; t<s; t++){
const n=r[t][e]/o; if(n){
r[t][e]=0; for(let o=e+1; o<=s; o++)r[t][o]-=n*r[e][o] } } } const o=Array(s).fill(0); for(let e=s-1; e>=0; e--){
let n=r[e][s]; for(let t=e+1; t<s; t++)n-=r[e][t]*o[t]; const l=r[e][e]; ce(l)&&t(l)>=1e-15&&(o[e]=n/l) } return o } function $(e,t){
let n=0; for(let s=0; s<e.length; s++)n+=e[s]*t[s]; return n } const O={
Bridge:1,"Canonical Bridge":1,"Liquid Staking":1,"Liquid Restaking":1,"Restaked BTC":1,CEX:1 } ,L=["Binance","Coinbase","Bybit","Kraken","Bitget","OKX","Bitfinex","Gemini"],D={
}
; function hasToken(e){
return!(!e.gecko_id&&!e.symbol)||g(e) } function tokenStatus(e){
return hasToken(e)?"recorded":"none-recorded" } function tokenTarget(e){
return hasToken(e)?1:0 } function P(e){
if(O[e.category])return"product ("+e.category+")"; const t=e.name||""; if(/\s([Vv]\d+|\d+\.\d+)\b/.test(t))return"versioned form"; if(/\b(wrapped|staked|staking)\b/i.test(t))return"wrapped/staked form"; for(const e of L)if(0===t.indexOf(e))return"exchange ("+e+")"; return null } function q(e){
return D[e.category||""]||"Other" } function I(e){
return e.category||"None" } function M(e){
const t={
ranked_watchlist:0,ranked_offlist:0,ranked_early:0,priced_comp:e.cm.length,aside_product:0,aside_versioned:0,aside_wrapped:0,us:0,ug:0,ub:0 } ; for(const n of e.all){
const s=e.lanes[n.slug]; "token"===s.lane&&t[n.symbol&&n.gecko_id?"ub":n.symbol?"us":"ug"]++,"ranked"===s.lane?t[e.watch.has(n.slug)?"ranked_watchlist":_(e,n)?"ranked_offlist":"ranked_early"]++:"aside"===s.lane&&t[s.reason.startsWith("Aside: product (")?"aside_product":s.reason.indexOf("versioned")>=0?"aside_versioned":"aside_wrapped"]++ } return t } function T(e){
return o(e.tvl_usd/1e8) } function R(e){
return o(e.mcap_usd/e.tvl_usd) } function F(e,t){
return f(t)?z(e,t)??e.famGrowth[q(t)]??0:t.change_7d } function B(e,t){
return h(F(e,t),-20,20) } "Curators|Risk Curators|Onchain Capital Allocator;Yield|Yield|Yield Aggregator|Leveraged Farming;Lending|Lending|Uncollateralized Lending;CDP|CDP;Dexs|Dexs|Liquidity Manager;Basis|Basis Trading;Prediction|Prediction Market;RWA|RWA;Staking|Liquid Staking|Liquid Restaking|Restaking|Staking Pool;Chain|Chain;Privacy|Privacy;Payments|Payments;Derivatives|Derivatives|Options".split(";").forEach(e=>{
const[t,...n]=e.split("|"); n.forEach(e=>D[e]=t) } ); const K=(e,t)=>e.aCh[t.slug],U=e=>e.mdnAgeDays,N=(e,t)=>e.famAge[q(t)]??U(e),z=(e,t)=>e.growthOv&&e.growthOv[t.slug],j=(e,t)=>e.famAgeI[q(t)]||e.ageI0,Y=(e,t)=>e.famGrowthI[q(t)]||e.grI0; function W(e,t){
const n=e.ageOv&&null!=e.ageOv[t.slug]?e.ageOv[t.slug]:K(e,t); return o(s(30,null==n?N(e,t):n)/365) } function G(e){
return o(s(1,(e.chains||[]).length)) } function Q(e,t,n){
return V(e,t,n,e.map(()=>1)) } function V(e,t,n,s){
const r=e.length?e[0].length:0,o=Array.from({
length:r } ,()=>Array(r).fill(0)),l=Array(r).fill(0); for(let n=0; n<e.length; n++){
const a=e[n],i=s[n],c=t[n]*i; for(let e=0; e<r; e++){
if(!a[e])continue; l[e]+=a[e]*c; const t=a[e]*i; for(let n=e; n<r; n++)a[n]&&(o[e][n]+=t*a[n]) } } for(let e=0; e<r; e++){
for(let t=e+1; t<r; t++)o[t][e]=o[e][t]; o[e][e]+=n[e]||0 } return E(o,l) } const H=["growthcap","age","ageyoung","chn"]; function X(e,t,n,r){
const o=e=>ye(n,e),l=W(e,t),a=[1,T(t)]; if(o("growthcap")&&a.push(B(e,t)),o("age")&&a.push(l),o("ageyoung")&&a.push(s(0,-l)),o("chn")&&a.push(G(t)),o("cat"))for(const e of r)a.push(I(t)===e?1:0); return o("noise")&&a.push(S(t.slug,n.noiseSeed||1)),a } function J(e,t){
let n=2; for(const s of H)if(ye(e,s)){
if(s===t)return n; n++ } return-1 } function Z(e,n,o,l,a,i){
const c=ye(o,"cat")?se([...new Set(n.map(I))]):[],u=o.join("|")+"#"+c.join("|")+"#"+(o.noiseSeed||0); e._vf||(e._vf={
}
); const d=e._vf[u]||(e._vf[u]={
}
),f=n.map(t=>{
const n=t.slug+"|"+I(t); return d[n]||(d[n]=X(e,t,o,c)) } ),g=n.map(ke),h=[0,0]; for(const e of H)ye(o,e)&&h.push(l[e]||1); ye(o,"cat")&&h.push(...c.map(()=>l.cat||128)),ye(o,"noise")&&h.push(1); const p=ye(o,"huber")?function(e,n,o,l){
let a=l?l.slice():Q(e,n,o); for(let l=0; l<12; l++){
const l=n.map((t,n)=>t-$(a,e[n])),i=k(l),c=1.994097*k(l.map(e=>t(e-i))); if(c<=1e-9)break; a=V(e,n,o,l.map(e=>r(1,c/s(t(e),1e-15)))) } return{
w:a } } (f,g,h,i&&i.length===h.length?i:null).w:Q(f,g,h); let m=null; if(a){
m={
}
; const t={
}
; for(const s of n){
const n=I(s),r=t[n]||(t[n]=[0,0]); r[0]+=R(s)-$(p,X(e,s,o,c)),r[1]++ } for(const e in t)m[e]=t[e][1]>=8?t[e][0]/(t[e][1]+a):0 } return{
w:p,terms:o.slice(),catKeys:c,pp:m } } function ee(e,t,n){
return $(t.w,X(e,n,t.terms,t.catKeys))+(t.pp&&t.pp[I(n)]||0) } function te(e){
return k(e.map(e=>n(t(e)))) } function ne(e,t,n,s,r,o){
const l=[]; for(const[a,i]of r){
const r=Z(e,a,t,n,s,o); o||(o=r.w); for(const t of i)l.push(ee(e,r,t)-R(t)) } return{
miss:te(l),errs:l,n:l.length } } const se=(e,t)=>e.slice().sort(t),re=(e,t)=>e.listed_at<t.listed_at?-1:e.listed_at>t.listed_at?1:y(e,t); function oe(e,t,n,s,r){
const o=Z(e,t,n,s,r); return ne(e,n,s,r,t.map((e,n)=>[t.filter((e,t)=>t!==n),[e]]),o.w) } function le(e,t,n,s,r){
const o=se(t.filter(Ae),re),l=[]; for(let e=30; e<o.length; e+=2)l.push([o.slice(0,e),o.slice(e,e+2)]); return ne(e,n,s,r,l,null) } function ae(e,t,n,s,r,o){
const i=Z(e,t,n,s,r),c="brief"===o?[J(n,"growthcap"),J(n,"age")]:["size"===o?1:"noise"===o?i.w.length-1:J(n,o)]; if(c.some(e=>e<0))return null; const u=c.map(e=>a(i.w[e])),d=ue(ie); let f=0; for(let o=0; o<200; o++){
const o=Z(e,t.map(()=>t[l(d()*t.length)]),n,s,r,i.w); c.every((e,t)=>a(o.w[e])===u[t])&&f++ } return p(f/200) } const ie=20261114,ce=Number.isFinite; function ue(e){
let t=e>>>0; return function(){
t=t+1831565813>>>0; let e=t; return e=Math.imul(e^e>>>15,1|e),e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296 } } function de(e){
const t={
}
,n={
}
; for(const s of e){
const e=I(s),r=t[e]||(t[e]=[0,0]); r[0]++,hasToken(s)&&r[1]++; const o=t["F:"+q(s)]||(t["F:"+q(s)]=[0,0]); o[0]++,hasToken(s)&&o[1]++,(n[e]||(n[e]=[])).push(s.tvl_usd) } for(const e in n)t["T:"+e]=se(n[e],we); return t._i=de.n=(de.n||0)+1,t } function fe(e,t,n,r,a,i){
const c=W(e,t),u=function(e,t){
return h(F(e,t),-50,100)/100 } (e,t),d=e=>ye(n,e),f=[1]; if(d("age")&&f.push(c),d("age2")&&f.push(c*c),d("ageyoung")&&f.push(s(0,-c)),d("fam"))for(const e of r)f.push(q(t)===e?1:0); if(d("cat"))for(const e of a)f.push(I(t)===e?1:0); if(d("size")&&f.push(T(t)),d("growth")&&f.push(u),d("chn")&&f.push(G(t)),d("catshare")&&f.push(((e,t)=>{
const n=e[I(t)]||[0,0],s=e["F:"+q(t)]||[0,0]; return.6*(n[1]+2)/(n[0]+4)+.4*(s[1]+2)/(s[0]+4) } )(i,t)),d("relsize")){
const e=i["T:"+I(t)]||[]; f.push(e.length?T(t)-o(s(1,e[l(e.length/2)])/1e8):0) } return d("size2")&&f.push(T(t)*T(t)),d("offlist")&&f.push(_(e,t)?1:0),d("noise")&&f.push(S(t.slug,n.noiseSeed||1)),f } function ge(e,t,n){
const s={
}
; let r=1; for(const o of pe){
if(!ye(e,o))continue; const l="fam"===o?t.length:"cat"===o?n.length:1; s[l>1?o+"#":o]=l>1?[r,r+l]:r,r+=l } return s } function he(e,t,n,s,r,o){
if(null!=e.growthOv||null!=e.ageOv)return fe(e,t,n,s,r,o); const l=n.join("|")+"#"+(n.noiseSeed||0)+"#"+s.length+"/"+r.length+"#"+o._i; e._of||(e._of={
}
); const a=e._of[l]||(e._of[l]={
}
); return a[t.slug]||(a[t.slug]=fe(e,t,n,s,r,o)) } const pe=["age","age2","ageyoung","fam","cat","size","growth","chn","catshare","relsize","size2","offlist","noise"]; function me(e,o,l,a,i){
e._famAll||(e._famAll=se([...new Set(e.pr.map(q))]),e._catAll=se([...new Set(e.pr.map(I))])); const c=ye(l,"fam")?e._famAll:[],u=ye(l,"cat")?e._catAll:[],f=de(o),g=o.map(t=>he(e,t,l,c,u,f)),p=o.map(e=>(i||d)(e)),m=[0]; for(const e of pe){
if(!ye(l,e))continue; const t="fam"===e?c.length:"cat"===e?u.length:1,n="fam"===e?16:"cat"===e?32:.5; for(let e=0; e<t; e++)m.push(n) } const _=function(e,o,l,a){
const i=e.length?e[0].length:0; let c=Array(i).fill(0); if(a)for(let e=0; e<r(i,a.length); e++)c[e]=a[e]; const u=e.map(e=>{
const t=[]; for(let n=0; n<i; n++)e[n]&&t.push(n); return t } ); for(let r=0; r<12; r++){
const r=Array.from({
length:i } ,()=>Array(i).fill(0)),a=Array(i).fill(0); for(let t=0; t<e.length; t++){
const s=e[t],l=u[t]; let i=0; for(const e of l)i+=c[e]*s[e]; i=h(i,-30,30); const d=1/(1+n(-i)),f=d*(1-d),g=o[t]-d; for(let e=0; e<l.length; e++){
const t=l[e]; a[t]+=s[t]*g; const n=f*s[t]; for(let o=e; o<l.length; o++)r[t][l[o]]+=n*s[l[o]] } } for(let e=0; e<i; e++)for(let t=e+1; t<i; t++)r[t][e]=r[e][t]; for(let e=0; e<i; e++)r[e][e]+=l[e]||0,a[e]-=(l[e]||0)*c[e]; const d=E(r,a); let f=0; for(let e=0; e<i; e++)c[e]+=d[e],f=s(f,t(d[e])); if(f<1e-5)break } return c } (g,p,m,a); return{
w:_,terms:l.slice(),famKeys:c,catKeys:u,m:f,base:Ce(p)/s(1,p.length),cal:{
a:1,b:0 } } } function _e(e,t,n){
if(!t.terms.length){
const e=h(t.base,.02,.9); return o(e/(1-e)) } return h($(t.w,he(e,n,t.terms,t.famKeys,t.catKeys,t.m)),-30,30) } const ve=e=>new Set(e.map(e=>e.slug)); function be(e,t,n,s){
const r=t.filter(e=>e.slug!==s.slug),o=me(e,r,n.terms); return o.cal=n.oof?qe(r.map(e=>n.oof[e.slug]),r.map(d)):n.cal,o } function tokenOdds(e,t,s){
const r=(t=t.fit||t).cal.a*_e(e,t,s)+t.cal.b; return h(1/(1+n(-h(r,-30,30))),.02,.9) } const we=(e,t)=>e-t,ye=(e,t)=>e.includes(t),ke=R,Ae=e=>e.listed_at,Ce=e=>e.reduce((e,t)=>e+t,0),xe=(e,t)=>e.reduce((e,n)=>e+t(n),0)/e.length; function Se(e,t){
return e.reduce((e,n,s)=>e+(n-t[s])*(n-t[s]),0)/e.length } function Ee(e,t){
const n=se(e.map((e,n)=>[e,t[n]]),(e,t)=>e[0]-t[0]),s=Array(n.length); let r=0; for(; r<n.length; ){
let e=r+1; for(; e<n.length&&n[e][0]===n[r][0]; )e++; for(let t=r; t<e; t++)s[t]=(r+e+1)/2; r=e } const o=Ce(t),l=t.length-o; if(!o||!l)return.5; let a=0; return n.forEach((e,t)=>{
1===e[1]&&(a+=s[t]) } ),(a-o*(o+1)/2)/(o*l) } function $e(e,t,s,r,o){
const l=_e(e,t,s); r.lg.push(l),r.ps.push(h(1/(1+n(-l)),.02,.9)),r.ys.push((o||d)(s)),r.sl.push(s.slug) } function Oe(e){
return{
brier:Se(e.ps,e.ys),auc:Ee(e.ps,e.ys),logits:e.lg,y:e.ys,sl:e.sl } } function Le(e,t,n,s){
const r={
ps:[],ys:[],lg:[],sl:[] } ,o=[]; let l=null; for(const[a,i]of n){
const n=me(e,a,t,l,s); l=n.w,o.push(n.w),i.forEach(t=>$e(e,n,t,r,s)) } return{
...Oe(r),fw:o } } function De(e,t,n){
const s=se(e.pr,y),r=[]; for(let e=0; e<10; e++)r.push([s.filter((t,n)=>n%10!==e),s.filter((t,n)=>n%10===e)]); return Le(e,t,r,n) } function Pe(e,t){
const n=se(e.pr,re),s=[]; for(let e=100; e<n.length; e+=6)s.push([n.slice(0,e),n.slice(e,e+6)]); return Le(e,t,s) } function qe(e,t){
let n=1,s=0; for(let r=0; r<12; r++){
let r=0,o=0,l=1e-8,a=0,i=1e-8; for(let c=0; c<e.length; c++){
const u=e[c],d=Ie(u,{
a:n,b:s } ),f=d-t[c],g=d*(1-d); r+=f*u,o+=f,l+=g*u*u,a+=g*u,i+=g } const c=l*i-a*a; if(!c)break; n-=(i*r-a*o)/c,s-=(l*o-a*r)/c } return{
a:n,b:s } } function Ie(e,t){
return h(1/(1+n(-h(t.a*e+t.b,-30,30))),.02,.9) } function Me(e,s,r,l,a){
const i=(e,t,s,r,o)=>e.length?p(e.filter((e,l)=>{
const a=n(-e),i=t[l]||[1,1,1,1]; return a>=n(-r)*(o?i[2]:i[0])&&a<=n(-s)*(o?i[3]:i[1]) } ).length/e.length):0,c=e=>e.length?p(e.filter(e=>t(e)<=o(3)).length/e.length):0; return{
loo_2575:i(e,l,r.q25,r.q75,!1),loo_1090:i(e,l,r.q10,r.q90,!0),loo_3x:c(e),wf_2575:i(s,a,r.q25,r.q75,!1),wf_1090:i(s,a,r.q10,r.q90,!0),wf_3x:c(s),n_loo:e.length,n_wf:s.length } } const Te={
Ethereum:2.5,Polygon:.02,Solana:.01,Binance:.08,Avalanche:.1,Mantle:.03,Sui:.02,Aptos:.02,Near:.02,Bitcoin:1.5 } ; "Base|Arbitrum|Optimism|Linea|Scroll|Blast|Unichain|Monad|Tron|zkSync Era".split("|").forEach(e=>Te[e]=.05); const Re=e=>Te[e]??.25,SCENARIO={
ticket:1e4,drop:.075,tbill:.04,farmRate:25,weeks:12,kappa:.5 } ,Fe="Leveraged Farming",Be=(()=>Object.fromEntries("Curators|vault|Dep in|vault|dep d2;;Dexs|swap pool|LP|swap route|USDC ±10%;;Lending|supply market|Supply|market|supply; cap{cap};;CDP|mint vault|Mint|mint|collat{alloc}; <40%;;Basis|basis vault|Basis on|hedge|L/S perp; roll<0;;Prediction|market|Buy YES|market|YES; resolve;;RWA|asset pool|Buy|asset|asset held;;Yield|vault|Dep in|vault|dep d2;;Staking|staking pool|Stake|validators|delegate; unbond{hd}d;;Derivatives|perp market|Trade|pair|hedged; fund;;Chain|app hub|Use|app|txs x3; bridge{cap};;Payments|payment route|Pay|route|pay{cap}; B d14;;Privacy|shielded pool|Shield|shield|shielded; d28;;Other|app surface|Use|surface|$10 test".split(";;").map(e=>{
const[t,n,s,r,o]=e.split("|"); return[t,[n,s,r,o]] } )))(),Ke=Object.fromEntries("Curators|dep held;;Dexs|LP ≥80%;;Lending|health>2;;CDP|LTV<40%;;Basis|hedge ≥80%;;Prediction|hold;;RWA|asset held;;Yield|dep held;;Staking|del d7;;Derivatives|hedge ≥80%;;Chain|wkly txs;;Payments|wkly pay;;Privacy|shielded;;Other|txs ≥3/wk".split(";;").map(e=>e.split("|"))),Ue=Object.fromEntries("Farm|Yield;;Stablecoin Wrapper|Yield;;CeDeFi|Yield;;Decentralized BTC|RWA;;Anchor BTC|RWA;;Dual-Token Stablecoin|CDP;;CDP Manager|CDP;;Cross Chain Bridge|Chain;;Collateral Markets|Lending;;Crypto Card Issuer|Payments;;Indexes|RWA;;Interest Rate Derivatives|Derivatives".split(";;").map(e=>e.split("|"))),Ne=Object.fromEntries("Liquidity Manager|vault;;Leveraged Farming|loop vault;;Options|options market;;Bridge|bridge route;;Uncollateralized Lending|credit pool;;Insurance|cover pool;;Governance Incentives|gov hub;;OTC Marketplace|OTC desk;;CDP Manager|managed CDP".split(";;").map(e=>e.split("|"))); function optionalSteps(t,n,s,o,l,a,i,d,f,g,h,p,_,v,b,w,y){
const k=t.change_7d,A=[["EARLY-EXIT",null!=k&&k<=-20,"Early-exit d7: $"+c(d)+" hold "+h,7,0,-k||0],["HEDGE",null!=k&&k<=-10||"Derivatives"===o||"Basis"===o,"Hedge d14: ≥80% $"+c(d)+"; cut TVL<"+h,14,1,null!=k&&k<=-10?-k:12],["LIQ CHECK",l<1e7,"Liq d5: guard $"+c(f)+"; abort<$"+c(5*d),5,0,r(1e7/l*10,50)],["STRESS",n<.6,"Stress d21: "+m(n)+"% $"+c(s||0)+"; abort<60%",21,0,100*(.6-n)],["REBALANCE",!!(v&&Re(v)>2*b),"Rebalance d10: "+y+" $"+u(b)+" vs "+w+" $"+u(Re(w))+"; shift $"+c(e(.25*d))+" >2x",10,1,v?Re(v)/b*5:0],["REDEEM","RWA"===o||"Payments"===o,"Redeem d14: $"+c(e(.05*d))+" "+p,14,1,8]].filter(e=>e[1]).sort((e,t)=>t[5]-e[5]); return[A.slice(0,4),A.slice(4).map(e=>e[0].split(" ")[0])] } function farmPlan(n,r,o,l,a){
const i=r.name||r.slug,d=r.tvl_usd,g=(e=>((e.chains||[])[0]?e.chains:["Ethereum"]).reduce((e,t)=>Re(t)<Re(e)?t:e))(r),h=Re(g),_=K(n,r),b=null==_?45:_>=730?30:_>=365?45:60,w=s(84,b+24),y=l>=.75?21:l>=.6?24:28,k=r.change_7d<=-10?w-14:w,A=Ue[r.category||""]||q(r),C=r.category||"Other",x=Be[A]||Be.Other,S=Ne[C]||x[0],E=(r.chains||[])[0]?r.chains:[g],$=se(E.filter(e=>e!==g),(e,t)=>Re(e)-Re(t))[0]||null,O=$||g,L=r.slug+"@"+g,D=r.slug+"@"+O+"#2",P=i+" "+S+" on "+g,M=i+" "+(x[2]||S)+" on "+O,T=[x[1]+" "+P+" ("+L+")","Add surface to verify "+M+" ("+D+")"],R="OTC Marketplace"===C?"quote filled":"Insurance"===C?"cover held":"Governance Incentives"===C?"vote wkly":Ke[A]||Ke.Other,F={
Basis:5e3,Derivatives:5e3,Staking:8400 } [A]||8e3,B=null==_?"age?":(_/365).toFixed(1)+"y",U=f(r)?"7d?":"7d "+(r.change_7d>=0?"+":"")+r.change_7d.toFixed(1)+"%",N=i+": $"+(d/1e6).toFixed(1)+"M, "+U+", "+B+", "+g+".",z=" (na "+m((n.oddsNoAge||{
}
)[r.slug]??l)+"%)",j="implied $"+c(o||0),Y=E,W=$,G=Y.length,Q=G>1?"via "+g+" ("+Y.slice(0,3).join("+")+(G>3?"+"+(G-3):"")+")":"1ch "+g,V=f(r)?"7d?":r.change_7d<=-10?"falling: halve":r.change_7d>=10?"rising":"flat",H=I(r),X=se(n.all.filter(e=>I(e)===H),(e,t)=>t.tvl_usd-e.tvl_usd),J=X.findIndex(e=>e.slug===r.slug)+1,Z=se([X[J-2],X[J]].filter(Boolean),(e,n)=>t(e.tvl_usd-d)-t(n.tvl_usd-d))[0],ee=X.filter(e=>e.listed_at&&"aside"!==n.lanes[e.slug].lane),te=ee.length?m(ee.filter(hasToken).length/ee.length):0,ne=e=>"$"+(e*d/1e6).toFixed(1)+"M",re=f(r)?.75:r.change_7d<=-10?.85:r.change_7d>=10?.7:.75,oe=ne(re),le=(ne(re+.15),new Date(Date.parse(n.asOf)+864e5*w).toISOString().slice(0,10)),ae=e(F*(null!=r.change_7d&&r.change_7d<=-10?.3:.6)),ie=F-ae,ce=SCENARIO.ticket,ue="SECOND SURFACE",de=J<=3?30:20,fe=F*de,ge=te>=50&&d>=5e7?"strong":te>=25?"mid":"weak",he=(100*F/d).toFixed(3),pe=te<25?2:1,me=te<25?1:2,_e=[["SETUP",g+" $"+u(h)+"/tx; "+(n.watch.has(r.slug)?"watchlist":d>=5e7?"off-list":"early")+"; "+Q+"; $10 test "+L+"; exp "+le,0,1],["QUALIFY",C+": "+T[0]+"; "+x[3].split("{pool}").join("$"+c(fe)).split("{cap}").join("$"+c(e(.25*F))).split("{alloc}").join("$"+c(F)).split("{hd}").join(b)+"; $"+c(F)+" ($"+c(ae)+" d1+$"+c(ie)+" d3); "+V+("Dexs"===A?"; abort swap>30bps":"")+"; "+he+"% TVL; "+R+"; guard>=$"+c(fe)+" ("+de+"x); odds "+m(l)+"%"+z,pe,2],["AUDIT","Audit d"+me+" age"+_+"d cat#"+J+"/"+X.length+" ("+te+"%); exit<"+oe+(te>=50?" Freq":te>=25?" Mid":" Rare")+"; peer "+(Z?Z.slug+" $"+(Z.tvl_usd/1e6).toFixed(1)+"M":"none"),me,0],[ue,T[1]+"; $"+c(ce-F)+" reserve $"+u(Re(O))+"/tx on "+O+" ("+G+"ch listed"+(W&&Re(W)>4*h?"; gas x"+(Re(W)/h).toFixed(1)+" — delayed":"")+(W?")":"; same chain only)"),W&&Re(W)>4*h?7:3,2,null,W?Re(O):h],["TRACK","Log "+L+(h>=1?" biwklyx6":" wklyx12")+"; d21"+(Z?"; peer "+Z.slug+" "+((d-Z.tvl_usd)/1e6).toFixed(1)+"M":""),h>=1?14:7,0],["CADENCE","Repeat "+(f(r)||Math.abs(r.change_7d)<10?"wk3,5,7,9,11":r.change_7d>=10?"wk2,4,6,8,10":"wk4,6,8,10,12")+" to $"+c(F)+" "+P+"; tr2 $"+c(e(F*l))+" at odds "+m(l)+"%; keep "+R+" ("+he+"%)",14,10],["HOLD","Hold "+b+"d; odds "+m(l)+"%"+z+"; lock d"+(l>=.6?w-14:w),21,1],["SNAPSHOT LOG","Snap "+L+" d"+y+"-"+(y+14),y,0],["CLAIM","Claim "+L+" wkly d"+(w-14)+" x3 "+j+" @"+m(l)+"%; sell",w-14,6],["EXIT","Unwind "+P+" <$5/h/TVL<"+oe+"; "+j+"; revoke "+le,k,2]],[ve,be]=optionalSteps(r,l,o,A,d,0,0,F,fe,0,oe,P,0,W,h,O,g); be.length&&(_e[0][1]+="; deferred "+be.join("+")); const we=ve.length,ye=ve.map(e=>e[0].split(" ")[0].toLowerCase()); for(const e of ve)_e.push([e[0],e[2],e[3],e[4]||0,20,"REBALANCE"===e[0]?s(h,Re(O)):void 0]); _e.sort((e,t)=>e[2]-t[2]); const ke={
Dexs:5,Derivatives:3,Basis:3,Prediction:25,Chain:5 } [A]||{
[Fe]:5,Options:3,"OTC Marketplace":10 } [C]||0,Ae="Lending"===A?{
frac:.25,rate:.05,label:"borrow" } :"CDP"===A?{
frac:.4,rate:.02,label:"stab" } :C===Fe?{
frac:.5,rate:.06,label:"borrow" } :null,Ce={
Dexs:[40,"IL"],Staking:[15,"slash"],Lending:[10,"baddebt"],Derivatives:[15,"funding"],Prediction:[20,"resol"],Chain:[10,"bridge"] } [A]||("OTC Marketplace"===C?[15,"escrow"]:null); let xe=0,Se=0,Ee=0,$e=0; const Oe="Chain"===A||"Bridge"===C; let Le=0,De=0; const Pe=_e.map((e,t)=>{
const n=(e=>{
const t="QUALIFY"===e; let n=0,s=0; const r=[],o=(Oe&&"SETUP"===e)+(W&&e===ue)+("EXIT"===e?+Oe+(W?1:0):0); if(o&&(n+=2.5*o,xe+=2.5*o,r.push("bridge $"+u(2.5*o))),ke&&(t||"CADENCE"===e||"Prediction"!==A&&"EXIT"===e)){
const t="CADENCE"===e?5:1,n=ke*t*F/1e4; s+=n,Se+=n,r.push("slip "+ke+"bps"+(t>1?"x5":"")+" $"+u(n)) } if(Ae&&t){
const e=Ae.frac*ce*Ae.rate*b/365; s+=e,Ee+=e,r.push(Ae.label+" "+m(Ae.rate)+"% $"+u(e)) } if(Ce&&t){
const e=Ce[0]*ce/1e4; s+=e,$e+=e,r.push(Ce[1]+" hc "+Ce[0]+"bps $"+u(e)) } return{
flat:n,ex:s,pt:r,bg:o } } )(e[0]); Le+=p(n.ex)+n.flat; const s=e[3]*(e[5]??h); De+=s; const r=p(s+n.flat+n.ex),o="$"+u(r)+(n.pt.length?" (gas $"+u(s)+"+"+n.pt.join("+")+")":" gas"),l=null!=e[4]?e[4]:"TRACK"===e[0]?120-15*we:"SNAPSHOT LOG"===e[0]?50-5*we:"AUDIT"===e[0]?20:10+5*e[3]+5*n.bg,a=e[1]+". "+l+"min, "+e[3]+"tx, "+o+"."; return{
tag:e[0],action:a,text:N+" Day "+e[2]+" · "+a,day:e[2],minutes:l,tx:e[3],cost:r } } ); let qe=0; for(const e of Pe)qe+=e.minutes; const Ie=p(De),Me=p(Le),Te=p(Ie+Me),ze={
steps:Pe,fees:Te,alloc:F,capital:F,days:w,lock_days:w,lock_hours:24*w,gas_fees:Ie,extra_fees:Me,bridge_fees:p(xe),slip_fees:p(Se),borrow_fees:p(Ee),risk_fees:p($e),minutes:qe,hours:p(qe/60),exec:{
ch:g,gas:u(h),cr:J,cn:X.length,crate:te,nc:G,pm:fe,exp:le,cf:ge } } ,je=verdictOf({
tvl:d,implied:o||0,odds:l,range_lo:a } ,ze,SCENARIO),Ye={
}
; for(const e of Pe)Ye[e.tag]=e; "Skip"===je.verdict&&(Ye.QUALIFY.action="SKIP $10k: "+Ye.QUALIFY.action,Ye.QUALIFY.text=N+" Day "+Ye.QUALIFY.day+" · "+Ye.QUALIFY.action); const We=(e,t)=>{
e.text+=t,e.action+=t } ; We(Ye.SETUP," shape "+Pe.length+(we?" core+"+ye.join("+"):" core")); const Ge=(Te+je.carry+SCENARIO.farmRate*ze.hours)/w,Qe=Ge/F*1e4; ze.exec.sf=P,ze.exec.pc=p(Qe),We(Ye.AUDIT," Pace >=$"+u(Ge)+"/d"); const Ve=p(d/fe),He=p(je.slice/w/Ge),Xe=Math.round((a||0)*SCENARIO.drop*je.sh/w),Je=Math.round(je.slice/w),Ze=He>=1.5&&Ve>=50?"A":He>=1.1&&Ve>=30?"B":"C"; ze.exec.ev=[Ze,Ve,He,Xe,Je],We(Ye.AUDIT," Pre"+Ze+": TVL/guard "+Ve+"x, drop $"+Xe+"-"+Je+"/d vs need $"+u(Ge)+"/d, cov "+He+"x; route ids unverified."),We(Ye.SETUP," D1 verify defillama.com/protocol/"+r.slug+": TVL>=guard, cov>=1.1, gas<=1.5x; abort else."),"Marginal"===je.verdict&&We(Ye.QUALIFY,(je.net_per_hour>=25?" Near: $"+u(je.net_per_hour)+"/h clears; blocked: "+(l<.6?"odds "+m(l)+"% <60%":"P25 $"+u(je.nph_lo)+"/h")+" ("+je.stress_cells+"/6)":" Near: $"+u(je.net_per_hour)+"/h gap $"+u(25-je.net_per_hour)+" (P25 $"+u(je.nph_lo)+"/h, "+je.stress_cells+"/6)")+(null==je.req_ticket?"no ticket; add "+D+" if odds>=60% d21":"req $"+c(je.req_ticket)+" clears: $"+c(ae)+" d1 + $"+c(ie)+" d3 "+D+" d21")),"Farm"===je.verdict&&We(Ye.QUALIFY," Clears (req $"+c(je.req_ticket)+", P25 $"+u(je.nph_lo)+"/h, "+je.stress_cells+"/6)"); const et=" Abort <$"+u(je.slice/w)+"/d d21"; return We(Ye.TRACK,et),We(Ye.CADENCE,et),We(Ye.CLAIM," R$"+e(je.slice)+" @7.5% ($"+e(je.slice/s(l,.01))+", P25 $"+e((a||0)*SCENARIO.drop*je.sh)+"). Net $"+c(je.net)+" ($"+u(je.net_per_hour)+"/h); yield=slice"),We(Ye.AUDIT," BE"+(null==je.pays_from?"n/a":v(je.pays_from)+"%")+"."),We(Ye.EXIT," "+(null==je.req_ticket?"None clears.":"$"+c(je.req_ticket)+" clears.")),ze } function verdictOf(e,t,n){
const s=t.capital||n.ticket,o=n.kappa*e.tvl,l=n.tbill*n.weeks/52,a=t.fees,i=t.hours,c=e.implied,u=e.range_lo,d=(t.alloc||s)/s,f=e=>e*(1-3*(1-d)/84),g=f(s)/(f(s)+o),h=c*n.drop*g,m=s*l,_=t.gas_fees,v=t.extra_fees||0,b=e=>_+v*e/1e4,y=p(p(h)-a-p(m)),k=y/i,A=null==u?null:.05*u*g-a,C=null==e.odds||e.odds>=.6,x=null==A||A>0,S=k>=n.farmRate&&C&&x?"Farm":y>0?"Marginal":"Skip",E=c*g,$=E>0?w((a+m)/E):null,O=E>0?w((a+m+n.farmRate*i)/E):null,L=((e,t,n)=>{
if(e(t))return t; for(; n<1e6&&!e(n); )t=n,n=r(1e6,1.15*n); if(!e(n))return null; for(let s=0; s<40; s++){
const s=(t+n)/2; e(s)?n=s:t=s } return Math.ceil(n) } )(e=>{
const t=(e=>c*n.drop*f(e)/(f(e)+o)-b(e)-e*l)(e),s=null==u?1:.05*u*f(e)/(f(e)+o)-b(e); return t/i>=n.farmRate&&C&&s>0 } ,100,115); let D=0,P=null; if(null!=u){
P=p(p(u*n.drop*g)-a-p(m)); for(const e of[.02,.05,.1])for(const t of[u,c])t*e*g-a-m>0&&D++ } const q="Farm"===S&&null!=P&&p(.02*e.range_lo*g)-t.fees-p(m)>0&&D>=5; return{
slice:p(h),sh:g,carry:p(m),net:y,net_per_hour:p(k),net_per_lockhour:p(y/(t.lock_hours||24*i)),verdict:S,pays_from:$,clears_from:O,req_ticket:L,nph_lo:null==P?null:p(P/t.hours),robust:q,stress_cells:D } } function ze(t,r,o,l,a,i,c,u){
const d=[],f=(e,t,n,s)=>d.push({
step:e,field:t,mult:n,usd:s } ),g=n(o.w[0]),h=n(o.w[1]*T(r)); f("TVL","tvl_usd @"+t.asOf,null,r.tvl_usd),f("Base",t.cm.length+" comps",w(g),e(r.tvl_usd*g)),f("Size",b(o.w[1])+"xln $"+e(r.tvl_usd/1e6)+"M/100M",w(h),e(r.tvl_usd*g*h)); let _=r.tvl_usd*g*h; const v=W(t,r),y={
growthcap:B(t,r),age:v,ageyoung:s(0,-v),chn:G(r) } ,k=e=>l.ladder.find(t=>t.id===e)||{
}
,A=e=>k(e).term||e,C=e=>" LOO "+(null==e.loo_from?"n/a":"x"+e.loo_from+"->x"+e.loo)+" WF "+(null==e.wf_from?"n/a":"x"+e.wf_from+"->x"+e.wf); for(const t of H){
const s=k(t),r=J(o.terms,t),a=r>=0?o.w[r]:0,i="c"+w(a)+" λ"+(l.lambdas[t]||"-")+C(s)+" s"+(null==s.sign?"n/a":m(s.sign)+"%"); if(ye(o.terms,t)){
const s=n(a*y[t]); _*=s,f(A(t),i,w(s),e(_)) } else f(A(t)+" · not kept",i,1,e(_)) } if(ye(o.terms,"cat")){
const t=o.catKeys.indexOf(I(r)),s=t>=0?o.w[2+H.filter(e=>ye(o.terms,e)).length+t]:0,a=k("cat"),i=n(s); _*=i,f("Cat ridge",I(r)+" mult x"+b(i)+" λ"+(l.lambdas.cat||128)+C(a)+" s"+(null==a.sign?"n/a":m(a.sign)+"%"),w(i),e(_)) } return f("Launch","TVLxmult",null,p(i)),f("Odds","Platt",w(a),null),f("Implied",p(i)+" x "+w(a),null,c),d } function je(s,r,l){
return se(s.cm,(e,n)=>t(o(e.tvl_usd/r.tvl_usd))-t(o(n.tvl_usd/r.tvl_usd))||y(e,n)).slice(0,5).map(t=>({
name:t.name,tvl:t.tvl_usd,ratio:w(t.mcap_usd/t.tvl_usd),fit_said:e(t.tvl_usd*n(ee(s,l,t))) } )) } function Ye(t,s,r){
const o=fe(t,s,r.terms,r.famKeys,r.catKeys,r.m),l=[]; let a=1; const i=(e,t)=>{
l.push({
term:e,input:t,mult:b(n(r.w[a]*o[a])) } ),a++ } ,c=K(t,s),u=j(t,s),d=Y(t,s),g=r.terms; ye(g,"age")&&i("Age",null==c?"[P25-P75] "+p(u[0]/365)+"-"+p(u[1]/365)+"y, c "+p(N(t,s)/365)+"y":p(c/365)+"y"),ye(g,"age2")&&i("Age2","(ln y)^2"); for(const[e,t,n,s]of[["fam",r.famKeys,"Family ","ridge 16"],["cat",r.catKeys,"Category ","ridge 32"]])if(ye(g,e))for(const e of t)i(n+e,s); return ye(g,"size")&&i("Size","$"+e(s.tvl_usd/1e6)+"M"),ye(g,"growth")&&i("Growth",f(s)?"[P25-P75] "+p(d[0])+"-"+p(d[1])+"%, c "+p(t.famGrowth[q(s)]??0)+"%":p(s.change_7d)+"% obs"),ye(g,"catshare")&&i("Share",I(s)),l.unshift({
term:"Base rate",input:t.pr.length+" peers",mult:b(n(r.w[0])) } ),l } function impliedOf(t,n){
return e(t*n) } function buildRows(o,l,a,d,g,h,m){
const b=o.pr,k=ve(b),A=o.ranked.map(t=>{
const c=t.tvl_usd*n(ee(o,l,t)),u=k.has(t.slug)?be(o,b,d,t):d,v=w(tokenOdds(o,u,t)),y=impliedOf(c,v),A=o.aCh,C=w(tokenOdds(o,u,i({
}
,t,{
change_7d:(t.change_7d||0)+5 } ))),x=A[t.slug],S=null==x?N(o,t):x,E=w(tokenOdds(i({
}
,o,{
growthOv:{
}
,aCh:i({
}
,A,{
[t.slug]:S+365 } ) } ),u,t)),$=null==x?j(o,t):null,O=f(t)?Y(o,t):null; let L=v,D=v; if($||O)for(const e of $||[x])for(const n of O||[t.change_7d]){
const l=tokenOdds(i({
}
,o,{
growthOv:{
}
,aCh:i({
}
,A,{
[t.slug]:e } ) } ),u,i({
}
,t,{
change_7d:n } )); L=r(L,l),D=s(D,l) } const P=h.oddsQ[t.slug],q=$||O?{
q10:r(P.q10,L),q25:r(P.q25,L),q75:s(P.q75,D),q90:s(P.q90,D) } :P,I=$||O?D-L+1.25:1,M=e(c*n(-g.q75*I)*q.q25),T=farmPlan(o,t,y,v,M),R=verdictOf({
tvl:t.tvl_usd,implied:y,odds:v,range_lo:M } ,T,m||SCENARIO),F=o.watch.has(t.slug); return{
slug:t.slug,name:t.name,category:t.category,chains:t.chains||[],tvl:t.tvl_usd,change_7d:t.change_7d,age_days:A[t.slug],age_src:t.listed_at||null,imp:((null==x?"age":"")+(f(t)?" growth":"")).trim(),imp_lo:w(L),imp_hi:w(D),age_iv:$?[p($[0]/365),p($[1]/365)]:null,gr_iv:O?[p(O[0]),p(O[1])]:null,watchlist:F,token_status:tokenStatus(t),tier:F?"Watchlist":_(o,t)?"Off-list ≥$50M":"Early",launch_value:p(c),odds:v,odds_basis:k.has(t.slug)?"LOO":"full-fit",odds_detail:{
contribs:Ye(o,t,u) } ,implied:y,range_lo:M,range_hi:e(c*n(-g.q25*I)*q.q75),range_lo90:e(c*n(-g.q90*I)*q.q10),range_hi90:e(c*n(-g.q10*I)*q.q90),waterfall:ze(o,t,l,a,v,c,y),farm:T,slice:R.slice,carry:R.carry,net:R.net,net_per_hour:R.net_per_hour,net_per_lockhour:R.net_per_lockhour,verdict:R.verdict,pays_from:R.pays_from,clears_from:R.clears_from,req_ticket:R.req_ticket,nph_lo:R.nph_lo,robust:R.robust,stress_cells:R.stress_cells,peers:je(o,t,l),sens_growth:C,sens_age:E,odds_strict:o.oddsStrict[t.slug],odds_noage:(o.oddsNoAge||{
}
)[t.slug]??null } } ); A.sort((e,t)=>t.implied-e.implied||y(e,t)); const C=e=>A.slice().sort((t,n)=>n.launch_value*e(n)-t.launch_value*e(t)||y(t,n)); C(e=>e.odds_strict||e.odds).forEach((e,t)=>e.rs=t+1),C(e=>e.odds_noage??e.odds).forEach((e,t)=>e.rna=t+1); const x=n=>(n<0?"-$":"$")+c(t(e(n))); return A.forEach((e,t)=>{
const n=x(e.slice),s=x(e.net),r=x(e.farm.fees),o=x(e.net_per_hour); e.rank=t+1; const l=h.rankRange[e.slug]||{
lo:e.rank,hi:e.rank } ; e.rank_lo=l.lo,e.rank_hi=l.hi,"Farm"===e.verdict?e.verdict_reason="FARM net "+s+" = drop "+n+" - fees "+r+" - carry "+x(e.carry)+"; "+o+"/h, $"+u(e.net_per_lockhour)+"/lock-h ("+e.farm.lock_days+"d)."+(e.robust?" Robust "+x(e.nph_lo)+"/h, "+e.stress_cells+"/6.":""):"Marginal"===e.verdict?e.verdict_reason="MARGINAL "+(e.net_per_hour<25?s+", "+o+"/h < $25/h; clears "+(null==e.clears_from?"n/a":v(e.clears_from)+"%")+(null==e.req_ticket?".":" or $"+c(e.req_ticket)+"."):e.odds<.6?o+"/h; odds "+v(e.odds)+"% < 60%; watch.":o+"/h, odds "+v(e.odds)+"%, P25@5% < "+r+" fees; watch."):e.verdict_reason="SKIP net "+s+" = drop "+n+" - fees "+r+" - carry "+x(e.carry)+"; "+o+"/h."+(null==e.req_ticket?" No ticket ≤$1M.":" $"+c(e.req_ticket)+" clears.") } ),A } const We={
CLAIM:"P25 $",AUDIT:" BE",EXIT:"clears",TRACK:"Abort <$",CADENCE:"Abort <$" } ; function stepOk(e){
return e.cost>=0&&e.minutes>0&&e.text.length>=20&&e.text.length<=600&&e.text.includes(e.action)&&(!We[e.tag]||e.action.includes(We[e.tag])) } function Ge(e){
return e.all.map(t=>{
const n=e.lanes[t.slug]; return{
slug:t.slug,name:t.name,category:t.category,tvl:t.tvl_usd,lane:n.lane,reason:n.reason } } ) } function Qe(t){
const s=function(e){
const t=se(e.protocols,y),n=new Set(e.watchlist||[]),s={
}
; for(const r of t){
let t,o; const l=P(r); n.has(r.slug)&&!hasToken(r)?(t="ranked",o="Watchlist"):hasToken(r)?g(r)?(t="priced",o=l?"Traded prod":"Traded"):(t="token",o="Recorded"):l?(t="aside",o="Aside: "+l):(t="ranked",o=n.has(r.slug)?"Watchlist":r.tvl_usd>=e.floor_usd?"Off-list":"Early"),s[r.slug]={
lane:t,reason:o } } const r=t.filter(e=>g(e)&&!O[e.category]&&!(e=>{
const t=P(e); return t&&!t.startsWith("product") } )(e)),o=t.filter(e=>"aside"!==s[e.slug].lane&&e.listed_at),l=t.filter(e=>"ranked"===s[e.slug].lane),a={
}
; for(const n of t)a[n.slug]=x(e.as_of,n.listed_at); const i=k(Object.values(a).filter(e=>null!=e)),c={
}
,u={
}
,d={
}
,h={
}
; for(const e of t){
const t=q(e); null!=a[e.slug]&&(c[t]=c[t]||[]).push(a[e.slug]),f(e)||(u[t]=u[t]||[]).push(e.change_7d) } const p=e=>{
const t=se(e,we); return[C(t,.25),C(t,.75)] } ,m=p(Object.values(a).filter(e=>null!=e)),_=p(t.filter(e=>!f(e)).map(e=>e.change_7d)); for(const e in c)d[e]=p(c[e]); for(const e in u)h[e]=p(u[e]); return[c,u].forEach(e=>{
for(const t in e)e[t]=k(e[t]) } ),{
asOf:e.as_of,all:t,watch:n,lanes:s,cm:r,pr:o,ranked:l,floor:e.floor_usd,aCh:a,mdnAgeDays:i,famAge:c,famGrowth:u,famAgeI:d,famGrowthI:h,ageI0:m,grI0:_ } } (t),o=function(e){
const t=e.cm,n=te(t.map((e,n)=>k(t.filter((e,t)=>t!==n).map(ke))-R(e))),s=se(t.filter(Ae),re),r=[]; for(let e=30; e<s.length; e++)r.push(k(s.slice(0,e).map(ke))-R(s[e])); const o=te(r),a=[{
term:"Flat median",loo:b(n),wf:b(o),kept:!0,verdict:"baseline" } ]; let c=[],u={
}
,d=null,f=oe(e,t,c,u,d),g=le(e,t,c,u,d); a.push({
term:"Size curve",loo:b(f.miss),wf:b(g.miss),loo_from:b(n),wf_from:b(o),kept:!0 } ); const h=[128,512,2048],m="huber:Huber:1;cat:Category:32,64,128;growthcap:Growth;age:Age;ageyoung:U1y;chn:Chains".split(";").map(e=>{
const[t,n,s]=e.split(":"); return{
id:t,label:n,grid:s?s.split(",").map(Number):h } } ); a[1].sign=ae(e,t,[],{
}
,null,"size"); const _=(e,t)=>Math.sqrt(e.miss*t.miss),v=(e,t,n,s,r,o)=>a.push({
term:e,id:t,loo:b(n.miss),wf:b(s.miss),loo_from:b(f.miss),wf_from:b(g.miss),kept:r,sign:o } ); let w=_(f,g); for(const n of m){
let s=null; const r=c.concat([n.id]); for(const o of n.grid){
const l=i({
}
,u,{
[n.id]:o } ),a=oe(e,t,r,l,d),c=le(e,t,r,l,d),f=_(a,c); (!s||f<s.score)&&(s={
lam:o,loo:a,wf:c,score:f } ) } const o=s.loo.miss<f.miss&&s.wf.miss<g.miss,a=1-s.score/w; let h=null; if("cat"!==n.id&&(h=ae(e,t,r,i({
}
,u,{
[n.id]:s.lam } ),d,n.id)),o&&a>=.02&&"cat"===n.id){
const n=i({
}
,u,{
cat:s.lam } ),o=t.map(I),a=ue(ie); let c=0; for(let u=0; u<16; u++){
const u=o.slice(); for(let e=u.length-1; e>0; e--){
const t=l(a()*(e+1)); [u[e],u[t]]=[u[t],u[e]] } const f=t.map((e,t)=>i({
}
,e,{
category:u[t] } )); oe(e,f,r,n,d),le(e,f,r,n,d).miss<s.wf.miss&&c++ } h=p(1-c/16) } const m=o&&a>=.02&&(null==h||h>=.9); v(n.label,n.id,s.loo,s.wf,m,h),m&&(c=c.concat([n.id]),u[n.id]=s.lam,f=s.loo,g=s.wf,w=s.score) } {
const n=oe(e,t,c,u,16),s=le(e,t,c,u,16),r=_(n,s),o=n.miss<f.miss&&s.miss<g.miss&&1-r/w>=.02; v("Pool","pp",n,s,o,null),o&&(d=16,f=n,g=s,w=r) } let y=null; {
const n=c.concat(["growthcap","age"].filter(e=>!ye(c,e))); let s=null; for(const r of[256,512,1024,2048]){
const o=i({
}
,u,{
growthcap:r,age:r } ),l=oe(e,t,n,o,d),a=le(e,t,n,o,d); (!s||a.miss<s.wf.miss)&&(s={
lam:r,loo:l,wf:a,l2:o } ) } const r=s.wf.miss<=g.miss+.005; y=r?ae(e,t,n,s.l2,d,"brief"):null,v("Growth+Age","brief",s.loo,s.wf,r,null),r&&(c=n,u.growthcap=s.lam,u.age=s.lam,f=s.loo,g=s.wf) } return{
use:c,lambdas:u,ppK:d,ladder:a,looErrs:f.errs,wfErrs:g.errs,bsg:y } } (s),c=function(e){
const t=De(e,[]),n=Pe(e,[]),s=(e,t,n,s,r)=>o.push({
term:e,id:t,b10:w(n.brier),auc10:w(n.auc),bwf:w(s.brier),aucwf:w(s.auc),kept:r } ),o=[]; s("Base rate",null,t,n,!0); let i=[],c=t,u=n; const d="Age|age;Age2|age2;Family|fam;Size|size;Growth 7d|growth;Share|catshare;Rel. size|relsize;Size2|size2;Off-list|offlist;Chains|chn;Category|cat;U1y hinge|ageyoung".split(";").map(e=>e.split("|")); for(const[t,n]of d){
const r=i.concat([n]),l=De(e,r),d=Pe(e,r),f=me(e,e.pr,r),g=ge(r,f.famKeys,f.catKeys),h=g[n],m=g[n+"#"],_=null!=h?[h,h+1]:m; let v=0; for(let e=_[0]; e<_[1]; e++)v+=l.fw.reduce((t,n)=>t+(a(n[e])===a(f.w[e])),0)/10; const b=v/(_[1]-_[0]),w="offlist"!==n&&l.brier<c.brier&&d.brier<u.brier&&(c.brier-l.brier)/c.brier+(u.brier-d.brier)/u.brier>=.02&&b>=.9; s(t,n,l,d,w),o.at(-1).sign=p(b),w&&(i=r,c=l,u=d) } const f=De(e,i),g=Pe(e,i),h=qe(f.logits,f.y),m=me(e,e.pr,i); m.cal=h,m.auc10=f.auc,m.aucwf=g.auc,m.oof={
}
,f.sl.forEach((e,t)=>m.oof[e]=f.logits[t]); const _=f.logits.map(e=>Ie(e,h)),v=Se(_,f.y),y=Se(g.logits.map(e=>Ie(e,h)),g.y),{
bins:k,...A } =function(e,t){
const n=t.length,s=Ce(t)/n; let o=0,a=0; const i=[]; for(let c=0; c<10; c++){
const u=e.map((e,t)=>t).filter(t=>r(9,l(10*e[t]))===c),d=u.length?xe(u,t=>e[t]):null,f=u.length?xe(u,e=>t[e]):null; i.push({
bin:c,n:u.length,pred:d&&b(d),obs:f&&b(f) } ),u.length&&(o+=u.length/n*(d-f)*(d-f),a+=u.length/n*(f-s)*(f-s)) } return{
reliability:w(o),resolution:w(a),uncertainty:w(s*(1-s)),brier:w(o-a+s*(1-s)),bins:i } } (_,f.y); return m.brier_decomp=A,m.brier_bins=k,m.cal_b10=v,m.cal_bwf=y,{
ladder:o,use:i,fit:m,tf:f,wf:g } } (s),u=Z(s,s.cm,o.use,o.lambdas,o.ppK),h=c.fit,m=A(se(o.looErrs,we)),_=function(t,s,r,o,a){
const c=ue(ie),u=e=>l(c()*e),d={
}
,g={
}
,h=t.ranked,p=t.cm,m=t.pr; for(const e of h.concat(p))g[e.slug]=[]; for(const e of h)d[e.slug]=[]; U(t); const _=h.concat(p).filter(e=>f(e)),v=h.concat(p).filter(e=>null==K(t,e)),b=p.length,w=m.length; for(let e=0; e<200; e++){
const e=p.map(()=>p[u(b)]),l=m.map(()=>m[u(w)]),f=i({
}
,t,{
mdnAgeDays:k(l.map(e=>K(t,e)).filter(e=>null!=e)),growthOv:{
}
,ageOv:{
}
}
),A=e=>e[0]+c()*(e[1]-e[0]); for(const e of _)f.growthOv[e.slug]=A(Y(f,e)); for(const e of v)f.ageOv[e.slug]=A(j(f,e)); const C=Z(f,e,s.use,s.lambdas,s.ppK,o.w),x=me(f,l,r.use,a.w); x.cal=a.cal,h.map(e=>{
const t=tokenOdds(f,x,e); return g[e.slug].push(t),{
slug:e.slug,v:e.tvl_usd*n(ee(f,C,e))*t } } ).sort((e,t)=>t.v-e.v||y(e,t)).forEach((e,t)=>{
d[e.slug].push(t+1) } ); for(const e of p)g[e.slug].push(tokenOdds(f,x,e)) } const x={
}
,S={
}
; for(const t of h){
const n=se(d[t.slug],we); x[t.slug]={
lo:e(C(n,.05)),hi:e(C(n,.95)) } } for(const e in g){
const t=se(g[e],we); S[e]=A(t) } return{
rankRange:x,oddsQ:S } } (s,o,c,u,h),v=function(t,s,r){
const o=t.cm,l=t.pr,a=se([...new Set(o.map(I))]),c=[],u=[],f=[],h=[]; for(const e of a){
const n=o.filter(t=>I(t)!==e),a=Z(t,n,s.use,s.lambdas,s.ppK),i=k(n.map(ke)); for(const n of o)I(n)===e&&(c.push(ee(t,a,n)-R(n)),u.push(i-R(n))); const g=me(t,l.filter(t=>I(t)!==e),r.use); for(const n of l)I(n)===e&&(f.push(tokenOdds(t,g,n)),h.push(d(n))) } const p=e=>hasToken(e)&&!g(e),m=(l.filter(p),i({
}
,t,{
pr:l.filter(e=>!p(e)) } )),_=De(m,r.use),v=me(m,m.pr,r.use); v.cal=qe(_.logits,_.y); const y=Z(t,o,s.use,s.lambdas,s.ppK),A=(s,r,o)=>e(e(s.tvl_usd*n(ee(t,y,s)))*tokenOdds(o,r,s)),C=e=>e.map((e,t)=>t).sort((t,n)=>e[n]-e[t]).slice(0,10).map(e=>t.ranked[e].slug),x=e=>{
const t=Array(e.length); return e.map((e,t)=>t).sort((t,n)=>e[t]-e[n]).forEach((e,n)=>t[e]=n),t } ,S=(e,t)=>{
const n=x(e),s=x(t),r=e.length; return 1-6*n.reduce((e,t,n)=>e+(t-s[n])**2,0)/(r*(r*r-1)) } ,E=(e,n,s,r)=>{
const o=ve(n); return t.ranked.map(l=>{
const a=o.has(l.slug)?be(e,n,s,l):s; return r&&(t.oddsStrict[l.slug]=w(tokenOdds(e,a,l))),A(l,a,e) } ) } ,$=E(t,t.pr,r.fit,!1); t.oddsStrict={
}
,E(m,m.pr,v,!0); const O=C($),L=e=>C(e).filter(e=>O.includes(e)).length,D=i({
}
,t.aCh); for(const e in D)null!=D[e]&&(D[e]+=365); const P=i({
}
,t,{
aCh:D,mdnAgeDays:U(t)+365,growthOv:{
}
}
),q=me(P,P.pr,r.use); q.cal=r.fit.cal; const M=E(P,P.pr,q,!1),T=r.use.filter(e=>!e.startsWith("age")),F=De(t,T),B=Pe(t,T),K=qe(F.logits,F.y),N=me(t,t.pr,T); N.cal=K,t.oddsNoAge={
}
; const z=t.ranked.map(e=>(t.oddsNoAge[e.slug]=w(tokenOdds(t,N,e)),A(e,N,t))),j=r.use.concat(["offlist"]),Y=De(t,j),W=Pe(t,j),G=qe(Y.logits,Y.y),Q=(e,t)=>w(Se(e.logits.map(e=>Ie(e,t)),e.y)); return me(t,t.pr,j).cal=G,{
value_cat_miss:b(te(c)),value_cat_flat:b(te(u)),odds_cat_brier:w(Se(f,h)),odds_cat_auc:w(Ee(f,h)),age_top10:L(M),age_rho:b(S($,M)),na_b10:Q(F,K),na_bwf:Q(B,K),na_top10:L(z),na_rho:b(S($,z)),dl_b10:Q(Y,G),dl_bwf:Q(W,G) } } (s,o,c); return{
ctx:s,vs:o,os:c,vfit:u,ofit:h,bd:m,boot:_,blind:v } } return{
buildRadar:function(e){
const{
ctx:t,vs:r,os:o,vfit:l,ofit:a,bd:i,boot:u,blind:d } =Qe(e),f=buildRows(t,l,r,a,i,u),g=e=>{
const n=tokenOdds(t,a,e),s=u.oddsQ[e.slug]; return[s.q25,s.q75,s.q10,s.q90].map(e=>e/n) } ,h=t.cm.map(g),_=se(t.cm.filter(Ae),re).slice(30).map(g),v={
ranked:0,priced:0,token:0,aside:0 } ; for(const e of t.all)v[t.lanes[e.slug].lane]++; const y={
Farm:0,Marginal:0,Skip:0 } ; let A=f[0]; for(const e of f)y[e.verdict]++,e.net_per_hour>A.net_per_hour&&(A=e); const C=function(e,t,n){
const s=te(t.looErrs),r=te(t.wfErrs); let o=0,l=0; for(let a=1; a<=10; a++){
const i=t.use.concat(["noise"]); i.noiseSeed=a; const c=oe(e,e.cm,i,t.lambdas,t.ppK),u=le(e,e.cm,i,t.lambdas,t.ppK); c.miss<s&&u.miss<r&&1-Math.sqrt(c.miss*u.miss/(s*r))>=.02&&ae(e,e.cm,i,t.lambdas,t.ppK,"noise")>=.9&&o++; const d=n.use.concat(["noise"]); d.noiseSeed=a; const f=De(e,d).brier,g=Pe(e,d).brier; f<n.tf.brier&&g<n.wf.brier&&(n.tf.brier-f)/n.tf.brier+(n.wf.brier-g)/n.wf.brier>=.02&&l++ } return{
vKept:o,oKept:l } } (t,r,o),x=f.filter(e=>e.imp),S=f.filter(e=>!e.imp),E=f.slice(0,10).map(e=>e.slug),$=e=>e.range_hi/s(1,e.range_lo),O={
imp_n:x.length,imp_top10:x.filter(e=>e.rank<=10).length,noimp_overlap:S.slice(0,10).filter(e=>E.includes(e.slug)).length,imp_width_med:b(k(x.map(e=>e.imp_hi-e.imp_lo))),band_imp:p(k(x.map($))),band_obs:p(k(S.map($))) } ,L={
version:"radar-8",as_of:t.asOf,scanned:t.all.length,watchlist:(e.watchlist||[]).slice(),lane_counts:v,lane_detail:M(t),comps_n:t.cm.length,peers_n:t.pr.length,rows:f,ledger:Ge(t),value_ladder:r.ladder,odds_ladder:o.ladder,odds_use:o.use.slice(),noise_value_kept:C.vKept,noise_odds_kept:C.oKept,odds_fit:{
auc10:w(a.auc10),aucwf:w(a.aucwf),cal_b10:w(a.cal_b10),cal_bwf:w(a.cal_bwf),brier_decomp:a.brier_decomp } ,value_fit:{
mult100:b(n(l.w[0])),slope:b(l.w[1]),lam_cat:r.lambdas.cat||null,lam_brief:r.lambdas.growthcap||null,sgb:r.bsg } ,brier_bins:a.brier_bins,range_honesty:Me(r.looErrs,r.wfErrs,i,h,_),blind:d,c2:O,verdict_counts:y,best_farm:A?{
name:A.name,net_per_hour:A.net_per_hour } :null,total_implied:Ce(f.map(e=>e.implied)),scenario:SCENARIO,ctx:t } ; return L.checks=function(e,t){
const n=e.watchlist.length,s=t.filter(e=>e.watchlist).length,r=new Set(e.ledger.map(e=>e.slug)),o=e.watchlist.every(e=>r.has(e)),l=t.every((e,n)=>e.rank===n+1&&(0===n||t[n-1].implied>=e.implied)),a=Ce(t.map(e=>e.implied)),i=t.every(e=>e.farm.steps.length>=10&&e.farm.steps.length<=14&&e.farm.steps.every(stepOk)&&Math.abs(e.farm.steps.reduce((e,t)=>e+t.cost,0)-e.farm.fees)<=.06&&e.farm.steps.reduce((e,t)=>e+t.minutes,0)===e.farm.minutes),u=e.value_ladder.every(e=>!e.kept||null==e.id||null==e.sign||e.sign>=.9),d=e.lane_counts,f=Ce(Object.values(d))===e.scanned,g=ye(e.odds_use,"age")&&ye(e.odds_use,"growth")&&e.value_ladder[1].kept&&t.every(e=>e.odds_detail.contribs.some(e=>/age/i.test(e.term))&&e.odds_detail.contribs.some(e=>/growth/i.test(e.term))),h=e.range_honesty||{
}
,p=h.wf_2575>=.35&&h.wf_2575<=.65&&h.wf_1090>=.65&&h.wf_1090<=.92&&t.every(e=>e.range_lo90<e.range_lo&&e.range_lo<e.implied&&e.implied<e.range_hi&&e.range_hi<e.range_hi90),_=(e,t,n,s)=>({
key:e,ok:t,label:n,value:s } ); return[_("recompute",l&&a===e.total_implied,"Table=board","sealed $"+c(a)),_("ranks",l,"Ranks 1-"+t.length,"monotone"),_("watch",o&&s===n,"Watchlist",s+"/"+n+(o?" led":" MISSING: "+e.watchlist.filter(e=>!r.has(e)).join(","))),_("ledger",e.ledger.length===e.scanned,"Ledger",e.ledger.length+"/"+e.scanned),_("plans",i,"Plans",t.length+""),_("gate",u,"Term gate","≥90%"),_("noise",e.noise_value_kept+e.noise_odds_kept===0,"Noise",e.noise_value_kept+e.noise_odds_kept+"/20"),_("ranges",p,"Ranges","WF "+m(h.wf_2575)+"/"+m(h.wf_1090)+" v50/80"),_("lanes",f,"Lanes",d.ranked+"·"+d.token+"·"+d.priced+"·"+d.aside),_("signals",g,"Value","size+cat+gr/age")] } (L,f),L } ,recomputeBoard:function(e,t){
const{
ctx:n,vs:s,vfit:r,ofit:o,bd:l,boot:a } =Qe(e); return buildRows(n,r,s,o,l,a,i({
}
,SCENARIO,t||{
}
)) } ,tokenOdds:tokenOdds,impliedOf:impliedOf,farmPlan:farmPlan,optionalSteps:optionalSteps,tokenStatus:tokenStatus,tokenTarget:tokenTarget,SCENARIO:SCENARIO } } (); "undefined"!=typeof module&&module.exports&&(module.exports=API),"undefined"!=typeof window&&(window.MODEL_API=API);
