const API=function(){
"use strict"; const e=Math.round,t=Math.abs,n=Math.exp,s=Math.max,r=Math.min,l=Math.log,o=Math.floor,a=Math.sign,i=Object.assign,c=e=>e.toLocaleString("en-US"),u=e=>e.toFixed(2),f=e=>tokenTarget(e),d=e=>null==e.change_7d,g=e=>e.mcap_usd>0; function h(e,t,n){
return s(t,r(n,e)) } function p(t){
return e(100*t)/100 } const m=t=>e(100*t),_=(e,t)=>t.tvl_usd>=e.floor&&!e.watch.has(t.slug),v=e=>(100*e).toFixed(1); function b(t){
return e(1e3*t)/1e3 } function w(t){
return e(1e4*t)/1e4 } function y(e,t){
return e.slug<t.slug?-1:1 } function k(e){
if(!e.length)return 0; const t=ae(e,(e,t)=>e-t),n=o(t.length/2); return t.length%2?t[n]:(t[n-1]+t[n])/2 } const A=e=>({
q10:C(e,.1),q25:C(e,.25),q75:C(e,.75),q90:C(e,.9) } ); function C(e,t){
if(!e.length)return 0; const n=h(t,0,1)*(e.length-1),s=o(n),r=Math.ceil(n); return e[s]+(e[r]-e[s])*(n-s) } function x(e,t){
const n=Date.parse(e),s=Date.parse(t); return ge(n)&&ge(s)?o((n-s)/864e5):null } function S(e,t){
let n=2166136261; const s=e+"#"+t; for(let e=0; e<s.length; e++)n=Math.imul(n^s.charCodeAt(e),16777619); return(n>>>0)%2e3/1e3-1 } function E(e,n){
const s=n.length; if(!s)return[]; const r=e.map((e,t)=>e.slice().concat([n[t]])); for(let e=0; e<s; e++){
let n=e; for(let l=e+1; l<s; l++)t(r[l][e])>t(r[n][e])&&(n=l); if(n!==e){
const t=r[e]; r[e]=r[n],r[n]=t } const l=r[e][e]; if(ge(l)&&!(t(l)<1e-15))for(let t=e+1; t<s; t++){
const n=r[t][e]/l; if(n){
r[t][e]=0; for(let l=e+1; l<=s; l++)r[t][l]-=n*r[e][l] } } } const l=Array(s).fill(0); for(let e=s-1; e>=0; e--){
let n=r[e][s]; for(let t=e+1; t<s; t++)n-=r[e][t]*l[t]; const o=r[e][e]; ge(o)&&t(o)>=1e-15&&(l[e]=n/o) } return l } function $(e,t){
let n=0; for(let s=0; s<e.length; s++)n+=e[s]*t[s]; return n } const P={
Bridge:1,"Canonical Bridge":1,"Liquid Staking":1,"Liquid Restaking":1,"Restaked BTC":1,CEX:1 } ,O=["Binance","Coinbase","Bybit","Kraken","Bitget","OKX","Bitfinex","Gemini"],D={
}
; function hasToken(e){
return!(!e.gecko_id&&!e.symbol)||g(e) } function tokenStatus(e){
return hasToken(e)?"recorded":"none-recorded" } function tokenTarget(e){
return hasToken(e)?1:0 } "Curators|Risk Curators|Onchain Capital Allocator;Yield|Yield|Yield Aggregator|Leveraged Farming;Lending|Lending|Uncollateralized Lending;CDP|CDP;Dexs|Dexs|Liquidity Manager;Basis|Basis Trading;Prediction|Prediction Market;RWA|RWA;Staking|Liquid Staking|Liquid Restaking|Restaking|Staking Pool;Chain|Chain;Privacy|Privacy;Payments|Payments;Derivatives|Derivatives|Options".split(";").forEach(e=>{
const[t,...n]=e.split("|"); n.forEach(e=>D[e]=t) } ); const L={
}
; let q; "plasma-one|29.8||;anemoy-capital|27||;marginfi-lending|21.5||;chain-fusion|15.5||;rif-on-chain|11.1||;agni-finance|12.7|1290|;native-credit-pool|17.4||4240;steer-protocol|10.3||306;fstswap|11.1|904|;bucket-cdp|30.3||;katana-dex|6|303|;syncswap|6|510|;metalx-swap|6.1|1310|;vesu|14||2690;valantis-sthype-restaking|7.3||6778;goose|.23||19;qearn|8.8||;binaryx-platform|9||;byreal|7|15310|;btcfi-cdp|2.7||52;granite|5.8||4508".split(";").forEach(e=>{
const[t,n,s,r]=e.split("|"); L[t]=[+n,+s,+r||0] } ); const M="-|-|1,m|51,hv|2x,5g|-|17,7r|-|-|1u,3s2|6,5|-|-|g4,20w|-|f0,2d|-|0,0|-|-|-|-|-|-|-|-|f5,2hg|-|k,11|4,0|-|-|-|-|3s,j6|-|-|8,1a|0,0|3,2|-|g,1|1b,q|-|1,0|-|j,5g|-|-|-|3,13|-|b,j|35,7u|-|-|-|-|1w,0|4,1|-|w,1b|26,12a|l,4|-|-|n,x6|-|1,0|y,6e|1f,1|-|f,19|-|1q,j|-|ng,7l|-|-|-|-|-|-|-|-|-|-|-|w,3|-|w,b|b,4k|1z,4|l,2|w,2".split("|").map(e=>"-"==e?null:e.split(",").map(e=>parseInt(e,36))),I="agni-finance|byreal|fstswap|katana-dex|syncswap".split("|"); function R(e){
if(P[e.category])return"product ("+e.category+")"; const t=e.name||""; if(/\s([Vv]\d+|\d+\.\d+)\b/.test(t))return"versioned form"; if(/\b(wrapped|staked|staking)\b/i.test(t))return"wrapped/staked form"; for(const e of O)if(0===t.indexOf(e))return"exchange ("+e+")"; return null } function T(e){
return D[e.category||""]||"Other" } function B(e){
return e.category||"None" } function F(e){
const t={
ranked_watchlist:0,ranked_offlist:0,ranked_early:0,priced_comp:e.cm.length,aside_product:0,aside_versioned:0,aside_wrapped:0,us:0,ug:0,ub:0 } ; for(const n of e.all){
const s=e.lanes[n.slug]; "token"===s.lane&&t[n.symbol&&n.gecko_id?"ub":n.symbol?"us":"ug"]++,"ranked"===s.lane?t[e.watch.has(n.slug)?"ranked_watchlist":_(e,n)?"ranked_offlist":"ranked_early"]++:"aside"===s.lane&&t[s.reason.startsWith("Aside: product (")?"aside_product":s.reason.indexOf("versioned")>=0?"aside_versioned":"aside_wrapped"]++ } return t } function K(e){
return l(e.tvl_usd/1e8) } function U(e){
return l(e.mcap_usd/e.tvl_usd) } function N(e,t){
return d(t)?G(e,t)??e.famGrowth[T(t)]??0:t.change_7d } function j(e,t){
return h(N(e,t),-20,20) } const z=(e,t)=>e.aCh[t.slug],Y=e=>e.mdnAgeDays,W=(e,t)=>e.famAge[T(t)]??Y(e),G=(e,t)=>e.growthOv&&e.growthOv[t.slug],Q=(e,t)=>e.famAgeI[T(t)]||e.ageI0,X=(e,t)=>e.famGrowthI[T(t)]||e.grI0; function V(e,t){
const n=e.ageOv&&null!=e.ageOv[t.slug]?e.ageOv[t.slug]:z(e,t); return l(s(30,null==n?W(e,t):n)/365) } function H(e){
return l(s(1,(e.chains||[]).length)) } function J(e,t,n){
return Z(e,t,n,e.map(()=>1)) } function Z(e,t,n,s){
const r=e.length?e[0].length:0,l=Array.from({
length:r } ,()=>Array(r).fill(0)),o=Array(r).fill(0); for(let n=0; n<e.length; n++){
const a=e[n],i=s[n],c=t[n]*i; for(let e=0; e<r; e++){
if(!a[e])continue; o[e]+=a[e]*c; const t=a[e]*i; for(let n=e; n<r; n++)a[n]&&(l[e][n]+=t*a[n]) } } for(let e=0; e<r; e++){
for(let t=e+1; t<r; t++)l[t][e]=l[e][t]; l[e][e]+=n[e]||0 } return E(l,o) } const ee=["growthcap","age","ageyoung","chn0"]; function te(e,t,n,r){
const l=e=>Ce(n,e),o=V(e,t),a=[1,K(t)]; if(l("growthcap")&&a.push(j(e,t)),l("age")&&a.push(o),l("ageyoung")&&a.push(s(0,-o)),l("chn0")&&a.push(H(t)),l("cat"))for(const e of r)a.push(B(t)===e?1:0); return l("noise")&&a.push(S(t.slug,n.noiseSeed||1)),a } function ne(e,t){
let n=2; for(const s of ee)if(Ce(e,s)){
if(s===t)return n; n++ } return-1 } function se(e,n,l,o,a,i){
const c=Ce(l,"cat")?ae([...new Set(n.map(B))]):[],u=l.join("|")+"#"+c.join("|")+"#"+(l.noiseSeed||0); e._vf||(e._vf={
}
); const f=e._vf[u]||(e._vf[u]={
}
),d=n.map(t=>{
const n=t.slug+"|"+B(t); return f[n]||(f[n]=te(e,t,l,c)) } ),g=n.map(U),h=[0,0]; for(const e of ee)Ce(l,e)&&h.push(o[e]||1); Ce(l,"cat")&&h.push(...c.map(()=>o.cat||128)),Ce(l,"noise")&&h.push(1); const p=Ce(l,"huber")?function(e,n,l,o){
let a=o?o.slice():J(e,n,l); for(let o=0; o<12; o++){
const o=n.map((t,n)=>t-$(a,e[n])),i=k(o),c=1.994097*k(o.map(e=>t(e-i))); if(c<=1e-9)break; a=Z(e,n,l,o.map(e=>r(1,c/s(t(e),1e-15)))) } return{
w:a } } (d,g,h,i&&i.length===h.length?i:null).w:J(d,g,h); let m=null; if(a){
m={
}
; const t={
}
; for(const s of n){
const n=B(s),r=t[n]||(t[n]=[0,0]); r[0]+=U(s)-$(p,te(e,s,l,c)),r[1]++ } for(const e in t)m[e]=t[e][1]>=8?t[e][0]/(t[e][1]+a):0 } return{
w:p,terms:l.slice(),catKeys:c,pp:m } } function re(e,t,n){
return $(t.w,te(e,n,t.terms,t.catKeys))+(t.pp&&t.pp[B(n)]||0) } function le(e){
return k(e.map(e=>n(t(e)))) } function oe(e,t,n,s,r,l){
const o=[]; for(const[a,i]of r){
const r=se(e,a,t,n,s,l); l||(l=r.w); for(const t of i)o.push(re(e,r,t)-U(t)) } return{
miss:le(o),errs:o,n:o.length } } const ae=(e,t)=>e.slice().sort(t),ie=(e,t)=>e.listed_at<t.listed_at?-1:e.listed_at>t.listed_at?1:y(e,t); function ce(e,t,n,s,r){
const l=se(e,t,n,s,r); return oe(e,n,s,r,t.map((e,n)=>[t.filter((e,t)=>t!==n),[e]]),l.w) } function ue(e,t,n,s,r){
const l=ae(t.filter(xe),ie),o=[]; for(let e=30; e<l.length; e+=2)o.push([l.slice(0,e),l.slice(e,e+2)]); return oe(e,n,s,r,o,null) } function fe(e,t,n,s,r,l){
const i=se(e,t,n,s,r),c="size"===l?1:"noise"===l?i.w.length-1:ne(n,l); if(c<0)return null; const u=a(i.w[c]),f=he(de); let d=0; for(let l=0; l<200; l++){
const l=se(e,t.map(()=>t[o(f()*t.length)]),n,s,r,i.w); a(l.w[c])===u&&d++ } return p(d/200) } const de=20261114,ge=Number.isFinite; function he(e){
let t=e>>>0; return function(){
t=t+1831565813>>>0; let e=t; return e=Math.imul(e^e>>>15,1|e),e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296 } } function pe(e,t,n,r,a,i){
const c=V(e,t),u=function(e,t){
return h(N(e,t),-50,100)/100 } (e,t),f=e=>Ce(n,e),d=[1]; if(f("age")&&d.push(c),f("age2")&&d.push(c*c),f("ageyoung")&&d.push(s(0,-c)),f("fam"))for(const e of r)d.push(T(t)===e?1:0); if(f("cat"))for(const e of a)d.push(B(t)===e?1:0); if(f("size")&&d.push(K(t)),f("growth")&&d.push(u),f("chn0")&&d.push(H(t)),f("catshare")&&d.push(((e,t)=>{
const n=e[B(t)]||[0,0],s=e["F:"+T(t)]||[0,0]; return.6*(n[1]+2)/(n[0]+4)+.4*(s[1]+2)/(s[0]+4) } )(i,t)),f("relsize")){
const e=i["T:"+B(t)]||[]; d.push(e.length?K(t)-l(s(1,e[o(e.length/2)])/1e8):0) } return f("size2")&&d.push(K(t)*K(t)),f("offlist")&&d.push(_(e,t)?1:0),f("noise")&&d.push(S(t.slug,n.noiseSeed||1)),d } function me(e,t,n){
const s={
}
; let r=1; for(const l of ve){
if(!Ce(e,l))continue; const o="fam"===l?t.length:"cat"===l?n.length:1; s[o>1?l+"#":l]=o>1?[r,r+o]:r,r+=o } return s } function _e(e,t,n,s,r,l){
if(null!=e.growthOv||null!=e.ageOv)return pe(e,t,n,s,r,l); const o=n.join("|")+"#"+(n.noiseSeed||0)+"#"+s.length+"/"+r.length; e._of||(e._of={
}
); const a=e._of[o]||(e._of[o]={
}
); return a[t.slug]||(a[t.slug]=pe(e,t,n,s,r,l)) } const ve=["age","age2","ageyoung","fam","cat","size","growth","chn0","catshare","relsize","size2","offlist","noise"]; function be(e,l,o,a,i){
e._famAll||(e._famAll=ae([...new Set(e.pr.map(T))]),e._catAll=ae([...new Set(e.pr.map(B))])); const c=Ce(o,"fam")?e._famAll:[],u=Ce(o,"cat")?e._catAll:[],d=function(e){
const t={
}
,n={
}
; for(const s of e){
const e=B(s),r=t[e]||(t[e]=[0,0]); r[0]++,hasToken(s)&&r[1]++; const l=t["F:"+T(s)]||(t["F:"+T(s)]=[0,0]); l[0]++,hasToken(s)&&l[1]++,(n[e]||(n[e]=[])).push(s.tvl_usd) } for(const e in n)t["T:"+e]=ae(n[e],Ae); return t } (l),g=l.map(t=>_e(e,t,o,c,u,d)),p=l.map(e=>(i||f)(e)),m=[0]; for(const e of ve){
if(!Ce(o,e))continue; const t="fam"===e?c.length:"cat"===e?u.length:1,n="fam"===e?16:"cat"===e?32:.5; for(let e=0; e<t; e++)m.push(n) } const _=function(e,l,o,a){
const i=e.length?e[0].length:0; let c=Array(i).fill(0); if(a)for(let e=0; e<r(i,a.length); e++)c[e]=a[e]; const u=e.map(e=>{
const t=[]; for(let n=0; n<i; n++)e[n]&&t.push(n); return t } ); for(let r=0; r<12; r++){
const r=Array.from({
length:i } ,()=>Array(i).fill(0)),a=Array(i).fill(0); for(let t=0; t<e.length; t++){
const s=e[t],o=u[t]; let i=0; for(const e of o)i+=c[e]*s[e]; i=h(i,-30,30); const f=1/(1+n(-i)),d=f*(1-f),g=l[t]-f; for(let e=0; e<o.length; e++){
const t=o[e]; a[t]+=s[t]*g; const n=d*s[t]; for(let l=e; l<o.length; l++)r[t][o[l]]+=n*s[o[l]] } } for(let e=0; e<i; e++)for(let t=e+1; t<i; t++)r[t][e]=r[e][t]; for(let e=0; e<i; e++)r[e][e]+=o[e]||0,a[e]-=(o[e]||0)*c[e]; const f=E(r,a); let d=0; for(let e=0; e<i; e++)c[e]+=f[e],d=s(d,t(f[e])); if(d<1e-5)break } return c } (g,p,m,a); return{
w:_,terms:o.slice(),famKeys:c,catKeys:u,m:d,base:Se(p)/s(1,p.length),cal:{
a:1,b:0 } } } function we(e,t,n){
if(!t.terms.length){
const e=h(t.base,.02,.9); return l(e/(1-e)) } return h($(t.w,_e(e,n,t.terms,t.famKeys,t.catKeys,t.m)),-30,30) } const ye=e=>new Set(e.map(e=>e.slug)); function ke(e,t,n,s){
const r=t.filter(e=>e.slug!==s.slug),l=be(e,r,n.terms); return l.cal=n.oof?Me(r.map(e=>n.oof[e.slug]),r.map(f)):n.cal,l } function tokenOdds(e,t,s){
const r=(t=t.fit||t).cal.a*we(e,t,s)+t.cal.b; return h(1/(1+n(-h(r,-30,30))),.02,.9) } const Ae=(e,t)=>e-t,Ce=(e,t)=>e.includes(t),xe=e=>e.listed_at,Se=e=>e.reduce((e,t)=>e+t,0); function Ee(e,t){
return e.reduce((e,n,s)=>e+(n-t[s])*(n-t[s]),0)/e.length } function $e(e,t){
const n=ae(e.map((e,n)=>[e,t[n]]),(e,t)=>e[0]-t[0]),s=Array(n.length); let r=0; for(; r<n.length; ){
let e=r+1; for(; e<n.length&&n[e][0]===n[r][0]; )e++; for(let t=r; t<e; t++)s[t]=(r+e+1)/2; r=e } const l=Se(t),o=t.length-l; if(!l||!o)return.5; let a=0; return n.forEach((e,t)=>{
1===e[1]&&(a+=s[t]) } ),(a-l*(l+1)/2)/(l*o) } function Pe(e,t,s,r,l){
const o=we(e,t,s); r.lg.push(o),r.ps.push(h(1/(1+n(-o)),.02,.9)),r.ys.push((l||f)(s)),r.sl.push(s.slug) } function Oe(e){
return{
brier:Ee(e.ps,e.ys),auc:$e(e.ps,e.ys),logits:e.lg,y:e.ys,sl:e.sl } } function De(e,t,n,s){
const r={
ps:[],ys:[],lg:[],sl:[] } ,l=[]; let o=null; for(const[a,i]of n){
const n=be(e,a,t,o,s); o=n.w,l.push(n.w),i.forEach(t=>Pe(e,n,t,r,s)) } return{
...Oe(r),fw:l } } function Le(e,t,n){
const s=ae(e.pr,y),r=[]; for(let e=0; e<10; e++)r.push([s.filter((t,n)=>n%10!==e),s.filter((t,n)=>n%10===e)]); return De(e,t,r,n) } function qe(e,t){
const n=ae(e.pr,ie),s=[]; for(let e=100; e<n.length; e+=6)s.push([n.slice(0,e),n.slice(e,e+6)]); return De(e,t,s) } function Me(e,t){
let n=1,s=0; for(let r=0; r<12; r++){
let r=0,l=0,o=1e-8,a=0,i=1e-8; for(let c=0; c<e.length; c++){
const u=e[c],f=Ie(u,{
a:n,b:s } ),d=f-t[c],g=f*(1-f); r+=d*u,l+=d,o+=g*u*u,a+=g*u,i+=g } const c=o*i-a*a; if(!c)break; n-=(i*r-a*l)/c,s-=(o*l-a*r)/c } return{
a:n,b:s } } function Ie(e,t){
return h(1/(1+n(-h(t.a*e+t.b,-30,30))),.02,.9) } function Re(e,s,r,o,a){
const i=(e,t,s,r,l)=>e.length?p(e.filter((e,o)=>{
const a=n(-e),i=t[o]||[1,1,1,1]; return a>=n(-r)*(l?i[2]:i[0])&&a<=n(-s)*(l?i[3]:i[1]) } ).length/e.length):0,c=e=>e.length?p(e.filter(e=>t(e)<=l(3)).length/e.length):0; return{
loo_2575:i(e,o,r.q25,r.q75,!1),loo_1090:i(e,o,r.q10,r.q90,!0),loo_3x:c(e),wf_2575:i(s,a,r.q25,r.q75,!1),wf_1090:i(s,a,r.q10,r.q90,!0),wf_3x:c(s),n_loo:e.length,n_wf:s.length } } const Te={
Ethereum:2.5,Polygon:.02,Solana:.01,Binance:.08,Avalanche:.1,Mantle:.03,Sui:.02,Aptos:.02,Near:.02,Bitcoin:1.5 } ; "Base|Arbitrum|Optimism|Linea|Scroll|Blast|Unichain|Monad|Tron|zkSync Era".split("|").forEach(e=>Te[e]=.05); const Be=e=>Te[e]??.25,SCENARIO={
ticket:1e4,drop:.075,tbill:.04,farmRate:25,weeks:12,kappa:.5 } ,Fe="Leveraged Farming",Ke=(()=>Object.fromEntries("Curators|vault|Dep|vault|dep d2;;Dexs|pool|LP|swap|USDC ±10%;;Lending|mkt|Supply|mkt|supply; cap{cap};;CDP|vlt|Mint|mint|collat{alloc}; <40%;;Basis|vlt|Basis|hedge|L/S perp; roll<0;;Prediction|mkt|Buy YES|mkt|YES; res;;RWA|pl|Buy|asset|held;;Yield|vault|Dep|vault|dep d2;;Staking|pool|Stake|valid|del; unbond{hd}d;;Derivatives|perp|Trade|pair|hedged; fund;;Chain|hub|Use|app|txs x3; bridge{cap};;Payments|rt|Pay|route|pay{cap}; B d14;;Privacy|pl|Shield|shield|shielded; d28;;Other|surf|Use|surface|$10 test".split(";;").map(e=>{
const[t,n,s,r,l]=e.split("|"); return[t,[n,s,r,l]] } )))(),Ue=e=>Object.fromEntries(e.split(";;").map(e=>e.split("|"))),Ne=Ue("Curators|dep held;;Dexs|LP ≥80%;;Lending|health>2;;CDP|LTV<40%;;Basis|hedge ≥80%;;Prediction|hold;;RWA|held;;Yield|dep held;;Staking|del d7;;Derivatives|hedge ≥80%;;Chain|txs/wk;;Payments|pay/wk;;Privacy|shielded;;Other|txs ≥3/wk"),je=Ue("Farm|Yield;;Stablecoin Wrapper|Yield;;CeDeFi|Yield;;Decentralized BTC|RWA;;Anchor BTC|RWA;;Dual-Token Stablecoin|CDP;;CDP Manager|CDP;;Cross Chain Bridge|Chain;;Collateral Markets|Lending;;Crypto Card Issuer|Payments;;Indexes|RWA;;Interest Rate Derivatives|Derivatives"),ze=Ue("Liquidity Manager|vault;;Leveraged Farming|loop;;Options|mkt;;Bridge|rt;;Uncollateralized Lending|credit;;Insurance|cover;;Governance Incentives|gov;;OTC Marketplace|OTC;;CDP Manager|CDP"),Ye=e=>((e.chains||[])[0]?e.chains:["Ethereum"]).reduce((e,t)=>Be(t)<Be(e)?t:e); function optionalSteps(t,n,s,l,o,a,i,f,d,g,h,p,_,v,b,w,y){
const k=t.change_7d,A=[["EARLY",null!=k&&k<=-20,"Early $"+c(f)+" hold "+h,7,0,-k||0],["HEDGE",null!=k&&k<=-10||"Derivatives"===l||"Basis"===l,"Hedge≥80% $"+c(f)+"; cut<"+h,14,1,null!=k&&k<=-10?-k:12],["LIQ",o<1e7,"Liq g$"+c(d)+"; ab<$"+c(5*f),5,0,r(1e7/o*10,50)],["STRESS",n<.6,"Stress "+m(n)+"%; ab<60%",21,0,100*(.6-n)],["REBAL",!!(v&&Be(v)>2*b),"Rebal "+y+" $"+u(b)+" vs "+w+"; shift $"+c(e(.25*f)),10,1,v?Be(v)/b*5:0],["REDEEM","RWA"===l||"Payments"===l,"Redeem $"+c(e(.05*f)),14,1,8]].filter(e=>e[1]).sort((e,t)=>t[5]-e[5]); return[A.slice(0,4),A.slice(4).map(e=>e[0].split(" ")[0])] } function farmPlan(n,r,l,o,a){
const i=r.name||r.slug,f=r.tvl_usd,g=Ye(r),h=Be(g),_=z(n,r),b=null==_?45:_>=730?30:_>=365?45:60,w=s(84,b+24),y=o>=.75?21:o>=.6?24:28,k=r.change_7d<=-10?w-14:w,A=je[r.category||""]||T(r),C=r.category||"Other",x=Ke[A]||Ke.Other,S=ze[C]||x[0],E=(r.chains||[])[0]?r.chains:[g],$=ae(E.filter(e=>e!==g),(e,t)=>Be(e)-Be(t))[0]||null,P=$||g,O=r.slug+"@"+g,D=r.slug+"@"+P+"#2",R=i+" "+S+" on "+g,F=i+" "+(x[2]||S)+" on "+P,K=[x[1]+" "+R+" ("+O+")","Add surf "+F+" ("+D+")"],U="OTC Marketplace"===C?"quote ok":"Insurance"===C?"cover ok":"Governance Incentives"===C?"vote wkly":Ne[A]||Ne.Other,N={
Basis:5e3,Derivatives:5e3,Staking:8400 } [A]||8e3,j=null==_?"age?":(_/365).toFixed(1)+"y",Y=d(r)?"7d?":"7d "+(r.change_7d>=0?"+":"")+r.change_7d.toFixed(1)+"%",W=i+": $"+(f/1e6).toFixed(1)+"M, "+Y+", "+j+", "+g+".",G=" (na "+m((n.oddsNoAge||{
}
)[r.slug]??o)+"%)",Q=(c(l||0),E.length),X=Q>1?"via "+g+" ("+E.slice(0,3).join("+")+")":"1ch "+g,V=d(r)?"7d?":r.change_7d<=-10?"fall":r.change_7d>=10?"rise":"flat",H=B(r),J=ae(n.all.filter(e=>B(e)===H),(e,t)=>t.tvl_usd-e.tvl_usd),Z=J.findIndex(e=>e.slug===r.slug)+1,ee=ae([J[Z-2],J[Z]].filter(Boolean),(e,n)=>t(e.tvl_usd-f)-t(n.tvl_usd-f))[0],te=J.filter(e=>e.listed_at&&"aside"!==n.lanes[e.slug].lane),ne=te.length?m(te.filter(hasToken).length/te.length):0,se=(e=>"$"+(e*f/1e6).toFixed(1)+"M")(d(r)?.75:r.change_7d<=-10?.85:r.change_7d>=10?.7:.75),re=new Date(Date.parse(n.asOf)+864e5*w).toISOString().slice(0,10),le=e(N*(null!=r.change_7d&&r.change_7d<=-10?.3:.6)),oe=N-le,ie=SCENARIO.ticket,ce="2ND SURFACE",ue=N*(Z<=3?30:20),fe=(100*N/f).toFixed(3),de=ne<25?2:1,ge=3-de,he=[["SETUP",g+" $"+u(h)+"/tx; "+(n.watch.has(r.slug)?"watch":f>=5e7?"off":"early")+"; "+X+"; $10t "+O+"; exp "+re,0,1],["QUALIFY",C+": "+K[0]+"; "+x[3].split("{pool}").join("$"+c(ue)).split("{cap}").join("$"+c(e(.25*N))).split("{alloc}").join("$"+c(N)).split("{hd}").join(b)+"; $"+c(N)+" ($"+c(le)+" d1+$"+c(oe)+" d3); "+V+"; "+fe+"% TVL; "+U+"; guard$"+c(ue)+" od "+m(o)+"%"+G,de,2],["AUDIT","Aud d"+ge+" ag"+_+"d cat#"+Z+"/"+J.length+" ("+ne+"%); ex<"+se+"; peer "+(ee?ee.slug+" $"+(ee.tvl_usd/1e6).toFixed(1)+"M":"none"),ge,0],[ce,K[1]+"; $"+c(ie-N)+" res on "+P+" ("+Q+"ch)",$&&Be($)>4*h?7:3,2,null,$?Be(P):h],["TRACK","Log "+O+(h>=1?" biwk6":" wk12")+"; d21",h>=1?14:7,0],["CADENCE","Rep "+(d(r)||Math.abs(r.change_7d)<10?"w3,5,7,9,11":r.change_7d>=10?"w2,4,6,8,10":"w4,6,8,10,12")+" to $"+c(N)+"; tr2 $"+c(e(N*o))+" od "+m(o)+"%; kp "+U,14,10],["HOLD","Hold "+b+"d od "+m(o)+"%"+G+"; lk d"+(o>=.6?w-14:w),21,1],["SNAP LOG","Snap "+O+" d"+y+"-"+(y+14),y,0],["CLAIM","Claim "+O+" d"+(w-14)+" x3 @"+m(o)+"%; sell",w-14,6],["EXIT","Exit "+R+" <$5/h TVL<"+se+"; rev "+re,k,2]],[pe,me]=optionalSteps(r,o,0,A,f,0,0,N,ue,0,se,0,0,$,h,P,g); me.length&&(he[0][1]+="; def "+me.join("+")); const _e=pe.length,ve=pe.map(e=>e[0].split(" ")[0].toLowerCase()); for(const e of pe)he.push([e[0],e[2],e[3],e[4]||0,20,"REBAL"===e[0]?s(h,Be(P)):void 0]); he.sort((e,t)=>e[2]-t[2]); const be={
Dexs:5,Derivatives:3,Basis:3,Prediction:25,Chain:5 } [A]||{
[Fe]:5,Options:3,"OTC Marketplace":10 } [C]||0,we="Lending"===A?{
frac:.25,rate:.05,label:"borrow" } :"CDP"===A?{
frac:.4,rate:.02,label:"stab" } :C===Fe?{
frac:.5,rate:.06,label:"borrow" } :null,ye={
Dexs:[40,"IL"],Staking:[15,"slash"],Lending:[10,"baddebt"],Derivatives:[15,"funding"],Prediction:[20,"resol"],Chain:[10,"bridge"] } [A]||("OTC Marketplace"===C?[15,"escrow"]:null); let ke=0,Ae=0,Ce=0,xe=0; const Se="Chain"===A||"Bridge"===C; let Ee=0,$e=0; const Pe=he.map((e,t)=>{
const n=(e=>{
const t="QUALIFY"===e; let n=0,s=0; const r=[],l=(Se&&"SETUP"===e)+($&&e===ce)+("EXIT"===e?+Se+($?1:0):0); if(l&&(n+=2.5*l,ke+=2.5*l,r.push("brg $"+u(2.5*l))),be&&(t||"CADENCE"===e||"Prediction"!==A&&"EXIT"===e)){
const t="CADENCE"===e?5:1,n=be*t*N/1e4; s+=n,Ae+=n,r.push("slip "+be+"bp"+(t>1?"x5":"")+" $"+u(n)) } if(we&&t){
const e=we.frac*ie*we.rate*b/365; s+=e,Ce+=e,r.push(we.label+" "+m(we.rate)+"% $"+u(e)) } if(ye&&t){
const e=ye[0]*ie/1e4; s+=e,xe+=e,r.push(ye[1]+" hc "+ye[0]+"bp $"+u(e)) } return{
flat:n,ex:s,pt:r,bg:l } } )(e[0]); Ee+=p(n.ex)+n.flat; const s=e[3]*(e[5]??h); $e+=s; const r=p(s+n.flat+n.ex),l="$"+u(r)+(n.pt.length?" (g$"+u(s)+"+"+n.pt.join("+")+")":" g"),o=null!=e[4]?e[4]:"TRACK"===e[0]?120-15*_e:"SNAP LOG"===e[0]?50-5*_e:"AUDIT"===e[0]?20:10+5*e[3]+5*n.bg,a=e[1]+". "+o+"m "+e[3]+"tx "+l+"."; return{
tag:e[0],action:a,text:W+" Day "+e[2]+" · "+a,day:e[2],minutes:o,tx:e[3],cost:r } } ),Oe=Pe.reduce((e,t)=>e+t.minutes,0),De=p($e),Le=p(Ee),qe=p(De+Le),Me={
steps:Pe,fees:qe,alloc:N,capital:N,days:w,lock_days:w,lock_hours:24*w,gas_fees:De,extra_fees:Le,bridge_fees:p(ke),slip_fees:p(Ae),borrow_fees:p(Ce),risk_fees:p(xe),minutes:Oe,hours:p(Oe/60),exec:{
ch:g,cr:Z,cn:J.length } } ,Ie=verdictOf({
tvl:f,implied:l||0,odds:o,range_lo:a } ,Me,SCENARIO),Re={
}
; Pe.forEach(e=>Re[e.tag]=e),"Skip"===Ie.verdict&&(Re.QUALIFY.action="SKIP $10k: "+Re.QUALIFY.action,Re.QUALIFY.text=W+" Day "+Re.QUALIFY.day+" · "+Re.QUALIFY.action); const Te=(e,t)=>{
e.text+=t,e.action+=t } ; Te(Re.SETUP," shp"+Pe.length+(_e?" core+"+ve.join("+"):"")); const Ue=(qe+Ie.carry+SCENARIO.farmRate*Me.hours)/w; Me.exec.sf=R,Te(Re.AUDIT," Pace>=$"+u(Ue)+"/d"); const We=n.all.filter(e=>(e.chains||[]).includes(g)),Ge=ae(We.map(e=>e.tvl_usd),(e,t)=>e-t),Qe=Ge.length,Xe=Qe?Math.round(100*Ge.filter(e=>e<=f).length/Qe):0,Ve=L[r.slug]||null,He=M[(q??=[...new Set(n.all.map(Ye))].sort()).indexOf(g)]||M[q.length+1+I.indexOf(r.slug)],Je=He?p(8e5/(5e4*He[0]+8e3)):null,Ze=He?Je<=2?"P":Je<=5?"C":"X":"NM",et=p(f/ue),tt=p(Ie.slice/w/Ue),nt=(Ie.sh,Ie.slice,d(r)?null:p(r.change_7d)),st=ne,rt=[et>=50?"":"depth",tt>=1.5?"":"cov",null==nt||nt>=-10?"":"7d",st>=25?"":"catrate",Xe>=10?"":"chain",Ve&&Ve[0]>=5?"":"venue","P"==Ze||"C"==Ze?"":"route"].filter(Boolean).join("+"),lt=rt?tt>=1.1&&et>=30?"B":"C":"A"; Me.exec.ev=[lt,et,tt,nt,st,rt||"none",Xe,Qe,Ve?Ve[0]:0,Ve?Ve[1]:0,Ze,Je],Me.exec.vn=Ve,Te(Re.AUDIT," Rte"+lt+(Ve?" venue $"+Ve[0]+"m"+(Ve[1]?" v24 $"+Ve[1]+"k":""):" no venue")+" d"+et+"x cov"+tt+"x 7d"+(null==nt?"?":nt+"%")+(Ve&&Ve[2]?" pool$"+Ve[2]+"k":"")+" Rt"+Ze+(He?" DEX$"+He[0]/10+"M i"+Je+"%":" NM")+"; veto "+(rt||"none")),Te(Re.SETUP," D1 defillama.com/protocol/"+r.slug+"; TVL>=$"+c(ue)+" cov>=1.1 gas<=1.5x imp<=5%; ab/fb "+(P?K[1]+" on "+P:"none")),"Marginal"===Ie.verdict&&Te(Re.QUALIFY,(Ie.net_per_hour>=25?" Near: $"+u(Ie.net_per_hour)+"/h clears; blk "+(o<.6?"od "+m(o)+"% <60%":"P25 $"+u(Ie.nph_lo)+"/h")+" ("+Ie.stress_cells+"/6)":" Near: $"+u(Ie.net_per_hour)+"/h gap $"+u(25-Ie.net_per_hour)+" (P25$"+u(Ie.nph_lo)+"/h "+Ie.stress_cells+"/6)")+(null==Ie.req_ticket?"no tkt; add "+D+" if od>=60 d21":"req$"+c(Ie.req_ticket)+" clears $"+c(le)+" d1+$"+c(oe)+" d3 "+D+" d21")),"Farm"===Ie.verdict&&Te(Re.QUALIFY," Clears$"+c(Ie.req_ticket)+", P25 $"+u(Ie.nph_lo)+"/h, "+Ie.stress_cells+"/6)"); const ot=" Abort <$"+u(Ie.slice/w)+"/d d21"; Te(Re.TRACK,ot),Te(Re.CADENCE,ot),Te(Re.CLAIM," R$"+e(Ie.slice)+"@7.5% ($"+e(Ie.slice/s(o,.01))+", P25 $"+e((a||0)*SCENARIO.drop*Ie.sh)+"). Net$"+c(Ie.net)+" ($"+u(Ie.net_per_hour)+"/h)"),Te(Re.AUDIT," BE"+(null==Ie.pays_from?"n/a":v(Ie.pays_from)+"%")+"."),Te(Re.EXIT," "+(null==Ie.req_ticket?"None clears.":"$"+c(Ie.req_ticket)+" clears.")); const at=(a||0)*SCENARIO.drop*Ie.sh-(Me.extra_fees||0)-Ie.carry,it=at>0?Math.ceil(1e4*(25*Me.hours+(Me.gas_fees||0))/at):null; return Te(Re.EXIT," P25: "+(it?"tkt $"+c(it)+" clears P25":"none clears P25")+"."),Me } function verdictOf(e,t,n){
const s=t.capital||n.ticket,l=n.kappa*e.tvl,o=n.tbill*n.weeks/52,a=t.fees,i=t.hours,c=e.implied,u=e.range_lo,f=(t.alloc||s)/s,d=e=>e*(1-3*(1-f)/84),g=d(s)/(d(s)+l),h=c*n.drop*g,m=s*o,_=t.gas_fees,v=t.extra_fees||0,b=e=>_+v*e/1e4,y=p(p(h)-a-p(m)),k=y/i,A=null==u?null:.05*u*g-a,C=null==e.odds||e.odds>=.6,x=null==A||A>0,S=k>=n.farmRate&&C&&x?"Farm":y>0?"Marginal":"Skip",E=c*g,$=E>0?w((a+m)/E):null,P=E>0?w((a+m+n.farmRate*i)/E):null,O=((e,t,n)=>{
if(e(t))return t; for(; n<1e6&&!e(n); )t=n,n=r(1e6,1.15*n); if(!e(n))return null; for(let s=0; s<40; s++){
const s=(t+n)/2; e(s)?n=s:t=s } return Math.ceil(n) } )(e=>{
const t=(e=>c*n.drop*d(e)/(d(e)+l)-b(e)-e*o)(e),s=null==u?1:.05*u*d(e)/(d(e)+l)-b(e); return t/i>=n.farmRate&&C&&s>0 } ,100,115); let D=0,L=null; if(null!=u){
L=p(p(u*n.drop*g)-a-p(m)); for(const e of[.02,.05,.1])for(const t of[u,c])t*e*g-a-m>0&&D++ } const q="Farm"===S&&null!=L&&p(.02*e.range_lo*g)-t.fees-p(m)>0&&D>=5; return{
slice:p(h),sh:g,carry:p(m),net:y,net_per_hour:p(k),net_per_lockhour:p(y/(t.lock_hours||24*i)),verdict:S,pays_from:$,clears_from:P,req_ticket:O,nph_lo:null==L?null:p(L/t.hours),robust:q,stress_cells:D } } function We(t,r,l,o,a,i,c,u){
const f=[],d=(e,t,n,s)=>f.push({
step:e,field:t,mult:n,usd:s } ),g=n(l.w[0]),h=n(l.w[1]*K(r)); d("TVL","tvl_usd @"+t.asOf,null,r.tvl_usd),d("Base",t.cm.length+" comps",w(g),e(r.tvl_usd*g)),d("Size",b(l.w[1])+"xln $"+e(r.tvl_usd/1e6)+"M/100M",w(h),e(r.tvl_usd*g*h)); let _=r.tvl_usd*g*h; const v=V(t,r),y={
growthcap:j(t,r),age:v,ageyoung:s(0,-v),chn0:H(r) } ,k=e=>o.ladder.find(t=>t.id===e)||{
}
,A=e=>k(e).term||e,C=e=>" LOO "+(null==e.loo_from?"n/a":"x"+e.loo_from+"->x"+e.loo)+" WF "+(null==e.wf_from?"n/a":"x"+e.wf_from+"->x"+e.wf); for(const t of ee){
const s=k(t),r=ne(l.terms,t),a=r>=0?l.w[r]:0,i="c"+w(a)+" λ"+(o.lambdas[t]||"-")+C(s)+" s"+(null==s.sign?"n/a":m(s.sign)+"%"); if(Ce(l.terms,t)){
const s=n(a*y[t]); _*=s,d(A(t),i,w(s),e(_)) } else d(A(t)+" · not kept",i,1,e(_)) } if(Ce(l.terms,"cat")){
const t=l.catKeys.indexOf(B(r)),s=t>=0?l.w[2+ee.filter(e=>Ce(l.terms,e)).length+t]:0,a=k("cat"),i=n(s); _*=i,d("Cat ridge",B(r)+" x"+b(i)+" λ"+(o.lambdas.cat||128)+C(a)+" s"+(null==a.sign?"n/a":m(a.sign)+"%"),w(i),e(_)) } return d("Adj","7d+timing",w(i/(r.tvl_usd*n(re(t,l,r)))),e(i)),d("Launch","TVLxmultxadj",null,p(i)),d("Odds","Platt",w(a),null),d("Implied",p(i)+" x "+w(a),null,c),f } function Ge(s,r,o){
return ae(s.cm,(e,n)=>t(l(e.tvl_usd/r.tvl_usd))-t(l(n.tvl_usd/r.tvl_usd))||y(e,n)).slice(0,5).map(t=>({
name:t.name,tvl:t.tvl_usd,ratio:w(t.mcap_usd/t.tvl_usd),fit_said:e(t.tvl_usd*n(re(s,o,t))) } )) } function Qe(t,s,r){
const l=pe(t,s,r.terms,r.famKeys,r.catKeys,r.m),o=[]; let a=1; const i=(e,t)=>{
o.push({
term:e,input:t,mult:b(n(r.w[a]*l[a])) } ),a++ } ,c=z(t,s),u=Q(t,s),f=X(t,s),g=r.terms; Ce(g,"age")&&i("Age",null==c?"[P25-P75] "+p(u[0]/365)+"-"+p(u[1]/365)+"y, c "+p(W(t,s)/365)+"y":p(c/365)+"y"),Ce(g,"age2")&&i("Age2","(ln y)^2"); for(const[e,t,n,s]of[["fam",r.famKeys,"Family ","ridge 16"],["cat",r.catKeys,"Category ","ridge 32"]])if(Ce(g,e))for(const e of t)i(n+e,s); return Ce(g,"size")&&i("Size","$"+e(s.tvl_usd/1e6)+"M"),Ce(g,"growth")&&i("Growth",d(s)?"[P25-P75] "+p(f[0])+"-"+p(f[1])+"%, c "+p(t.famGrowth[T(s)]??0)+"%":p(s.change_7d)+"% obs"),Ce(g,"catshare")&&i("Share",B(s)),o.unshift({
term:"Base rate",input:t.pr.length+" peers",mult:b(n(r.w[0])) } ),o } function impliedOf(t,n){
return e(t*n) } function buildRows(o,a,f,g,h,m,b){
const k=o.pr,A=ye(k),C=o.ranked.map(t=>{
const[c,u]=((t,n)=>{
const o=t.aCh[n.slug]; if(null==o)return[null,null]; const a=o/365,i=e=>t.lRr.reduce((t,n)=>e>=n[0]?s(t,n[1]):t,0),c=i(a),u=c>=1?0:r(.99,s(0,(i(a+1)-c)/(1-c))); return[w(u),u>0?e(12*l(.5)/l(1-u)):null] } )(o,t),v=1+.1*Math.tanh((t.change_7d||0)/50)+.2*((c??.25)-.25),y=t.tvl_usd*n(re(o,a,t))*v,C=A.has(t.slug)?ke(o,k,g,t):g,x=w(tokenOdds(o,C,t)),S=impliedOf(y,x),E=o.aCh,$=w(tokenOdds(o,C,i({
}
,t,{
change_7d:(t.change_7d||0)+5 } ))),P=E[t.slug],O=null==P?W(o,t):P,D=w(tokenOdds(i({
}
,o,{
growthOv:{
}
,aCh:i({
}
,E,{
[t.slug]:O+365 } ) } ),C,t)),L=null==P?Q(o,t):null,q=d(t)?X(o,t):null; let M=x,I=x; if(L||q)for(const e of L||[P])for(const n of q||[t.change_7d]){
const l=tokenOdds(i({
}
,o,{
growthOv:{
}
,aCh:i({
}
,E,{
[t.slug]:e } ) } ),C,i({
}
,t,{
change_7d:n } )); M=r(M,l),I=s(I,l) } const R=m.oddsQ[t.slug],T=L||q?{
q10:r(R.q10,M),q25:r(R.q25,M),q75:s(R.q75,I),q90:s(R.q90,I) } :R,B=L||q?I-M+1.25:1,F=e(y*n(-h.q75*B)*T.q25),K=farmPlan(o,t,S,x,F),U=verdictOf({
tvl:t.tvl_usd,implied:S,odds:x,range_lo:F } ,K,b||SCENARIO),N=o.watch.has(t.slug); return{
slug:t.slug,name:t.name,category:t.category,chains:t.chains||[],tvl:t.tvl_usd,change_7d:t.change_7d,age_days:E[t.slug],age_src:t.listed_at||null,imp:((null==P?"age":"")+(d(t)?" growth":"")).trim(),imp_lo:w(M),imp_hi:w(I),age_iv:L?[p(L[0]/365),p(L[1]/365)]:null,gr_iv:q?[p(q[0]),p(q[1])]:null,watchlist:N,token_status:tokenStatus(t),tier:N?"Watchlist":_(o,t)?"Off-list":"Early",launch_value:p(y),odds:x,odds_basis:A.has(t.slug)?"LOO":"full-fit",odds_detail:{
contribs:Qe(o,t,C) } ,implied:S,range_lo:F,range_hi:e(y*n(-h.q25*B)*T.q75),range_lo90:e(y*n(-h.q90*B)*T.q10),range_hi90:e(y*n(-h.q10*B)*T.q90),waterfall:We(o,t,a,f,x,y,S),farm:K,slice:U.slice,carry:U.carry,net:U.net,net_per_hour:U.net_per_hour,net_per_lockhour:U.net_per_lockhour,verdict:U.verdict,pays_from:U.pays_from,clears_from:U.clears_from,req_ticket:U.req_ticket,nph_lo:U.nph_lo,robust:U.robust,stress_cells:U.stress_cells,peers:Ge(o,t,a),sens_growth:$,sens_age:D,lt12:c,ltmed:u,vadj:w(v),odds_strict:o.oddsStrict[t.slug],odds_noage:(o.oddsNoAge||{
}
)[t.slug]??null } } ); C.sort((e,t)=>t.implied-e.implied||y(e,t)),(e=>C.slice().sort((t,n)=>n.launch_value*e(n)-t.launch_value*e(t)||y(t,n)))(e=>e.odds_noage??e.odds).forEach((e,t)=>e.rna=t+1); const x=n=>(n<0?"-$":"$")+c(t(e(n))); return C.forEach((e,t)=>{
const n=x(e.slice),s=x(e.net),r=x(e.farm.fees),l=x(e.net_per_hour); e.rank=t+1; const o=m.rankRange[e.slug]||{
lo:e.rank,hi:e.rank } ; e.rank_lo=o.lo,e.rank_hi=o.hi,"Farm"===e.verdict?e.verdict_reason="FARM net "+s+" = drop "+n+" - fees "+r+" - carry "+x(e.carry)+"; "+l+"/h, $"+u(e.net_per_lockhour)+"/lock-h ("+e.farm.lock_days+"d)."+(e.robust?" Robust "+x(e.nph_lo)+"/h, "+e.stress_cells+"/6.":""):"Marginal"===e.verdict?e.verdict_reason="MARGINAL "+(e.net_per_hour<25?s+", "+l+"/h <$25/h; clears "+(null==e.clears_from?"n/a":v(e.clears_from)+"%")+(null==e.req_ticket?".":" or $"+c(e.req_ticket)+"."):e.odds<.6?l+"/h; od "+v(e.odds)+"% < 60%; watch.":l+"/h, od "+v(e.odds)+"%, P25@5% < "+r+" fees; watch."):e.verdict_reason="SKIP net "+s+" = drop "+n+" - fees "+r+" - carry "+x(e.carry)+"; "+l+"/h."+(null==e.req_ticket?" No ticket ≤$1M.":" $"+c(e.req_ticket)+" clears.") } ),C } const Xe={
CLAIM:"P25 $",AUDIT:" BE",EXIT:"clears",TRACK:"Abort <$",CADENCE:"Abort <$" } ; function stepOk(e){
return e.cost>=0&&e.minutes>0&&e.text.length>=20&&e.text.length<=600&&e.text.includes(e.action)&&(!Xe[e.tag]||e.action.includes(Xe[e.tag])) } function Ve(e){
return e.all.map(t=>{
const n=e.lanes[t.slug]; return{
slug:t.slug,name:t.name,category:t.category,tvl:t.tvl_usd,lane:n.lane,reason:n.reason } } ) } function He(t){
const s=function(e){
const t=ae(e.protocols,y),n=new Set(e.watchlist||[]),s={
}
; for(const r of t){
let t,l; const o=R(r); n.has(r.slug)&&!hasToken(r)?(t="ranked",l="Watchlist"):hasToken(r)?g(r)?(t="priced",l="Traded"):(t="token",l="Recorded"):o?(t="aside",l="Aside: "+o):(t="ranked",l=n.has(r.slug)?"Watchlist":r.tvl_usd>=e.floor_usd?"Off-list":"Early"),s[r.slug]={
lane:t,reason:l } } const r=t.filter(e=>g(e)&&!P[e.category]&&!(e=>{
const t=R(e); return t&&!t.startsWith("product") } )(e)),l=t.filter(e=>"aside"!==s[e.slug].lane&&e.listed_at),o=t.filter(e=>"ranked"===s[e.slug].lane),a={
}
; for(const n of t)a[n.slug]=x(e.as_of,n.listed_at); const i=k(Object.values(a).filter(e=>null!=e)),c={
}
,u={
}
,f={
}
,h={
}
; for(const e of t){
const t=T(e); null!=a[e.slug]&&(c[t]=c[t]||[]).push(a[e.slug]),d(e)||(u[t]=u[t]||[]).push(e.change_7d) } const p=e=>{
const t=ae(e,Ae); return[C(t,.25),C(t,.75)] } ,m=p(Object.values(a).filter(e=>null!=e)),_=p(t.filter(e=>!d(e)).map(e=>e.change_7d)); for(const e in c)f[e]=p(c[e]); for(const e in u)h[e]=p(u[e]); [c,u].forEach(e=>{
for(const t in e)e[t]=k(e[t]) } ); const v=[0,1,2,3,4,5,6].map(e=>{
const t=l.filter(t=>a[t.slug]>=365*e&&a[t.slug]<365*(e+1)); return[e,t.length?t.filter(e=>tokenTarget(e)).length/t.length:0] } ); return{
asOf:e.as_of,all:t,watch:n,lanes:s,cm:r,pr:l,ranked:o,floor:e.floor_usd,aCh:a,mdnAgeDays:i,famAge:c,famGrowth:u,famAgeI:f,famGrowthI:h,ageI0:m,grI0:_,lRr:v } } (t),l=function(e){
const t=e.cm,n=le(t.map((e,n)=>k(t.filter((e,t)=>t!==n).map(U))-U(e))),s=ae(t.filter(xe),ie),r=[]; for(let e=30; e<s.length; e++)r.push(k(s.slice(0,e).map(U))-U(s[e])); const l=le(r),a=[{
term:"Flat median",loo:b(n),wf:b(l),kept:!0,verdict:"baseline" } ]; let c=[],u={
}
,f=null,d=ce(e,t,c,u,f),g=ue(e,t,c,u,f); a.push({
term:"Size curve",loo:b(d.miss),wf:b(g.miss),loo_from:b(n),wf_from:b(l),kept:!0 } ); const h=[128,512,2048],m="huber:Huber:1;cat:Category:32,64,128;growthcap:Growth;age:Age;ageyoung:U1y hinge;chn0:Chains".split(";").map(e=>{
const[t,n,s]=e.split(":"); return{
id:t,label:n,grid:s?s.split(",").map(Number):h } } ); a[1].sign=fe(e,t,[],{
}
,null,"size"); const _=(e,t)=>Math.sqrt(e.miss*t.miss),v=(e,t,n,s,r,l)=>a.push({
term:e,id:t,loo:b(n.miss),wf:b(s.miss),loo_from:b(d.miss),wf_from:b(g.miss),kept:r,sign:l } ); let w=_(d,g); for(const n of m){
let s=null; const r=c.concat([n.id]); for(const l of n.grid){
const o=i({
}
,u,{
[n.id]:l } ),a=ce(e,t,r,o,f),c=ue(e,t,r,o,f),d=_(a,c); (!s||d<s.score)&&(s={
lam:l,loo:a,wf:c,score:d } ) } const l=s.loo.miss<d.miss&&s.wf.miss<g.miss,a=1-s.score/w; let h=null; if("cat"!==n.id&&(h=fe(e,t,r,i({
}
,u,{
[n.id]:s.lam } ),f,n.id)),l&&a>=.02&&"cat"===n.id){
const n=i({
}
,u,{
cat:s.lam } ),l=t.map(B),a=he(de); let c=0; for(let u=0; u<16; u++){
const u=l.slice(); for(let e=u.length-1; e>0; e--){
const t=o(a()*(e+1)); [u[e],u[t]]=[u[t],u[e]] } const d=t.map((e,t)=>i({
}
,e,{
category:u[t] } )); ce(e,d,r,n,f),ue(e,d,r,n,f).miss<s.wf.miss&&c++ } h=p(1-c/16) } const m=l&&a>=.02&&(null==h||h>=.9); v(n.label,n.id,s.loo,s.wf,m,h),m&&(c=c.concat([n.id]),u[n.id]=s.lam,d=s.loo,g=s.wf,w=s.score) } {
const n=ce(e,t,c,u,16),s=ue(e,t,c,u,16),r=_(n,s),l=n.miss<d.miss&&s.miss<g.miss&&1-r/w>=.02; v("+ Pooling","pp",n,s,l,null),l&&(f=16,d=n,g=s,w=r) } return{
use:c,lambdas:u,ppK:f,ladder:a,looErrs:d.errs,wfErrs:g.errs } } (s),c=function(e){
const t=Le(e,[]),n=qe(e,[]),s=(e,t,n,s,r)=>l.push({
term:e,id:t,b10:w(n.brier),auc10:w(n.auc),bwf:w(s.brier),aucwf:w(s.auc),kept:r } ),l=[]; s("Base rate",null,t,n,!0); let i=[],c=t,u=n; const f="Age|age;Age2|age2;Family|fam;Size|size;Growth 7d|growth;Share|catshare;Rel. size|relsize;Size2|size2;Off-list|offlist;Chains|chn0;Category|cat;U1y hinge|ageyoung".split(";").map(e=>e.split("|")); for(const[t,n]of f){
const r=i.concat([n]),o=Le(e,r),f=qe(e,r),d=be(e,e.pr,r),g=me(r,d.famKeys,d.catKeys),h=g[n],m=g[n+"#"],_=null!=h?[h,h+1]:m; let v=0; for(let e=_[0]; e<_[1]; e++)v+=o.fw.reduce((t,n)=>t+(a(n[e])===a(d.w[e])),0)/10; const b=v/(_[1]-_[0]),w="offlist"!==n&&o.brier<c.brier&&f.brier<u.brier&&(c.brier-o.brier)/c.brier+(u.brier-f.brier)/u.brier>=.02&&b>=.9; s(t,n,o,f,w),l.at(-1).sign=p(b),w&&(i=r,c=o,u=f) } const d=Le(e,i),g=qe(e,i),h=Me(d.logits,d.y),m=be(e,e.pr,i); m.cal=h,m.auc10=d.auc,m.aucwf=g.auc,m.oof={
}
,d.sl.forEach((e,t)=>m.oof[e]=d.logits[t]); const _=d.logits.map(e=>Ie(e,h)),v=Ee(_,d.y),y=Ee(g.logits.map(e=>Ie(e,h)),g.y),{
bins:k,...A } =function(e,t){
const n=t.length,s=Se(t)/n; let l=0,a=0; const i=[]; for(let c=0; c<10; c++){
const u=e.map((e,t)=>t).filter(t=>r(9,o(10*e[t]))===c),f=u.length?u.reduce((t,n)=>t+e[n],0)/u.length:null,d=u.length?u.reduce((e,n)=>e+t[n],0)/u.length:null; i.push({
bin:c,n:u.length,pred:f&&b(f),obs:d&&b(d) } ),u.length&&(l+=u.length/n*(f-d)*(f-d),a+=u.length/n*(d-s)*(d-s)) } return{
reliability:w(l),resolution:w(a),uncertainty:w(s*(1-s)),brier:w(l-a+s*(1-s)),bins:i } } (_,d.y); return m.brier_decomp=A,m.brier_bins=k,m.cal_b10=v,m.cal_bwf=y,{
ladder:l,use:i,fit:m,tf:d,wf:g } } (s),u=se(s,s.cm,l.use,l.lambdas,l.ppK),f=c.fit,h=A(ae(l.looErrs,Ae)),m=function(t,s,r,l,a){
const c=he(de),u=e=>o(c()*e),f={
}
,g={
}
,h=t.ranked,p=t.cm,m=t.pr; for(const e of h.concat(p))g[e.slug]=[]; for(const e of h)f[e.slug]=[]; Y(t); const _=h.concat(p).filter(e=>d(e)),v=h.concat(p).filter(e=>null==z(t,e)),b=p.length,w=m.length; for(let e=0; e<200; e++){
const e=p.map(()=>p[u(b)]),o=m.map(()=>m[u(w)]),d=i({
}
,t,{
mdnAgeDays:k(o.map(e=>z(t,e)).filter(e=>null!=e)),growthOv:{
}
,ageOv:{
}
}
),A=e=>e[0]+c()*(e[1]-e[0]); for(const e of _)d.growthOv[e.slug]=A(X(d,e)); for(const e of v)d.ageOv[e.slug]=A(Q(d,e)); const C=se(d,e,s.use,s.lambdas,s.ppK,l.w),x=be(d,o,r.use,a.w); x.cal=a.cal,h.map(e=>{
const t=tokenOdds(d,x,e); return g[e.slug].push(t),{
slug:e.slug,v:e.tvl_usd*n(re(d,C,e))*t } } ).sort((e,t)=>t.v-e.v||y(e,t)).forEach((e,t)=>{
f[e.slug].push(t+1) } ); for(const e of p)g[e.slug].push(tokenOdds(d,x,e)) } const x={
}
,S={
}
; for(const t of h){
const n=ae(f[t.slug],Ae); x[t.slug]={
lo:e(C(n,.05)),hi:e(C(n,.95)) } } for(const e in g){
const t=ae(g[e],Ae); S[e]=A(t) } return{
rankRange:x,oddsQ:S } } (s,l,c,u,f),_=function(t,s,r){
const l=t.cm,o=t.pr,a=ae([...new Set(l.map(B))]),c=[],u=[],f=[],h=[],p=[]; for(const e of a){
const n=l.filter(t=>B(t)!==e),a=se(t,n,s.use,s.lambdas,s.ppK),i=k(n.map(U)); for(const n of l)B(n)===e&&(c.push(re(t,a,n)-U(n)),u.push(i-U(n))); const d=be(t,o.filter(t=>B(t)!==e),r.use); for(const n of o)B(n)===e&&(f.push(tokenOdds(t,d,n)),h.push(tokenTarget(n)),p.push(d.base)) } const m=e=>hasToken(e)&&!g(e),_=(o.filter(m),i({
}
,t,{
pr:o.filter(e=>!m(e)) } )),v=Le(_,r.use),y=be(_,_.pr,r.use); y.cal=Me(v.logits,v.y); const A=se(t,l,s.use,s.lambdas,s.ppK),C=(s,r,l)=>e(e(s.tvl_usd*n(re(t,A,s)))*tokenOdds(l,r,s)),x=e=>e.map((e,t)=>t).sort((t,n)=>e[n]-e[t]).slice(0,10).map(e=>t.ranked[e].slug),S=e=>{
const t=Array(e.length); return e.map((e,t)=>t).sort((t,n)=>e[t]-e[n]).forEach((e,n)=>t[e]=n),t } ,E=(e,t)=>{
const n=S(e),s=S(t),r=e.length; return 1-6*n.reduce((e,t,n)=>e+(t-s[n])**2,0)/(r*(r*r-1)) } ,$=(e,n,s,r)=>{
const l=ye(n); return t.ranked.map(o=>{
const a=l.has(o.slug)?ke(e,n,s,o):s; return r&&(t.oddsStrict[o.slug]=w(tokenOdds(e,a,o))),C(o,a,e) } ) } ,P=$(t,t.pr,r.fit,!1); t.oddsStrict={
}
,$(_,_.pr,y,!0); const O=x(P),D=e=>x(e).filter(e=>O.includes(e)).length,L=i({
}
,t.aCh); for(const e in L)null!=L[e]&&(L[e]+=365); const q=i({
}
,t,{
aCh:L,mdnAgeDays:Y(t)+365,growthOv:{
}
}
),M=be(q,q.pr,r.use); M.cal=r.fit.cal; const I=$(q,q.pr,M,!1),R=r.use.filter(e=>!e.startsWith("age")),T=Le(t,R),F=qe(t,R),K=Me(T.logits,T.y),N=be(t,t.pr,R); N.cal=K,t.oddsNoAge={
}
; const j=t.ranked.map(e=>(t.oddsNoAge[e.slug]=w(tokenOdds(t,N,e)),C(e,N,t))),z=r.use.concat(["offlist"]),W=Le(t,z),G=qe(t,z),Q=Me(W.logits,W.y),X=be(t,t.pr,z),V=(e,t)=>w(Ee(e.logits.map(e=>Ie(e,t)),e.y)); X.cal=Q; const H=t.ranked.filter(e=>t.watch.has(e.slug)).map(e=>tokenOdds(t,X,e)-tokenOdds(t,r.fit,e)),J=t.pr.filter(e=>!d(e)),Z=i({
}
,t,{
pr:J } ),ee=Le(Z,r.use),te=qe(Z,r.use),ne=Me(ee.logits,ee.y); return{
value_cat_miss:b(le(c)),value_cat_flat:b(le(u)),value_cat_n:c.length,odds_cat_brier:w(Ee(f,h)),odds_cat_auc:w($e(f,h)),odds_cat_base:w(Ee(p,h)),age_top10:D(I),age_rho:b(E(P,I)),na_b10:V(T,K),na_bwf:V(F,K),na_top10:D(j),na_rho:b(E(P,j)),dl_b10:V(W,Q),dl_bwf:V(G,Q),dl_wk:b(k(H)),ob_n:J.length,ob_b10:V(ee,ne),ob_bwf:V(te,ne) } } (s,l,c); return{
ctx:s,vs:l,os:c,vfit:u,ofit:f,bd:h,boot:m,blind:_ } } return{
buildRadar:function(e){
const{
ctx:t,vs:r,os:l,vfit:o,ofit:a,bd:i,boot:u,blind:f } =He(e),d=buildRows(t,o,r,a,i,u),g=e=>{
const n=tokenOdds(t,a,e),s=u.oddsQ[e.slug]; return[s.q25,s.q75,s.q10,s.q90].map(e=>e/n) } ,h=t.cm.map(g),_=ae(t.cm.filter(xe),ie).slice(30).map(g),v={
ranked:0,priced:0,token:0,aside:0 } ; for(const e of t.all)v[t.lanes[e.slug].lane]++; const y={
Farm:0,Marginal:0,Skip:0 } ; let A=d[0]; for(const e of d)y[e.verdict]++,e.net_per_hour>A.net_per_hour&&(A=e); const C=function(e,t,n){
const s=le(t.looErrs),r=le(t.wfErrs); let l=0,o=0; for(let a=1; a<=10; a++){
const i=t.use.concat(["noise"]); i.noiseSeed=a; const c=ce(e,e.cm,i,t.lambdas,t.ppK),u=ue(e,e.cm,i,t.lambdas,t.ppK); c.miss<s&&u.miss<r&&1-Math.sqrt(c.miss*u.miss/(s*r))>=.02&&fe(e,e.cm,i,t.lambdas,t.ppK,"noise")>=.9&&l++; const f=n.use.concat(["noise"]); f.noiseSeed=a; const d=Le(e,f).brier,g=qe(e,f).brier; d<n.tf.brier&&g<n.wf.brier&&(n.tf.brier-d)/n.tf.brier+(n.wf.brier-g)/n.wf.brier>=.02&&o++ } return{
vKept:l,oKept:o } } (t,r,l),x=d.filter(e=>e.imp),S=d.filter(e=>!e.imp),E=d.slice(0,10).map(e=>e.slug),$=e=>e.range_hi/s(1,e.range_lo),P={
imp_n:x.length,imp_top10:x.filter(e=>e.rank<=10).length,noimp_overlap:S.slice(0,10).filter(e=>E.includes(e.slug)).length,imp_width_med:b(k(x.map(e=>e.imp_hi-e.imp_lo))),band_imp:p(k(x.map($))),band_obs:p(k(S.map($))) } ,O={
version:"radar-8",as_of:t.asOf,scanned:t.all.length,watchlist:(e.watchlist||[]).slice(),lane_counts:v,lane_detail:F(t),comps_n:t.cm.length,peers_n:t.pr.length,rows:d,ledger:Ve(t),value_ladder:r.ladder,odds_ladder:l.ladder,odds_use:l.use.slice(),noise_value_kept:C.vKept,noise_odds_kept:C.oKept,odds_fit:{
auc10:w(a.auc10),aucwf:w(a.aucwf),cal_b10:w(a.cal_b10),cal_bwf:w(a.cal_bwf),brier_decomp:a.brier_decomp } ,value_fit:{
mult100:b(n(o.w[0])),slope:b(o.w[1]),lam_cat:r.lambdas.cat||null } ,brier_bins:a.brier_bins,range_honesty:Re(r.looErrs,r.wfErrs,i,h,_),blind:f,c2:P,verdict_counts:y,best_farm:A?{
name:A.name,net_per_hour:A.net_per_hour } :null,total_implied:Se(d.map(e=>e.implied)),scenario:SCENARIO,ctx:t } ; return O.checks=function(e,t){
const n=e.watchlist.length,s=t.filter(e=>e.watchlist).length,r=new Set(e.ledger.map(e=>e.slug)),l=e.watchlist.every(e=>r.has(e)),o=t.every((e,n)=>e.rank===n+1&&(0===n||t[n-1].implied>=e.implied)),a=Se(t.map(e=>e.implied)),i=t.every(e=>{
const t=e.farm.steps; return t.length>=10&&t.length<=14&&t.every(stepOk)&&Math.abs(t.reduce((e,t)=>e+t.cost,0)-e.farm.fees)<=.06&&t.reduce((e,t)=>e+t.minutes,0)===e.farm.minutes } ),u=e.value_ladder.every(e=>!e.kept||null==e.id||null==e.sign||e.sign>=.9),f=e.lane_counts,d=Se(Object.values(f))===e.scanned,g=Ce(e.odds_use,"age")&&Ce(e.odds_use,"growth")&&e.value_ladder[1].kept&&t.every(e=>["age","growth"].every(t=>e.odds_detail.contribs.some(e=>RegExp(t,"i").test(e.term)))),h=e.range_honesty||{
}
,p=h.wf_2575>=.35&&h.wf_2575<=.65&&h.wf_1090>=.65&&h.wf_1090<=.92&&t.every(e=>e.range_lo90<e.range_lo&&e.range_lo<e.implied&&e.implied<e.range_hi&&e.range_hi<e.range_hi90),_=(e,t,n,s)=>({
key:e,ok:t,label:n,value:s } ); return[_("rc",o&&a===e.total_implied,"Table=board","sealed $"+c(a)),_("rnk",o,"Ranks 1-"+t.length,"mono"),_("wch",l&&s===n,"Watchlist",s+"/"+n+(l?" led":" miss")),_("led",e.ledger.length===e.scanned,"Ledger",e.ledger.length+"/"+e.scanned),_("pln",i,"Plans",t.length+""),_("gt",u,"Gate","≥90%"),_("noi",e.noise_value_kept+e.noise_odds_kept===0,"Noise",e.noise_value_kept+e.noise_odds_kept+"/20"),_("rng",p,"Ranges","WF "+m(h.wf_2575)+"/"+m(h.wf_1090)+" v50/80"),_("lns",d,"Lanes",f.ranked+"·"+f.token+"·"+f.priced+"·"+f.aside),_("sig",g,"Terms","size+cat")] } (O,d),O } ,recomputeBoard:function(e,t){
const{
ctx:n,vs:s,vfit:r,ofit:l,bd:o,boot:a } =He(e); return buildRows(n,r,s,l,o,a,i({
}
,SCENARIO,t||{
}
)) } ,tokenOdds:tokenOdds,impliedOf:impliedOf,farmPlan:farmPlan,optionalSteps:optionalSteps,tokenStatus:tokenStatus,tokenTarget:tokenTarget,SCENARIO:SCENARIO } } (); "undefined"!=typeof module&&module.exports&&(module.exports=API),"undefined"!=typeof window&&(window.MODEL_API=API);
