//Radar
const API=function(){
"use strict"; const e=Math.round,t=Math.abs,n=Math.exp,s=Math.max,r=Math.min,o=Math.log,l=Math.floor,a=Math.sign,i=Object.assign,c=e=>e.toLocaleString("en-US"),u=e=>e.toFixed(2),d=e=>tokenTarget(e),f=e=>null==e.change_7d,g=e=>e.mcap_usd>0; function h(e,t,n){
return s(t,r(n,e)) } function p(t){
return e(100*t)/100 } const m=t=>e(100*t),_=(e,t)=>t.tvl_usd>=e.floor&&!e.watch.has(t.slug),b=e=>(100*e).toFixed(1); function v(t){
return e(1e3*t)/1e3 } function w(t){
return e(1e4*t)/1e4 } function y(e,t){
return e.slug<t.slug?-1:1 } function k(e){
if(!e.length)return 0; const t=se(e,(e,t)=>e-t),n=l(t.length/2); return t.length%2?t[n]:(t[n-1]+t[n])/2 } const A=e=>({
q10:C(e,.1),q25:C(e,.25),q75:C(e,.75),q90:C(e,.9) } ); function C(e,t){
if(!e.length)return 0; const n=h(t,0,1)*(e.length-1),s=l(n),r=Math.ceil(n); return e[s]+(e[r]-e[s])*(n-s) } function x(e,t){
const n=Date.parse(e),s=Date.parse(t); return ce(n)&&ce(s)?l((n-s)/864e5):null } function S(e,t){
let n=2166136261; const s=e+"#"+t; for(let e=0; e<s.length; e++)n=Math.imul(n^s.charCodeAt(e),16777619); return(n>>>0)%2e3/1e3-1 } function $(e,n){
const s=n.length; if(!s)return[]; const r=e.map((e,t)=>e.slice().concat([n[t]])); for(let e=0; e<s; e++){
let n=e; for(let o=e+1; o<s; o++)t(r[o][e])>t(r[n][e])&&(n=o); if(n!==e){
const t=r[e]; r[e]=r[n],r[n]=t } const o=r[e][e]; if(ce(o)&&!(t(o)<1e-15))for(let t=e+1; t<s; t++){
const n=r[t][e]/o; if(n){
r[t][e]=0; for(let o=e+1; o<=s; o++)r[t][o]-=n*r[e][o] } } } const o=Array(s).fill(0); for(let e=s-1; e>=0; e--){
let n=r[e][s]; for(let t=e+1; t<s; t++)n-=r[e][t]*o[t]; const l=r[e][e]; ce(l)&&t(l)>=1e-15&&(o[e]=n/l) } return o } function E(e,t){
let n=0; for(let s=0; s<e.length; s++)n+=e[s]*t[s]; return n } const O={
Bridge:1,"Canonical Bridge":1,"Liquid Staking":1,"Liquid Restaking":1,"Restaked BTC":1,CEX:1 } ,P=["Binance","Coinbase","Bybit","Kraken","Bitget","OKX","Bitfinex","Gemini"],L={
}
; function hasToken(e){
return!(!e.gecko_id&&!e.symbol)||g(e) } function tokenStatus(e){
return hasToken(e)?"recorded":"none-recorded" } function tokenTarget(e){
return hasToken(e)?1:0 } function D(e){
if(O[e.category])return"product ("+e.category+")"; const t=e.name||""; if(/\s([Vv]\d+|\d+\.\d+)\b/.test(t))return"versioned form"; if(/\b(wrapped|staked|staking)\b/i.test(t))return"wrapped/staked form"; for(const e of P)if(0===t.indexOf(e))return"exchange ("+e+")"; return null } function q(e){
return L[e.category||""]||"Other" } function I(e){
return e.category||"None" } function M(e){
const t={
ranked_watchlist:0,ranked_offlist:0,ranked_early:0,priced_comp:e.cm.length,aside_product:0,aside_versioned:0,aside_wrapped:0,us:0,ug:0,ub:0 } ; for(const n of e.all){
const s=e.lanes[n.slug]; "token"===s.lane&&t[n.symbol&&n.gecko_id?"ub":n.symbol?"us":"ug"]++,"ranked"===s.lane?t[e.watch.has(n.slug)?"ranked_watchlist":_(e,n)?"ranked_offlist":"ranked_early"]++:"aside"===s.lane&&t[s.reason.startsWith("Aside: product (")?"aside_product":s.reason.indexOf("versioned")>=0?"aside_versioned":"aside_wrapped"]++ } return t } function R(e){
return o(e.tvl_usd/1e8) } function T(e){
return o(e.mcap_usd/e.tvl_usd) } function F(e,t){
return f(t)?z(e,t)??e.famGrowth[q(t)]??0:t.change_7d } function B(e,t){
return h(F(e,t),-20,20) } "Curators|Risk Curators|Onchain Capital Allocator;Yield|Yield|Yield Aggregator|Leveraged Farming;Lending|Lending|Uncollateralized Lending;CDP|CDP;Dexs|Dexs|Liquidity Manager;Basis|Basis Trading;Prediction|Prediction Market;RWA|RWA;Staking|Liquid Staking|Liquid Restaking|Restaking|Staking Pool;Chain|Chain;Privacy|Privacy;Payments|Payments;Derivatives|Derivatives|Options".split(";").forEach(e=>{
const[t,...n]=e.split("|"); n.forEach(e=>L[e]=t) } ); const K=(e,t)=>e.aCh[t.slug],U=e=>e.mdnAgeDays,N=(e,t)=>e.famAge[q(t)]??U(e),z=(e,t)=>e.growthOv&&e.growthOv[t.slug],j=(e,t)=>e.famAgeI[q(t)]||e.ageI0,Y=(e,t)=>e.famGrowthI[q(t)]||e.grI0; function W(e,t){
const n=e.ageOv&&null!=e.ageOv[t.slug]?e.ageOv[t.slug]:K(e,t); return o(s(30,null==n?N(e,t):n)/365) } function G(e){
return o(s(1,(e.chains||[]).length)) } function Q(e,t,n){
return H(e,t,n,e.map(()=>1)) } function H(e,t,n,s){
const r=e.length?e[0].length:0,o=Array.from({
length:r } ,()=>Array(r).fill(0)),l=Array(r).fill(0); for(let n=0; n<e.length; n++){
const a=e[n],i=s[n],c=t[n]*i; for(let e=0; e<r; e++){
if(!a[e])continue; l[e]+=a[e]*c; const t=a[e]*i; for(let n=e; n<r; n++)a[n]&&(o[e][n]+=t*a[n]) } } for(let e=0; e<r; e++){
for(let t=e+1; t<r; t++)o[t][e]=o[e][t]; o[e][e]+=n[e]||0 } return $(o,l) } const V=["growthcap","age","ageyoung","chn"]; function X(e,t,n,r){
const o=e=>we(n,e),l=W(e,t),a=[1,R(t)]; if(o("growthcap")&&a.push(B(e,t)),o("age")&&a.push(l),o("ageyoung")&&a.push(s(0,-l)),o("chn")&&a.push(G(t)),o("cat"))for(const e of r)a.push(I(t)===e?1:0); return o("noise")&&a.push(S(t.slug,n.noiseSeed||1)),a } function J(e,t){
let n=2; for(const s of V)if(we(e,s)){
if(s===t)return n; n++ } return-1 } function Z(e,n,o,l,a,i){
const c=we(o,"cat")?se([...new Set(n.map(I))]):[],u=o.join("|")+"#"+c.join("|")+"#"+(o.noiseSeed||0); e._vf||(e._vf={
}
); const d=e._vf[u]||(e._vf[u]={
}
),f=n.map(t=>{
const n=t.slug+"|"+I(t); return d[n]||(d[n]=X(e,t,o,c)) } ),g=n.map(ye),h=[0,0]; for(const e of V)we(o,e)&&h.push(l[e]||1); we(o,"cat")&&h.push(...c.map(()=>l.cat||128)),we(o,"noise")&&h.push(1); const p=we(o,"huber")?function(e,n,o,l){
let a=l?l.slice():Q(e,n,o); for(let l=0; l<12; l++){
const l=n.map((t,n)=>t-E(a,e[n])),i=k(l),c=1.994097*k(l.map(e=>t(e-i))); if(c<=1e-9)break; a=H(e,n,o,l.map(e=>r(1,c/s(t(e),1e-15)))) } return{
w:a } } (f,g,h,i&&i.length===h.length?i:null).w:Q(f,g,h); let m=null; if(a){
m={
}
; const t={
}
; for(const s of n){
const n=I(s),r=t[n]||(t[n]=[0,0]); r[0]+=T(s)-E(p,X(e,s,o,c)),r[1]++ } for(const e in t)m[e]=t[e][1]>=8?t[e][0]/(t[e][1]+a):0 } return{
w:p,terms:o.slice(),catKeys:c,pp:m } } function ee(e,t,n){
return E(t.w,X(e,n,t.terms,t.catKeys))+(t.pp&&t.pp[I(n)]||0) } function te(e){
return k(e.map(e=>n(t(e)))) } function ne(e,t,n,s,r,o){
const l=[]; for(const[a,i]of r){
const r=Z(e,a,t,n,s,o); o||(o=r.w); for(const t of i)l.push(ee(e,r,t)-T(t)) } return{
miss:te(l),errs:l,n:l.length } } const se=(e,t)=>e.slice().sort(t),re=(e,t)=>e.listed_at<t.listed_at?-1:e.listed_at>t.listed_at?1:y(e,t); function oe(e,t,n,s,r){
const o=Z(e,t,n,s,r); return ne(e,n,s,r,t.map((e,n)=>[t.filter((e,t)=>t!==n),[e]]),o.w) } function le(e,t,n,s,r){
const o=se(t.filter(ke),re),l=[]; for(let e=30; e<o.length; e+=2)l.push([o.slice(0,e),o.slice(e,e+2)]); return ne(e,n,s,r,l,null) } function ae(e,t,n,s,r,o){
const i=Z(e,t,n,s,r),c="size"===o?1:"noise"===o?i.w.length-1:J(n,o); if(c<0)return null; const u=a(i.w[c]),d=ue(ie); let f=0; for(let o=0; o<200; o++){
const o=Z(e,t.map(()=>t[l(d()*t.length)]),n,s,r,i.w); a(o.w[c])===u&&f++ } return p(f/200) } const ie=20261114,ce=Number.isFinite; function ue(e){
let t=e>>>0; return function(){
t=t+1831565813>>>0; let e=t; return e=Math.imul(e^e>>>15,1|e),e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296 } } function de(e,t,n,r,a,i){
const c=W(e,t),u=function(e,t){
return h(F(e,t),-50,100)/100 } (e,t),d=e=>we(n,e),f=[1]; if(d("age")&&f.push(c),d("age2")&&f.push(c*c),d("ageyoung")&&f.push(s(0,-c)),d("fam"))for(const e of r)f.push(q(t)===e?1:0); if(d("cat"))for(const e of a)f.push(I(t)===e?1:0); if(d("size")&&f.push(R(t)),d("growth")&&f.push(u),d("chn")&&f.push(G(t)),d("catshare")&&f.push(((e,t)=>{
const n=e[I(t)]||[0,0],s=e["F:"+q(t)]||[0,0]; return.6*(n[1]+2)/(n[0]+4)+.4*(s[1]+2)/(s[0]+4) } )(i,t)),d("relsize")){
const e=i["T:"+I(t)]||[]; f.push(e.length?R(t)-o(s(1,e[l(e.length/2)])/1e8):0) } return d("size2")&&f.push(R(t)*R(t)),d("offlist")&&f.push(_(e,t)?1:0),d("noise")&&f.push(S(t.slug,n.noiseSeed||1)),f } function fe(e,t,n){
const s={
}
; let r=1; for(const o of he){
if(!we(e,o))continue; const l="fam"===o?t.length:"cat"===o?n.length:1; s[l>1?o+"#":o]=l>1?[r,r+l]:r,r+=l } return s } function ge(e,t,n,s,r,o){
if(null!=e.growthOv||null!=e.ageOv)return de(e,t,n,s,r,o); const l=n.join("|")+"#"+(n.noiseSeed||0)+"#"+s.length+"/"+r.length; e._of||(e._of={
}
); const a=e._of[l]||(e._of[l]={
}
); return a[t.slug]||(a[t.slug]=de(e,t,n,s,r,o)) } const he=["age","age2","ageyoung","fam","cat","size","growth","chn","catshare","relsize","size2","offlist","noise"]; function pe(e,o,l,a,i){
e._famAll||(e._famAll=se([...new Set(e.pr.map(q))]),e._catAll=se([...new Set(e.pr.map(I))])); const c=we(l,"fam")?e._famAll:[],u=we(l,"cat")?e._catAll:[],f=function(e){
const t={
}
,n={
}
; for(const s of e){
const e=I(s),r=t[e]||(t[e]=[0,0]); r[0]++,hasToken(s)&&r[1]++; const o=t["F:"+q(s)]||(t["F:"+q(s)]=[0,0]); o[0]++,hasToken(s)&&o[1]++,(n[e]||(n[e]=[])).push(s.tvl_usd) } for(const e in n)t["T:"+e]=se(n[e],ve); return t } (o),g=o.map(t=>ge(e,t,l,c,u,f)),p=o.map(e=>(i||d)(e)),m=[0]; for(const e of he){
if(!we(l,e))continue; const t="fam"===e?c.length:"cat"===e?u.length:1,n="fam"===e?16:"cat"===e?32:.5; for(let e=0; e<t; e++)m.push(n) } const _=function(e,o,l,a){
const i=e.length?e[0].length:0; let c=Array(i).fill(0); if(a)for(let e=0; e<r(i,a.length); e++)c[e]=a[e]; const u=e.map(e=>{
const t=[]; for(let n=0; n<i; n++)e[n]&&t.push(n); return t } ); for(let r=0; r<12; r++){
const r=Array.from({
length:i } ,()=>Array(i).fill(0)),a=Array(i).fill(0); for(let t=0; t<e.length; t++){
const s=e[t],l=u[t]; let i=0; for(const e of l)i+=c[e]*s[e]; i=h(i,-30,30); const d=1/(1+n(-i)),f=d*(1-d),g=o[t]-d; for(let e=0; e<l.length; e++){
const t=l[e]; a[t]+=s[t]*g; const n=f*s[t]; for(let o=e; o<l.length; o++)r[t][l[o]]+=n*s[l[o]] } } for(let e=0; e<i; e++)for(let t=e+1; t<i; t++)r[t][e]=r[e][t]; for(let e=0; e<i; e++)r[e][e]+=l[e]||0,a[e]-=(l[e]||0)*c[e]; const d=$(r,a); let f=0; for(let e=0; e<i; e++)c[e]+=d[e],f=s(f,t(d[e])); if(f<1e-5)break } return c } (g,p,m,a); return{
w:_,terms:l.slice(),famKeys:c,catKeys:u,m:f,base:Ae(p)/s(1,p.length),cal:{
a:1,b:0 } } } function me(e,t,n){
if(!t.terms.length){
const e=h(t.base,.02,.9); return o(e/(1-e)) } return h(E(t.w,ge(e,n,t.terms,t.famKeys,t.catKeys,t.m)),-30,30) } const _e=e=>new Set(e.map(e=>e.slug)); function be(e,t,n,s){
const r=t.filter(e=>e.slug!==s.slug),o=pe(e,r,n.terms); return o.cal=n.oof?De(r.map(e=>n.oof[e.slug]),r.map(d)):n.cal,o } function tokenOdds(e,t,s){
const r=(t=t.fit||t).cal.a*me(e,t,s)+t.cal.b; return h(1/(1+n(-h(r,-30,30))),.02,.9) } const ve=(e,t)=>e-t,we=(e,t)=>e.includes(t),ye=T,ke=e=>e.listed_at,Ae=e=>e.reduce((e,t)=>e+t,0),Ce=(e,t)=>e.reduce((e,n)=>e+t(n),0)/e.length; function xe(e,t){
return e.reduce((e,n,s)=>e+(n-t[s])*(n-t[s]),0)/e.length } function Se(e,t){
const n=se(e.map((e,n)=>[e,t[n]]),(e,t)=>e[0]-t[0]),s=Array(n.length); let r=0; for(; r<n.length; ){
let e=r+1; for(; e<n.length&&n[e][0]===n[r][0]; )e++; for(let t=r; t<e; t++)s[t]=(r+e+1)/2; r=e } const o=Ae(t),l=t.length-o; if(!o||!l)return.5; let a=0; return n.forEach((e,t)=>{
1===e[1]&&(a+=s[t]) } ),(a-o*(o+1)/2)/(o*l) } function $e(e,t,s,r,o){
const l=me(e,t,s); r.lg.push(l),r.ps.push(h(1/(1+n(-l)),.02,.9)),r.ys.push((o||d)(s)),r.sl.push(s.slug) } function Ee(e){
return{
brier:xe(e.ps,e.ys),auc:Se(e.ps,e.ys),logits:e.lg,y:e.ys,sl:e.sl } } function Oe(e,t,n,s){
const r={
ps:[],ys:[],lg:[],sl:[] } ,o=[]; let l=null; for(const[a,i]of n){
const n=pe(e,a,t,l,s); l=n.w,o.push(n.w),i.forEach(t=>$e(e,n,t,r,s)) } return{
...Ee(r),fw:o } } function Pe(e,t,n){
const s=se(e.pr,y),r=[]; for(let e=0; e<10; e++)r.push([s.filter((t,n)=>n%10!==e),s.filter((t,n)=>n%10===e)]); return Oe(e,t,r,n) } function Le(e,t){
const n=se(e.pr,re),s=[]; for(let e=100; e<n.length; e+=6)s.push([n.slice(0,e),n.slice(e,e+6)]); return Oe(e,t,s) } function De(e,t){
let n=1,s=0; for(let r=0; r<12; r++){
let r=0,o=0,l=1e-8,a=0,i=1e-8; for(let c=0; c<e.length; c++){
const u=e[c],d=qe(u,{
a:n,b:s } ),f=d-t[c],g=d*(1-d); r+=f*u,o+=f,l+=g*u*u,a+=g*u,i+=g } const c=l*i-a*a; if(!c)break; n-=(i*r-a*o)/c,s-=(l*o-a*r)/c } return{
a:n,b:s } } function qe(e,t){
return h(1/(1+n(-h(t.a*e+t.b,-30,30))),.02,.9) } function Ie(e,s,r,l,a){
const i=(e,t,s,r,o)=>e.length?p(e.filter((e,l)=>{
const a=n(-e),i=t[l]||[1,1,1,1]; return a>=n(-r)*(o?i[2]:i[0])&&a<=n(-s)*(o?i[3]:i[1]) } ).length/e.length):0,c=e=>e.length?p(e.filter(e=>t(e)<=o(3)).length/e.length):0; return{
loo_2575:i(e,l,r.q25,r.q75,!1),loo_1090:i(e,l,r.q10,r.q90,!0),loo_3x:c(e),wf_2575:i(s,a,r.q25,r.q75,!1),wf_1090:i(s,a,r.q10,r.q90,!0),wf_3x:c(s),n_loo:e.length,n_wf:s.length } } const Me={
Ethereum:2.5,Polygon:.02,Solana:.01,Binance:.08,Avalanche:.1,Mantle:.03,Sui:.02,Aptos:.02,Near:.02,Bitcoin:1.5 } ; "Base|Arbitrum|Optimism|Linea|Scroll|Blast|Unichain|Monad|Tron|zkSync Era".split("|").forEach(e=>Me[e]=.05); const Re=e=>Me[e]??.25,SCENARIO={
ticket:1e4,drop:.075,tbill:.04,farmRate:25,weeks:12,kappa:.5 } ,Te="Leveraged Farming",Fe=(()=>Object.fromEntries("Curators|vault|Deposit in|vault|dep d2;;Dexs|swap pool|LP|swap route|USDC pair ±10%;;Lending|supply market|Supply to|market|supply; cap{cap};;CDP|mint vault|Mint via|mint|collat{alloc}; <40%;;Basis|basis vault|Run basis on|hedge|L/S perp; roll<0;;Prediction|market|Buy YES on|market|YES; resolve;;RWA|asset pool|Buy via|asset|asset held;;Yield|vault|Deposit in|vault|dep d2;;Staking|staking pool|Stake via|validators|delegate; unbond{hd}d;;Derivatives|perp market|Trade on|pair|hedged; fund;;Chain|app hub|Use|app|txs x3; bridge{cap};;Payments|payment route|Pay via|route|pay{cap}; B d14;;Privacy|shielded pool|Shield via|shield|shielded; d28;;Other|app surface|Use|surface|$10 test".split(";;").map(e=>{
const[t,n,s,r,o]=e.split("|"); return[t,[n,s,r,o]] } )))(),Be=Object.fromEntries("Curators|dep held;;Dexs|LP ≥80%;;Lending|health>2;;CDP|LTV<40%;;Basis|hedge ≥80%;;Prediction|hold;;RWA|asset held;;Yield|dep held;;Staking|delegate d7;;Derivatives|hedge ≥80%;;Chain|wkly txs;;Payments|wkly pay;;Privacy|shielded;;Other|txs ≥3/wk".split(";;").map(e=>e.split("|"))),Ke=Object.fromEntries("Farm|Yield;;Stablecoin Wrapper|Yield;;CeDeFi|Yield;;Decentralized BTC|RWA;;Anchor BTC|RWA;;Dual-Token Stablecoin|CDP;;CDP Manager|CDP;;Cross Chain Bridge|Chain;;Collateral Markets|Lending;;Crypto Card Issuer|Payments;;Indexes|RWA;;Interest Rate Derivatives|Derivatives".split(";;").map(e=>e.split("|"))),Ue=Object.fromEntries("Liquidity Manager|vault;;Leveraged Farming|loop vault;;Options|options market;;Bridge|bridge route;;Uncollateralized Lending|credit pool;;Insurance|cover pool;;Governance Incentives|gov hub;;OTC Marketplace|OTC desk;;CDP Manager|managed CDP".split(";;").map(e=>e.split("|"))); function optionalSteps(t,n,s,o,l,a,i,d,f,g,h,p,_,b,v,w,y){
const k=t.change_7d,A=[["EARLY-EXIT",null!=k&&k<=-20,"Early-exit d7: $"+c(d)+" hold "+h,7,0,-k||0],["HEDGE",null!=k&&k<=-10||"Derivatives"===o||"Basis"===o,"Hedge d14: ≥80% $"+c(d)+"; cut TVL<"+h,14,1,null!=k&&k<=-10?-k:12],["LIQ CHECK",l<1e7,"Liq d5: guard $"+c(f)+"; abort<$"+c(5*d),5,0,r(1e7/l*10,50)],["STRESS",n<.6,"Stress d21: "+m(n)+"% $"+c(s||0)+"; abort<60%",21,0,100*(.6-n)],["REBALANCE",!!(b&&Re(b)>2*v),"Rebalance d10: "+y+" $"+u(v)+" vs "+w+" $"+u(Re(w))+"; shift $"+c(e(.25*d))+" >2x",10,1,b?Re(b)/v*5:0],["REDEEM","RWA"===o||"Payments"===o,"Redeem d14: $"+c(e(.05*d))+" "+p,14,1,8]].filter(e=>e[1]).sort((e,t)=>t[5]-e[5]); return[A.slice(0,4),A.slice(4).map(e=>e[0].split(" ")[0])] } function farmPlan(n,r,o,l,a){
const i=r.name||r.slug,d=r.tvl_usd,g=(e=>((e.chains||[])[0]?e.chains:["Ethereum"]).reduce((e,t)=>Re(t)<Re(e)?t:e))(r),h=Re(g),_=K(n,r),v=null==_?45:_>=730?30:_>=365?45:60,w=s(84,v+24),y=l>=.75?21:l>=.6?24:28,k=r.change_7d<=-10?w-14:w,A=Ke[r.category||""]||q(r),C=r.category||"Other",x=Fe[A]||Fe.Other,S=Ue[C]||x[0],$=(r.chains||[])[0]?r.chains:[g],E=se($.filter(e=>e!==g),(e,t)=>Re(e)-Re(t))[0]||null,O=E||g,P=r.slug+"@"+g,L=r.slug+"@"+O+"#2",D=i+" "+S+" on "+g,M=i+" "+(x[2]||S)+" on "+O,R=[x[1]+" "+D+" ("+P+")","Add "+M+" ("+L+")"],T="OTC Marketplace"===C?"quote filled":"Insurance"===C?"cover held":"Governance Incentives"===C?"delegate+vote wkly":Be[A]||Be.Other,F={
Basis:5e3,Derivatives:5e3,Staking:8400 } [A]||8e3,B=null==_?"age?":(_/365).toFixed(1)+"y",U=f(r)?"7d?":"7d "+(r.change_7d>=0?"+":"")+r.change_7d.toFixed(1)+"%",N=i+": $"+(d/1e6).toFixed(1)+"M, "+U+", "+B+", "+g+".",z=" (no-age "+m((n.oddsNoAge||{
}
)[r.slug]??l)+"%)",j="implied $"+c(o||0),Y=$,W=E,G=Y.length,Q=G>1?"via "+g+" ("+Y.slice(0,3).join("+")+(G>3?"+"+(G-3):"")+")":"1ch "+g,H=f(r)?"7d?":r.change_7d<=-10?"falling: halve":r.change_7d>=10?"rising":"flat",V=I(r),X=se(n.all.filter(e=>I(e)===V),(e,t)=>t.tvl_usd-e.tvl_usd),J=X.findIndex(e=>e.slug===r.slug)+1,Z=se([X[J-2],X[J]].filter(Boolean),(e,n)=>t(e.tvl_usd-d)-t(n.tvl_usd-d))[0],ee=X.filter(e=>e.listed_at&&"aside"!==n.lanes[e.slug].lane),te=ee.length?m(ee.filter(hasToken).length/ee.length):0,ne=e=>"$"+(e*d/1e6).toFixed(1)+"M",re=f(r)?.75:r.change_7d<=-10?.85:r.change_7d>=10?.7:.75,oe=ne(re),le=(ne(re+.15),new Date(Date.parse(n.asOf)+864e5*w).toISOString().slice(0,10)),ae=e(F*(null!=r.change_7d&&r.change_7d<=-10?.3:.6)),ie=F-ae,ce=SCENARIO.ticket,ue="SECOND SURFACE",de=J<=3?30:20,fe=F*de,ge=te>=50&&d>=5e7?"strong":te>=25?"mid":"weak",he=(100*F/d).toFixed(3),pe=te<25?2:1,me=te<25?1:2,_e=[["SETUP",g+" $"+u(h)+"/tx; "+(n.watch.has(r.slug)?"watchlist":d>=5e7?"off-list":"early")+"; "+Q+"; $10 test "+P+"; exp "+le,0,1],["QUALIFY",C+": "+R[0]+"; "+x[3].split("{pool}").join("$"+c(fe)).split("{cap}").join("$"+c(e(.25*F))).split("{alloc}").join("$"+c(F)).split("{hd}").join(v)+"; $"+c(F)+" ($"+c(ae)+" d1+$"+c(ie)+" d3); "+H+("Dexs"===A?"; abort if swap >30bps":"")+"; "+he+"% TVL; "+T+"; guard>=$"+c(fe)+" ("+de+"x) abort; odds "+m(l)+"%"+z,pe,2],["AUDIT","Audit d"+me+" age"+_+"d cat#"+J+"/"+X.length+" ("+te+"%); exit<"+oe+(te>=50?" Freq pts":te>=25?" Mid APR":" Rare APR")+"; peer "+(Z?Z.slug+" $"+(Z.tvl_usd/1e6).toFixed(1)+"M":"none"),me,0],[ue,R[1]+"; $"+c(ce-F)+" reserve $"+u(Re(O))+"/tx on "+O+" ("+G+"ch listed"+(W&&Re(W)>4*h?"; gas x"+(Re(W)/h).toFixed(1)+" — delayed":"")+(W?")":"; same chain, no 2nd listed)"),W&&Re(W)>4*h?7:3,2,null,W?Re(O):h],["TRACK","Log "+P+(h>=1?" biwklyx6":" wklyx12")+"; d21"+(Z?"; peer "+Z.slug+" "+((d-Z.tvl_usd)/1e6).toFixed(1)+"M":""),h>=1?14:7,0],["CADENCE","Repeat "+(f(r)||Math.abs(r.change_7d)<10?"wk3,5,7,9,11":r.change_7d>=10?"wk2,4,6,8,10":"wk4,6,8,10,12")+" to $"+c(F)+" "+D+"; tr2 $"+c(e(F*l))+" at odds "+m(l)+"%; keep "+T+" ("+he+"%)",14,10],["HOLD","Hold "+v+"d; odds "+m(l)+"%"+z+"; lock d"+(l>=.6?w-14:w),21,1],["SNAPSHOT LOG","Snap "+P+" d"+y+"-"+(y+14),y,0],["CLAIM","Claim "+P+" wkly d"+(w-14)+" x3 "+j+" @"+m(l)+"%; sell",w-14,6],["EXIT","Unwind "+D+" <$5/h/TVL<"+oe+"; "+j+"; revoke "+le,k,2]],[be,ve]=optionalSteps(r,l,o,A,d,0,0,F,fe,0,oe,D,0,W,h,O,g); ve.length&&(_e[0][1]+="; deferred "+ve.join("+")); const we=be.length,ye=be.map(e=>e[0].split(" ")[0].toLowerCase()); for(const e of be)_e.push([e[0],e[2],e[3],e[4]||0,20,"REBALANCE"===e[0]?s(h,Re(O)):void 0]); _e.sort((e,t)=>e[2]-t[2]); const ke={
Dexs:5,Derivatives:3,Basis:3,Prediction:25,Chain:5 } [A]||{
[Te]:5,Options:3,"OTC Marketplace":10 } [C]||0,Ae="Lending"===A?{
frac:.25,rate:.05,label:"borrow" } :"CDP"===A?{
frac:.4,rate:.02,label:"stab" } :C===Te?{
frac:.5,rate:.06,label:"borrow" } :null,Ce={
Dexs:[40,"IL"],Staking:[15,"slash"],Lending:[10,"baddebt"],Derivatives:[15,"funding"],Prediction:[20,"resol"],Chain:[10,"bridge"] } [A]||("OTC Marketplace"===C?[15,"escrow"]:null); let xe=0,Se=0,$e=0,Ee=0; const Oe="Chain"===A||"Bridge"===C; let Pe=0,Le=0; const De=_e.map((e,t)=>{
const n=(e=>{
const t="QUALIFY"===e; let n=0,s=0; const r=[],o=(Oe&&"SETUP"===e)+(W&&e===ue)+("EXIT"===e?+Oe+(W?1:0):0); if(o&&(n+=2.5*o,xe+=2.5*o,r.push("bridge $"+u(2.5*o))),ke&&(t||"CADENCE"===e||"Prediction"!==A&&"EXIT"===e)){
const t="CADENCE"===e?5:1,n=ke*t*F/1e4; s+=n,Se+=n,r.push("slip "+ke+"bps"+(t>1?"x5":"")+" $"+u(n)) } if(Ae&&t){
const e=Ae.frac*ce*Ae.rate*v/365; s+=e,$e+=e,r.push(Ae.label+" "+m(Ae.rate)+"% $"+u(e)) } if(Ce&&t){
const e=Ce[0]*ce/1e4; s+=e,Ee+=e,r.push(Ce[1]+" hc "+Ce[0]+"bps $"+u(e)) } return{
flat:n,ex:s,pt:r,bg:o } } )(e[0]); Pe+=p(n.ex)+n.flat; const s=e[3]*(e[5]??h); Le+=s; const r=p(s+n.flat+n.ex),o="$"+u(r)+(n.pt.length?" (gas $"+u(s)+"+"+n.pt.join("+")+")":" gas"),l=null!=e[4]?e[4]:"TRACK"===e[0]?120-15*we:"SNAPSHOT LOG"===e[0]?50-5*we:"AUDIT"===e[0]?20:10+5*e[3]+5*n.bg,a=e[1]+". "+l+"min, "+e[3]+"tx, "+o+"."; return{
tag:e[0],action:a,text:N+" Day "+e[2]+" · "+a,day:e[2],minutes:l,tx:e[3],cost:r } } ); let qe=0; for(const e of De)qe+=e.minutes; const Ie=p(Le),Me=p(Pe),Ne=p(Ie+Me),ze={
steps:De,fees:Ne,alloc:F,capital:F,days:w,lock_days:w,lock_hours:24*w,gas_fees:Ie,extra_fees:Me,bridge_fees:p(xe),slip_fees:p(Se),borrow_fees:p($e),risk_fees:p(Ee),minutes:qe,hours:p(qe/60),exec:{
ch:g,gas:u(h),cr:J,cn:X.length,crate:te,nc:G,pm:fe,exp:le,cf:ge } } ,je=verdictOf({
tvl:d,implied:o||0,odds:l,range_lo:a } ,ze,SCENARIO),Ye={
}
; for(const e of De)Ye[e.tag]=e; "Skip"===je.verdict&&(Ye.QUALIFY.action="SKIP $10k: "+Ye.QUALIFY.action,Ye.QUALIFY.text=N+" Day "+Ye.QUALIFY.day+" · "+Ye.QUALIFY.action); const We=(e,t)=>{
e.text+=t,e.action+=t } ; We(Ye.SETUP," Shape "+De.length+" ("+(we?"core+"+ye.join("+"):"core")+")"); const Ge=(Ne+je.carry+SCENARIO.farmRate*ze.hours)/w,Qe=Ge/F*1e4; ze.exec.sf=D,ze.exec.pc=p(Qe),We(Ye.AUDIT," Pace >=$"+u(Ge)+"/d "+D),"Marginal"===je.verdict&&We(Ye.QUALIFY,(je.net_per_hour>=25?" Near: $"+u(je.net_per_hour)+"/h clears; blocked: "+(l<.6?"odds "+m(l)+"% <60%":"P25 $"+u(je.nph_lo)+"/h")+" ("+je.stress_cells+"/6)":" Near: $"+u(je.net_per_hour)+"/h gap $"+u(25-je.net_per_hour)+" (P25 $"+u(je.nph_lo)+"/h, "+je.stress_cells+"/6)")+(null==je.req_ticket?"no ticket; add "+L+" if odds>=60% d21":"req $"+c(je.req_ticket)+" clears: $"+c(ae)+" d1 + $"+c(ie)+" d3 "+L+" d21")),"Farm"===je.verdict&&We(Ye.QUALIFY," Clears $25/h (req $"+c(je.req_ticket)+", P25 $"+u(je.nph_lo)+"/h, "+je.stress_cells+"/6)"); const He=" Abort <$"+u(je.slice/w)+"/d d21"; return We(Ye.TRACK,He),We(Ye.CADENCE,He),We(Ye.CLAIM," R$"+e(je.slice)+" slice @7.5% ($"+e(je.slice/s(l,.01))+", P25 $"+e((a||0)*SCENARIO.drop*je.sh)+"). Net $"+c(je.net)+" ($"+u(je.net_per_hour)+"/h); yield=slice (no APR field)"),We(Ye.AUDIT," BE"+(null==je.pays_from?"n/a":b(je.pays_from)+"%")+"."),We(Ye.EXIT," "+(null==je.req_ticket?"None ≤$1M clears.":"$"+c(je.req_ticket)+" clears $25/h.")),ze } function verdictOf(e,t,n){
const s=t.capital||n.ticket,o=n.kappa*e.tvl,l=n.tbill*n.weeks/52,a=t.fees,i=t.hours,c=e.implied,u=e.range_lo,d=(t.alloc||s)/s,f=e=>e*(1-3*(1-d)/84),g=f(s)/(f(s)+o),h=c*n.drop*g,m=s*l,_=t.gas_fees,b=t.extra_fees||0,v=e=>_+b*e/1e4,y=p(p(h)-a-p(m)),k=y/i,A=null==u?null:.05*u*g-a,C=null==e.odds||e.odds>=.6,x=null==A||A>0,S=k>=n.farmRate&&C&&x?"Farm":y>0?"Marginal":"Skip",$=c*g,E=$>0?w((a+m)/$):null,O=$>0?w((a+m+n.farmRate*i)/$):null,P=((e,t,n)=>{
if(e(t))return t; for(; n<1e6&&!e(n); )t=n,n=r(1e6,1.15*n); if(!e(n))return null; for(let s=0; s<40; s++){
const s=(t+n)/2; e(s)?n=s:t=s } return Math.ceil(n) } )(e=>{
const t=(e=>c*n.drop*f(e)/(f(e)+o)-v(e)-e*l)(e),s=null==u?1:.05*u*f(e)/(f(e)+o)-v(e); return t/i>=n.farmRate&&C&&s>0 } ,100,115); let L=0,D=null; if(null!=u){
D=p(p(u*n.drop*g)-a-p(m)); for(const e of[.02,.05,.1])for(const t of[u,c])t*e*g-a-m>0&&L++ } const q="Farm"===S&&null!=D&&p(.02*e.range_lo*g)-t.fees-p(m)>0&&L>=5; return{
slice:p(h),sh:g,carry:p(m),net:y,net_per_hour:p(k),net_per_lockhour:p(y/(t.lock_hours||24*i)),verdict:S,pays_from:E,clears_from:O,req_ticket:P,nph_lo:null==D?null:p(D/t.hours),robust:q,stress_cells:L } } function Ne(t,r,o,l,a,i,c,u){
const d=[],f=(e,t,n,s)=>d.push({
step:e,field:t,mult:n,usd:s } ),g=n(o.w[0]),h=n(o.w[1]*R(r)); f("TVL","tvl_usd @"+t.asOf,null,r.tvl_usd),f("Base",t.cm.length+" comps",w(g),e(r.tvl_usd*g)),f("Size",v(o.w[1])+"xln $"+e(r.tvl_usd/1e6)+"M/100M",w(h),e(r.tvl_usd*g*h)); let _=r.tvl_usd*g*h; const b=W(t,r),y={
growthcap:B(t,r),age:b,ageyoung:s(0,-b),chn:G(r) } ,k=e=>l.ladder.find(t=>t.id===e)||{
}
,A=e=>k(e).term||e,C=e=>" LOO "+(null==e.loo_from?"n/a":"x"+e.loo_from+"->x"+e.loo)+" WF "+(null==e.wf_from?"n/a":"x"+e.wf_from+"->x"+e.wf); for(const t of V){
const s=k(t),r=J(o.terms,t),a=r>=0?o.w[r]:0,i="c"+w(a)+" λ"+(l.lambdas[t]||"-")+C(s)+" s"+(null==s.sign?"n/a":m(s.sign)+"%"); if(we(o.terms,t)){
const s=n(a*y[t]); _*=s,f(A(t),i,w(s),e(_)) } else f(A(t)+" · not kept",i,1,e(_)) } if(we(o.terms,"cat")){
const t=o.catKeys.indexOf(I(r)),s=t>=0?o.w[2+V.filter(e=>we(o.terms,e)).length+t]:0,a=k("cat"),i=n(s); _*=i,f("Cat ridge",I(r)+" mult x"+v(i)+" λ"+(l.lambdas.cat||128)+C(a)+" s"+(null==a.sign?"n/a":m(a.sign)+"%"),w(i),e(_)) } return f("Launch","TVLxmult",null,p(i)),f("Odds","Platt",w(a),null),f("Implied",p(i)+" x "+w(a),null,c),d } function ze(s,r,l){
return se(s.cm,(e,n)=>t(o(e.tvl_usd/r.tvl_usd))-t(o(n.tvl_usd/r.tvl_usd))||y(e,n)).slice(0,5).map(t=>({
name:t.name,tvl:t.tvl_usd,ratio:w(t.mcap_usd/t.tvl_usd),fit_said:e(t.tvl_usd*n(ee(s,l,t))) } )) } function je(t,s,r){
const o=de(t,s,r.terms,r.famKeys,r.catKeys,r.m),l=[]; let a=1; const i=(e,t)=>{
l.push({
term:e,input:t,mult:v(n(r.w[a]*o[a])) } ),a++ } ,c=K(t,s),u=j(t,s),d=Y(t,s),g=r.terms; we(g,"age")&&i("Age",null==c?"[P25-P75] "+p(u[0]/365)+"-"+p(u[1]/365)+"y, c "+p(N(t,s)/365)+"y":p(c/365)+"y"),we(g,"age2")&&i("Age2","(ln y)^2"); for(const[e,t,n,s]of[["fam",r.famKeys,"Family ","ridge 16"],["cat",r.catKeys,"Category ","ridge 32"]])if(we(g,e))for(const e of t)i(n+e,s); return we(g,"size")&&i("Size","$"+e(s.tvl_usd/1e6)+"M"),we(g,"growth")&&i("Growth",f(s)?"[P25-P75] "+p(d[0])+"-"+p(d[1])+"%, c "+p(t.famGrowth[q(s)]??0)+"%":p(s.change_7d)+"% obs"),we(g,"catshare")&&i("Share",I(s)),l.unshift({
term:"Base rate",input:t.pr.length+" peers",mult:v(n(r.w[0])) } ),l } function impliedOf(t,n){
return e(t*n) } function buildRows(o,l,a,d,g,h,m){
const v=o.pr,k=_e(v),A=o.ranked.map(t=>{
const c=t.tvl_usd*n(ee(o,l,t)),u=k.has(t.slug)?be(o,v,d,t):d,b=w(tokenOdds(o,u,t)),y=impliedOf(c,b),A=o.aCh,C=w(tokenOdds(o,u,i({
}
,t,{
change_7d:(t.change_7d||0)+5 } ))),x=A[t.slug],S=null==x?N(o,t):x,$=w(tokenOdds(i({
}
,o,{
growthOv:{
}
,aCh:i({
}
,A,{
[t.slug]:S+365 } ) } ),u,t)),E=null==x?j(o,t):null,O=f(t)?Y(o,t):null; let P=b,L=b; if(E||O)for(const e of E||[x])for(const n of O||[t.change_7d]){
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
change_7d:n } )); P=r(P,l),L=s(L,l) } const D=h.oddsQ[t.slug],q=E||O?{
q10:r(D.q10,P),q25:r(D.q25,P),q75:s(D.q75,L),q90:s(D.q90,L) } :D,I=E||O?L-P+1.25:1,M=e(c*n(-g.q75*I)*q.q25),R=farmPlan(o,t,y,b,M),T=verdictOf({
tvl:t.tvl_usd,implied:y,odds:b,range_lo:M } ,R,m||SCENARIO),F=o.watch.has(t.slug); return{
slug:t.slug,name:t.name,category:t.category,chains:t.chains||[],tvl:t.tvl_usd,change_7d:t.change_7d,age_days:A[t.slug],age_src:t.listed_at||null,imp:((null==x?"age":"")+(f(t)?" growth":"")).trim(),imp_lo:w(P),imp_hi:w(L),age_iv:E?[p(E[0]/365),p(E[1]/365)]:null,gr_iv:O?[p(O[0]),p(O[1])]:null,watchlist:F,token_status:tokenStatus(t),tier:F?"Watchlist":_(o,t)?"Off-list ≥$50M":"Early",launch_value:p(c),odds:b,odds_basis:k.has(t.slug)?"LOO":"full-fit",odds_detail:{
contribs:je(o,t,u) } ,implied:y,range_lo:M,range_hi:e(c*n(-g.q25*I)*q.q75),range_lo90:e(c*n(-g.q90*I)*q.q10),range_hi90:e(c*n(-g.q10*I)*q.q90),waterfall:Ne(o,t,l,a,b,c,y),farm:R,slice:T.slice,carry:T.carry,net:T.net,net_per_hour:T.net_per_hour,net_per_lockhour:T.net_per_lockhour,verdict:T.verdict,pays_from:T.pays_from,clears_from:T.clears_from,req_ticket:T.req_ticket,nph_lo:T.nph_lo,robust:T.robust,stress_cells:T.stress_cells,peers:ze(o,t,l),sens_growth:C,sens_age:$,odds_strict:o.oddsStrict[t.slug],odds_noage:(o.oddsNoAge||{
}
)[t.slug]??null } } ); A.sort((e,t)=>t.implied-e.implied||y(e,t)); const C=e=>A.slice().sort((t,n)=>n.launch_value*e(n)-t.launch_value*e(t)||y(t,n)); C(e=>e.odds_strict||e.odds).forEach((e,t)=>e.rs=t+1),C(e=>e.odds_noage??e.odds).forEach((e,t)=>e.rna=t+1); const x=n=>(n<0?"-$":"$")+c(t(e(n))); return A.forEach((e,t)=>{
const n=x(e.slice),s=x(e.net),r=x(e.farm.fees),o=x(e.net_per_hour); e.rank=t+1; const l=h.rankRange[e.slug]||{
lo:e.rank,hi:e.rank } ; e.rank_lo=l.lo,e.rank_hi=l.hi,"Farm"===e.verdict?e.verdict_reason="FARM net "+s+" = drop "+n+" - fees "+r+" - carry "+x(e.carry)+"; "+o+"/h, $"+u(e.net_per_lockhour)+"/lock-h ("+e.farm.lock_days+"d)."+(e.robust?" Robust "+x(e.nph_lo)+"/h, "+e.stress_cells+"/6.":""):"Marginal"===e.verdict?e.verdict_reason="MARGINAL "+(e.net_per_hour<25?s+", "+o+"/h < $25/h; clears "+(null==e.clears_from?"n/a":b(e.clears_from)+"%")+(null==e.req_ticket?".":" or $"+c(e.req_ticket)+"."):e.odds<.6?o+"/h; odds "+b(e.odds)+"% < 60%; watch.":o+"/h, odds "+b(e.odds)+"%, P25@5% < "+r+" fees; watch."):e.verdict_reason="SKIP net "+s+" = drop "+n+" - fees "+r+" - carry "+x(e.carry)+"; "+o+"/h."+(null==e.req_ticket?" No ticket ≤$1M.":" $"+c(e.req_ticket)+" clears.") } ),A } const Ye={
CLAIM:"P25 $",AUDIT:" BE",EXIT:"clears",TRACK:"Abort <$",CADENCE:"Abort <$" } ; function stepOk(e){
return e.cost>=0&&e.minutes>0&&e.text.length>=20&&e.text.length<=600&&e.text.includes(e.action)&&(!Ye[e.tag]||e.action.includes(Ye[e.tag])) } function We(e){
return e.all.map(t=>{
const n=e.lanes[t.slug]; return{
slug:t.slug,name:t.name,category:t.category,tvl:t.tvl_usd,lane:n.lane,reason:n.reason } } ) } function Ge(t){
const s=function(e){
const t=se(e.protocols,y),n=new Set(e.watchlist||[]),s={
}
; for(const r of t){
let t,o; const l=D(r); n.has(r.slug)&&!hasToken(r)?(t="ranked",o="Watchlist"):hasToken(r)?g(r)?(t="priced",o=l?"Traded prod":"Traded"):(t="token",o="Recorded"):l?(t="aside",o="Aside: "+l):(t="ranked",o=n.has(r.slug)?"Watchlist":r.tvl_usd>=e.floor_usd?"Off-list":"Early"),s[r.slug]={
lane:t,reason:o } } const r=t.filter(e=>g(e)&&!O[e.category]&&!(e=>{
const t=D(e); return t&&!t.startsWith("product") } )(e)),o=t.filter(e=>"aside"!==s[e.slug].lane&&e.listed_at),l=t.filter(e=>"ranked"===s[e.slug].lane),a={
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
const t=se(e,ve); return[C(t,.25),C(t,.75)] } ,m=p(Object.values(a).filter(e=>null!=e)),_=p(t.filter(e=>!f(e)).map(e=>e.change_7d)); for(const e in c)d[e]=p(c[e]); for(const e in u)h[e]=p(u[e]); return[c,u].forEach(e=>{
for(const t in e)e[t]=k(e[t]) } ),{
asOf:e.as_of,all:t,watch:n,lanes:s,cm:r,pr:o,ranked:l,floor:e.floor_usd,aCh:a,mdnAgeDays:i,famAge:c,famGrowth:u,famAgeI:d,famGrowthI:h,ageI0:m,grI0:_ } } (t),o=function(e){
const t=e.cm,n=te(t.map((e,n)=>k(t.filter((e,t)=>t!==n).map(ye))-T(e))),s=se(t.filter(ke),re),r=[]; for(let e=30; e<s.length; e++)r.push(k(s.slice(0,e).map(ye))-T(s[e])); const o=te(r),a=[{
term:"Flat median",loo:v(n),wf:v(o),kept:!0,verdict:"baseline" } ]; let c=[],u={
}
,d=null,f=oe(e,t,c,u,d),g=le(e,t,c,u,d); a.push({
term:"Size curve",loo:v(f.miss),wf:v(g.miss),loo_from:v(n),wf_from:v(o),kept:!0 } ); const h=[128,512,2048],m="huber:Huber:1;cat:Category:32,64,128;growthcap:Growth;age:Age;ageyoung:U1y hinge;chn:Chains".split(";").map(e=>{
const[t,n,s]=e.split(":"); return{
id:t,label:n,grid:s?s.split(",").map(Number):h } } ); a[1].sign=ae(e,t,[],{
}
,null,"size"); const _=(e,t)=>Math.sqrt(e.miss*t.miss),b=(e,t,n,s,r,o)=>a.push({
term:e,id:t,loo:v(n.miss),wf:v(s.miss),loo_from:v(f.miss),wf_from:v(g.miss),kept:r,sign:o } ); let w=_(f,g); for(const n of m){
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
category:u[t] } )); oe(e,f,r,n,d),le(e,f,r,n,d).miss<s.wf.miss&&c++ } h=p(1-c/16) } const m=o&&a>=.02&&(null==h||h>=.9); b(n.label,n.id,s.loo,s.wf,m,h),m&&(c=c.concat([n.id]),u[n.id]=s.lam,f=s.loo,g=s.wf,w=s.score) } {
const n=oe(e,t,c,u,16),s=le(e,t,c,u,16),r=_(n,s),o=n.miss<f.miss&&s.miss<g.miss&&1-r/w>=.02; b("+ Pooling","pp",n,s,o,null),o&&(d=16,f=n,g=s,w=r) } return{
use:c,lambdas:u,ppK:d,ladder:a,looErrs:f.errs,wfErrs:g.errs } } (s),c=function(e){
const t=Pe(e,[]),n=Le(e,[]),s=(e,t,n,s,r)=>o.push({
term:e,id:t,b10:w(n.brier),auc10:w(n.auc),bwf:w(s.brier),aucwf:w(s.auc),kept:r } ),o=[]; s("Base rate",null,t,n,!0); let i=[],c=t,u=n; const d="Age|age;Age2|age2;Family|fam;Size|size;Growth 7d|growth;Share|catshare;Rel. size|relsize;Size2|size2;Off-list|offlist;Chains|chn;Category|cat;U1y hinge|ageyoung".split(";").map(e=>e.split("|")); for(const[t,n]of d){
const r=i.concat([n]),l=Pe(e,r),d=Le(e,r),f=pe(e,e.pr,r),g=fe(r,f.famKeys,f.catKeys),h=g[n],m=g[n+"#"],_=null!=h?[h,h+1]:m; let b=0; for(let e=_[0]; e<_[1]; e++)b+=l.fw.reduce((t,n)=>t+(a(n[e])===a(f.w[e])),0)/10; const v=b/(_[1]-_[0]),w="offlist"!==n&&l.brier<c.brier&&d.brier<u.brier&&(c.brier-l.brier)/c.brier+(u.brier-d.brier)/u.brier>=.02&&v>=.9; s(t,n,l,d,w),o.at(-1).sign=p(v),w&&(i=r,c=l,u=d) } const f=Pe(e,i),g=Le(e,i),h=De(f.logits,f.y),m=pe(e,e.pr,i); m.cal=h,m.auc10=f.auc,m.aucwf=g.auc,m.oof={
}
,f.sl.forEach((e,t)=>m.oof[e]=f.logits[t]); const _=f.logits.map(e=>qe(e,h)),b=xe(_,f.y),y=xe(g.logits.map(e=>qe(e,h)),g.y),{
bins:k,...A } =function(e,t){
const n=t.length,s=Ae(t)/n; let o=0,a=0; const i=[]; for(let c=0; c<10; c++){
const u=e.map((e,t)=>t).filter(t=>r(9,l(10*e[t]))===c),d=u.length?Ce(u,t=>e[t]):null,f=u.length?Ce(u,e=>t[e]):null; i.push({
bin:c,n:u.length,pred:d&&v(d),obs:f&&v(f) } ),u.length&&(o+=u.length/n*(d-f)*(d-f),a+=u.length/n*(f-s)*(f-s)) } return{
reliability:w(o),resolution:w(a),uncertainty:w(s*(1-s)),brier:w(o-a+s*(1-s)),bins:i } } (_,f.y); return m.brier_decomp=A,m.brier_bins=k,m.cal_b10=b,m.cal_bwf=y,{
ladder:o,use:i,fit:m,tf:f,wf:g } } (s),u=Z(s,s.cm,o.use,o.lambdas,o.ppK),h=c.fit,m=A(se(o.looErrs,ve)),_=function(t,s,r,o,a){
const c=ue(ie),u=e=>l(c()*e),d={
}
,g={
}
,h=t.ranked,p=t.cm,m=t.pr; for(const e of h.concat(p))g[e.slug]=[]; for(const e of h)d[e.slug]=[]; U(t); const _=h.concat(p).filter(e=>f(e)),b=h.concat(p).filter(e=>null==K(t,e)),v=p.length,w=m.length; for(let e=0; e<200; e++){
const e=p.map(()=>p[u(v)]),l=m.map(()=>m[u(w)]),f=i({
}
,t,{
mdnAgeDays:k(l.map(e=>K(t,e)).filter(e=>null!=e)),growthOv:{
}
,ageOv:{
}
}
),A=e=>e[0]+c()*(e[1]-e[0]); for(const e of _)f.growthOv[e.slug]=A(Y(f,e)); for(const e of b)f.ageOv[e.slug]=A(j(f,e)); const C=Z(f,e,s.use,s.lambdas,s.ppK,o.w),x=pe(f,l,r.use,a.w); x.cal=a.cal,h.map(e=>{
const t=tokenOdds(f,x,e); return g[e.slug].push(t),{
slug:e.slug,v:e.tvl_usd*n(ee(f,C,e))*t } } ).sort((e,t)=>t.v-e.v||y(e,t)).forEach((e,t)=>{
d[e.slug].push(t+1) } ); for(const e of p)g[e.slug].push(tokenOdds(f,x,e)) } const x={
}
,S={
}
; for(const t of h){
const n=se(d[t.slug],ve); x[t.slug]={
lo:e(C(n,.05)),hi:e(C(n,.95)) } } for(const e in g){
const t=se(g[e],ve); S[e]=A(t) } return{
rankRange:x,oddsQ:S } } (s,o,c,u,h),b=function(t,s,r){
const o=t.cm,l=t.pr,a=se([...new Set(o.map(I))]),c=[],u=[],h=[],p=[],m=[]; for(const e of a){
const n=o.filter(t=>I(t)!==e),a=Z(t,n,s.use,s.lambdas,s.ppK),i=k(n.map(ye)); for(const n of o)I(n)===e&&(c.push(ee(t,a,n)-T(n)),u.push(i-T(n))); const f=pe(t,l.filter(t=>I(t)!==e),r.use); for(const n of l)I(n)===e&&(h.push(tokenOdds(t,f,n)),p.push(d(n)),m.push(f.base)) } const _=e=>hasToken(e)&&!g(e),b=(l.filter(_),i({
}
,t,{
pr:l.filter(e=>!_(e)) } )),y=Pe(b,r.use),A=pe(b,b.pr,r.use); A.cal=De(y.logits,y.y); const C=Z(t,o,s.use,s.lambdas,s.ppK),x=(s,r,o)=>e(e(s.tvl_usd*n(ee(t,C,s)))*tokenOdds(o,r,s)),S=e=>e.map((e,t)=>t).sort((t,n)=>e[n]-e[t]).slice(0,10).map(e=>t.ranked[e].slug),$=e=>{
const t=Array(e.length); return e.map((e,t)=>t).sort((t,n)=>e[t]-e[n]).forEach((e,n)=>t[e]=n),t } ,E=(e,t)=>{
const n=$(e),s=$(t),r=e.length; return 1-6*n.reduce((e,t,n)=>e+(t-s[n])**2,0)/(r*(r*r-1)) } ,O=(e,n,s,r)=>{
const o=_e(n); return t.ranked.map(l=>{
const a=o.has(l.slug)?be(e,n,s,l):s; return r&&(t.oddsStrict[l.slug]=w(tokenOdds(e,a,l))),x(l,a,e) } ) } ,P=O(t,t.pr,r.fit,!1); t.oddsStrict={
}
,O(b,b.pr,A,!0); const L=S(P),D=e=>S(e).filter(e=>L.includes(e)).length,q=i({
}
,t.aCh); for(const e in q)null!=q[e]&&(q[e]+=365); const M=i({
}
,t,{
aCh:q,mdnAgeDays:U(t)+365,growthOv:{
}
}
),R=pe(M,M.pr,r.use); R.cal=r.fit.cal; const F=O(M,M.pr,R,!1),B=r.use.filter(e=>!e.startsWith("age")),K=Pe(t,B),N=Le(t,B),z=De(K.logits,K.y),j=pe(t,t.pr,B); j.cal=z,t.oddsNoAge={
}
; const Y=t.ranked.map(e=>(t.oddsNoAge[e.slug]=w(tokenOdds(t,j,e)),x(e,j,t))),W=r.use.concat(["offlist"]),G=Pe(t,W),Q=Le(t,W),H=De(G.logits,G.y),V=pe(t,t.pr,W),X=(e,t)=>w(xe(e.logits.map(e=>qe(e,t)),e.y)); V.cal=H; const J=t.ranked.filter(e=>t.watch.has(e.slug)).map(e=>tokenOdds(t,V,e)-tokenOdds(t,r.fit,e)),ne=t.pr.filter(e=>!f(e)),re=i({
}
,t,{
pr:ne } ),oe=Pe(re,r.use),le=Le(re,r.use),ae=De(oe.logits,oe.y); return{
value_cat_miss:v(te(c)),value_cat_flat:v(te(u)),value_cat_n:c.length,odds_cat_brier:w(xe(h,p)),odds_cat_auc:w(Se(h,p)),odds_cat_base:w(xe(m,p)),age_top10:D(F),age_rho:v(E(P,F)),na_b10:X(K,z),na_bwf:X(N,z),na_top10:D(Y),na_rho:v(E(P,Y)),dl_b10:X(G,H),dl_bwf:X(Q,H),dl_wk:v(k(J)),ob_n:ne.length,ob_b10:X(oe,ae),ob_bwf:X(le,ae) } } (s,o,c); return{
ctx:s,vs:o,os:c,vfit:u,ofit:h,bd:m,boot:_,blind:b } } return{
buildRadar:function(e){
const{
ctx:t,vs:r,os:o,vfit:l,ofit:a,bd:i,boot:u,blind:d } =Ge(e),f=buildRows(t,l,r,a,i,u),g=e=>{
const n=tokenOdds(t,a,e),s=u.oddsQ[e.slug]; return[s.q25,s.q75,s.q10,s.q90].map(e=>e/n) } ,h=t.cm.map(g),_=se(t.cm.filter(ke),re).slice(30).map(g),b={
ranked:0,priced:0,token:0,aside:0 } ; for(const e of t.all)b[t.lanes[e.slug].lane]++; const y={
Farm:0,Marginal:0,Skip:0 } ; let A=f[0]; for(const e of f)y[e.verdict]++,e.net_per_hour>A.net_per_hour&&(A=e); const C=function(e,t,n){
const s=te(t.looErrs),r=te(t.wfErrs); let o=0,l=0; for(let a=1; a<=10; a++){
const i=t.use.concat(["noise"]); i.noiseSeed=a; const c=oe(e,e.cm,i,t.lambdas,t.ppK),u=le(e,e.cm,i,t.lambdas,t.ppK); c.miss<s&&u.miss<r&&1-Math.sqrt(c.miss*u.miss/(s*r))>=.02&&ae(e,e.cm,i,t.lambdas,t.ppK,"noise")>=.9&&o++; const d=n.use.concat(["noise"]); d.noiseSeed=a; const f=Pe(e,d).brier,g=Le(e,d).brier; f<n.tf.brier&&g<n.wf.brier&&(n.tf.brier-f)/n.tf.brier+(n.wf.brier-g)/n.wf.brier>=.02&&l++ } return{
vKept:o,oKept:l } } (t,r,o),x=f.filter(e=>e.imp),S=f.filter(e=>!e.imp),$=f.slice(0,10).map(e=>e.slug),E=e=>e.range_hi/s(1,e.range_lo),O={
imp_n:x.length,imp_top10:x.filter(e=>e.rank<=10).length,noimp_overlap:S.slice(0,10).filter(e=>$.includes(e.slug)).length,imp_width_med:v(k(x.map(e=>e.imp_hi-e.imp_lo))),band_imp:p(k(x.map(E))),band_obs:p(k(S.map(E))) } ,P={
version:"radar-8",as_of:t.asOf,scanned:t.all.length,watchlist:(e.watchlist||[]).slice(),lane_counts:b,lane_detail:M(t),comps_n:t.cm.length,peers_n:t.pr.length,rows:f,ledger:We(t),value_ladder:r.ladder,odds_ladder:o.ladder,odds_use:o.use.slice(),noise_value_kept:C.vKept,noise_odds_kept:C.oKept,odds_fit:{
auc10:w(a.auc10),aucwf:w(a.aucwf),cal_b10:w(a.cal_b10),cal_bwf:w(a.cal_bwf),brier_decomp:a.brier_decomp } ,value_fit:{
mult100:v(n(l.w[0])),slope:v(l.w[1]),lam_cat:r.lambdas.cat||null } ,brier_bins:a.brier_bins,range_honesty:Ie(r.looErrs,r.wfErrs,i,h,_),blind:d,c2:O,verdict_counts:y,best_farm:A?{
name:A.name,net_per_hour:A.net_per_hour } :null,total_implied:Ae(f.map(e=>e.implied)),scenario:SCENARIO,ctx:t } ; return P.checks=function(e,t){
const n=e.watchlist.length,s=t.filter(e=>e.watchlist).length,r=new Set(e.ledger.map(e=>e.slug)),o=e.watchlist.every(e=>r.has(e)),l=t.every((e,n)=>e.rank===n+1&&(0===n||t[n-1].implied>=e.implied)),a=Ae(t.map(e=>e.implied)),i=t.every(e=>e.farm.steps.length>=10&&e.farm.steps.length<=14&&e.farm.steps.every(stepOk)&&Math.abs(e.farm.steps.reduce((e,t)=>e+t.cost,0)-e.farm.fees)<=.06&&e.farm.steps.reduce((e,t)=>e+t.minutes,0)===e.farm.minutes),u=e.value_ladder.every(e=>!e.kept||null==e.id||null==e.sign||e.sign>=.9),d=e.lane_counts,f=Ae(Object.values(d))===e.scanned,g=we(e.odds_use,"age")&&we(e.odds_use,"growth")&&e.value_ladder[1].kept&&t.every(e=>e.odds_detail.contribs.some(e=>/age/i.test(e.term))&&e.odds_detail.contribs.some(e=>/growth/i.test(e.term))),h=e.range_honesty||{
}
,p=h.wf_2575>=.35&&h.wf_2575<=.65&&h.wf_1090>=.65&&h.wf_1090<=.92&&t.every(e=>e.range_lo90<e.range_lo&&e.range_lo<e.implied&&e.implied<e.range_hi&&e.range_hi<e.range_hi90),_=(e,t,n,s)=>({
key:e,ok:t,label:n,value:s } ); return[_("recompute",l&&a===e.total_implied,"Table=board","sealed $"+c(a)),_("ranks",l,"Ranks 1-"+t.length,"monotone"),_("watch",o&&s===n,"Watchlist",s+"/"+n+(o?" led":" MISSING: "+e.watchlist.filter(e=>!r.has(e)).join(","))),_("ledger",e.ledger.length===e.scanned,"Ledger",e.ledger.length+"/"+e.scanned),_("plans",i,"Plans",t.length+""),_("gate",u,"Term gate","≥90%"),_("noise",e.noise_value_kept+e.noise_odds_kept===0,"Noise",e.noise_value_kept+e.noise_odds_kept+"/20"),_("ranges",p,"Ranges","WF "+m(h.wf_2575)+"/"+m(h.wf_1090)+" v50/80"),_("lanes",f,"Lanes",d.ranked+"·"+d.token+"·"+d.priced+"·"+d.aside),_("signals",g,"Value terms","size+cat")] } (P,f),P } ,recomputeBoard:function(e,t){
const{
ctx:n,vs:s,vfit:r,ofit:o,bd:l,boot:a } =Ge(e); return buildRows(n,r,s,o,l,a,i({
}
,SCENARIO,t||{
}
)) } ,tokenOdds:tokenOdds,impliedOf:impliedOf,farmPlan:farmPlan,optionalSteps:optionalSteps,tokenStatus:tokenStatus,tokenTarget:tokenTarget,SCENARIO:SCENARIO } } (); "undefined"!=typeof module&&module.exports&&(module.exports=API),"undefined"!=typeof window&&(window.MODEL_API=API);
