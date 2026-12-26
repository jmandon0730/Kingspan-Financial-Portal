(()=>{'use strict';
const $=s=>document.querySelector(s),KEY='kingspan-portal:';
const C={navy:'#004288',perf:'#004288',perf2:'#8fb0d8',cash:'#0f9d75',cash2:'#7fd3b8',ret:'#C0995D',retD:'#8a6a35',ret2:'#e6d3b3',pos:'#3a3a3a',pos2:'#b9c4ce',neg:'#d64545',grey:'#9aa7b3'};
const ICON={home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',perf:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',cash:'<rect x="2" y="6" width="20" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.6"/>',ret:'<path d="M12 2v20M17 6.5c-1-1.5-3-2.5-5-2.5-3 0-5 1.5-5 3.8C7 13 17 10.5 17 16c0 2.3-2 3.9-5 3.9-2.4 0-4.4-1-5.4-2.7"/>',pos:'<path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6"/>'};
const SCR=[{id:'home',t:'Executive Overview',s:'Home',c:C.navy},{id:'perf',t:'Business Performance',s:'Performance',c:C.perf},{id:'cash',t:'Cash & Debt',s:'Cash & Debt',c:C.cash},{id:'ret',t:'Shareholder Returns',s:'Returns',c:C.ret},{id:'pos',t:'Financial Position',s:'Position',c:C.pos,detail:true}];
const DEF={
 revenue:['Revenue','Group revenue as reported in the consolidated income statement.'],
 tradingProfit:['Trading profit','Kingspan-reported trading profit: operating profit before amortisation of intangibles and non-trading items.'],
 tradingMargin:['Trading margin','Trading profit ÷ revenue.'],
 pat:['Profit after tax','Profit for the year, including non-controlling interests, as reported.'],
 patMargin:['Net margin','Profit after tax ÷ revenue.'],
 eps:['Basic EPS','Basic earnings per share, in euro cent, as reported.'],
 dps:['Dividend per share','Total dividend per share for the financial year (interim + final), in euro cent, per Kingspan dividend history.'],
 payout:['Payout ratio','Dividend per share ÷ basic EPS for the same financial year.'],
 cover:['Dividend cover','Basic EPS ÷ dividend per share. Higher means more earnings retained.'],
 grossProfit:['Gross profit','Revenue less cost of sales. Available FY2021–FY2025.'],
 grossMargin:['Gross margin','Gross profit ÷ revenue. Available FY2021–FY2025.'],
 netDebt:['Net debt','Year-end net debt as reported by Kingspan. From FY2019 it is shown pre-IFRS 16 (excluding lease liabilities), per banking covenants.'],
 leverage:['Net debt / EBITDA','As reported by Kingspan. From FY2019 calculated pre-IFRS 16, per banking covenants.'],
 cash:['Cash & equivalents','Year-end cash and cash equivalents. Available FY2021–FY2025.'],
 opCF:['Operating cash flow','Net cash from operating activities. Available FY2021–FY2025.'],
 totalAssets:['Total assets','Year-end consolidated total assets.'],totalLiabilities:['Total liabilities','Total assets less total equity.'],totalEquity:['Total equity','Equity including non-controlling interests.'],
 equityRatio:['Equity ratio','Total equity ÷ total assets.'],gearing:['Gearing','Net debt ÷ total equity.'],currentRatio:['Current ratio','Current assets ÷ current liabilities.'],
 nwc:['Net working capital','Current assets less current liabilities.'],roa:['Return on assets','Profit after tax ÷ average total assets (opening and closing). Not available for FY2021, which has no opening balance in the dataset.']};
let D,S={scr:'home',year:2025};
try{S.year=+localStorage.getItem(KEY+'year')||2025}catch(e){}
const H=k=>D.head[k],DT=k=>D.detail[k];
const g=(src,k,y)=>{const o=src[k];if(!o)return null;const v=o[String(y)];return v==null?null:v};
const hv=(k,y)=>g(D.head,k,y),dv=(k,y)=>g(D.detail,k,y);
const isD=y=>D.meta.detailYears.includes(+y);
// ---------- formatting
const neg=(v,s)=>(v<0?'−':'')+s;
const fm=v=>v==null||!isFinite(v)?'n/a':Math.abs(v)>=1000?neg(v,'€'+(Math.abs(v)/1000).toFixed(2)+'bn'):neg(v,'€'+Math.abs(v).toFixed(Math.abs(v)<100?1:0)+'m');
const fa=v=>Math.abs(v)>=1000?neg(v,'€'+(Math.abs(v)/1000).toFixed(1)+'bn'):neg(v,'€'+Math.round(Math.abs(v))+'m');
const fc=v=>v==null||!isFinite(v)?'n/a':v.toFixed(1)+'c';
const fp=v=>v==null||!isFinite(v)?'n/a':(v*100).toFixed(1)+'%';
const fx=v=>v==null||!isFinite(v)?'n/a':v.toFixed(2)+'×';
const fd=v=>v==null||!isFinite(v)?'n/a':Math.round(v)+' days';
const div=(a,b)=>a==null||b==null||!b?null:a/b;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ---------- derived metrics
const M={
 tradingMargin:y=>div(hv('tradingProfit',y),hv('revenue',y)),patMargin:y=>div(hv('pat',y),hv('revenue',y)),
 payout:y=>div(hv('dps',y),hv('eps',y)),cover:y=>div(hv('eps',y),hv('dps',y)),
 grossMargin:y=>div(dv('grossProfit',y),hv('revenue',y)),equityRatio:y=>div(dv('totalEquity',y),dv('totalAssets',y)),
 gearing:y=>isD(y)?div(hv('netDebt',y),dv('totalEquity',y)):null,currentRatio:y=>div(dv('currentAssets',y),dv('currentLiabilities',y)),
 nwc:y=>dv('currentAssets',y)==null?null:dv('currentAssets',y)-dv('currentLiabilities',y),
 roa:y=>{const a=dv('totalAssets',y),b=dv('totalAssets',y-1);return a==null||b==null?null:div(hv('pat',y),(a+b)/2)},
 cogs:y=>dv('grossProfit',y)==null?null:hv('revenue',y)-dv('grossProfit',y),
 dso:y=>div(dv('receivables',y),hv('revenue',y))*365||null,dio:y=>{const c=M.cogs(y);return c?dv('inventory',y)/c*365:null},dpo:y=>{const c=M.cogs(y);return c?dv('payables',y)/c*365:null}};
const yoy=(f,y)=>{const a=f(y),b=f(y-1);return a==null||b==null||!b?null:(a-b)/Math.abs(b)};
const ppt=(f,y)=>{const a=f(y),b=f(y-1);return a==null||b==null?null:(a-b)*100};
const cagr=(k,y,n)=>{const a=hv(k,y),b=hv(k,y-n);return a==null||b==null||b<=0?null:Math.pow(a/b,1/n)-1};
// ---------- components
const delta=(d,type='pct',inv=false)=>{if(d==null)return'<div class="d na">vs prior year: n/a</div>';if(Math.abs(type==='ppt'?d:d*100)<0.05)return`<div class="d na">▬ flat vs FY${S.year-1}</div>`;const good=inv?d<0:d>=0;const t=type==='ppt'?(d>=0?'+':'−')+Math.abs(d).toFixed(1)+' pts':(d>=0?'+':'−')+Math.abs(d*100).toFixed(1)+'%';return`<div class="d ${good?'up':'dn'}">${d>=0?'▲':'▼'} ${t} <span class="na">vs FY${S.year-1}</span></div>`};
const levD=y=>{const a=hv('leverage',y),b=hv('leverage',y-1);if(a==null||b==null)return'<div class="d na">vs prior year: n/a</div>';if(Math.abs(a-b)<0.005)return`<div class="d na">▬ flat vs FY${y-1}</div>`;return`<div class="d ${a<=b?'up':'dn'}">${a>b?'▲':'▼'} ${Math.abs(a-b).toFixed(2)}× <span class="na">vs FY${y-1}</span></div>`};
const kpi=(def,val,dl,c)=>`<button type="button" class="kpi" style="--c:${c}" data-def="${def}"><div class="l">${esc(DEF[def][0])}</div><div class="v ${val==='n/a'?'na':''}">${val}</div>${dl}</button>`;
const sect=(h,s='')=>`<div class="sect"><h2>${h}</h2><span>${s}</span></div>`;
const legend=items=>`<div class="legend">${items.map(([n,c,ln])=>`<span><i class="${ln?'ln':''}" style="background:${c}"></i>${n}</span>`).join('')}</div>`;
const card=(h,sub,body,id='')=>`<div class="card"${id?` id="${id}"`:''}><h3>${h}</h3><div class="sub">${sub}</div>${body}</div>`;
const rows=r=>`<div class="rows">${r.map(([a,b,t])=>`<div class="row${t?' t':''}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const foot=()=>`<div class="foot">Source: ${esc(D.meta.source)} · Status: published (audited) · Refreshed ${new Date(D.meta.refreshed).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}<br>Gross profit, balance sheet and cash-flow detail (FY2021–FY2025) from standardised filings data · All figures EUR · Personal use · Not affiliated with or endorsed by Kingspan Group plc</div>`;
const charts=[];const reg=(id,cfg)=>charts.push([id,cfg]);
// ---------- chart engine: grouped bars + lines (left/right axis)
function nice(lo,hi){if(hi===lo)hi=lo+1;const raw=(hi-lo)/4,p=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(m=>m*p).find(s=>s>=raw);return{lo:Math.floor(lo/st)*st,hi:Math.ceil(hi/st)*st,st}}
function draw(id,c){const el=document.getElementById(id);if(!el)return;const W=Math.max(280,el.clientWidth),Hh=c.h||(W<520?210:250);
 const L=c.axisL?44:8,R=c.lines&&c.lines.some(l=>l.axis==='r')?40:10,T=18,B=24,pw=W-L-R,ph=Hh-T-B,n=c.labels.length,slot=pw/n;
 const bv=(c.bars||[]).flatMap(b=>b.vals).filter(v=>v!=null),ll=(c.lines||[]).filter(l=>l.axis!=='r'),lr=(c.lines||[]).filter(l=>l.axis==='r');
 const lv=[...bv,...ll.flatMap(l=>l.vals).filter(v=>v!=null)];const A=nice(Math.min(0,...lv),Math.max(0,...lv));
 const rv=lr.flatMap(l=>l.vals).filter(v=>v!=null);const Bx=rv.length?nice(Math.min(0,...rv),Math.max(...rv)*1.35):null;
 const yL=v=>T+ph-(v-A.lo)/(A.hi-A.lo)*ph,yR=v=>T+ph-(v-Bx.lo)/(Bx.hi-Bx.lo)*ph;
 let s=`<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(c.aria||'chart')}">`;
 for(let v=A.lo;v<=A.hi+1e-9;v+=A.st){s+=`<line class="gl" x1="${L}" x2="${W-R}" y1="${yL(v)}" y2="${yL(v)}"/>`;if(c.axisL)s+=`<text x="${L-6}" y="${yL(v)+3}" text-anchor="end">${c.af(v)}</text>`}
 if(Bx)for(let v=Bx.lo;v<=Bx.hi+1e-9;v+=Bx.st)s+=`<text x="${W-R+6}" y="${yR(v)+3}">${lr[0].af(v)}</text>`;
 if(A.lo<0)s+=`<line x1="${L}" x2="${W-R}" y1="${yL(0)}" y2="${yL(0)}" stroke="#8796a3"/>`;
 const si=c.labels.indexOf(c.sel);if(si>=0)s+=`<rect class="sel" x="${L+si*slot}" y="${T-6}" width="${slot}" height="${ph+6}" fill="${C.navy}" rx="6"/>`;
 const labs=[],nb=(c.bars||[]).length,gw=Math.min(slot*.72,nb*34),bw=nb?gw/nb:0,many=n>8;
 (c.bars||[]).forEach((b,j)=>b.vals.forEach((v,i)=>{if(v==null)return;const x=L+i*slot+(slot-gw)/2+j*bw,y0=yL(0),y1=yL(v);const op=many&&si>=0&&i!==si?.55:1;
  s+=`<rect x="${x+.5}" y="${Math.min(y0,y1)}" width="${Math.max(1,bw-1)}" height="${Math.max(1,Math.abs(y1-y0))}" rx="${Math.min(3,bw/3)}" fill="${b.color}" opacity="${op}"/>`;
  if((nb===1&&!many)||(i===si&&nb<3))labs.push({x:x+bw/2,y:v>=0?y1-4:y1+11,t:c.vf(v),c:''})}));
 (c.lines||[]).forEach(l=>{const yy=l.axis==='r'?yR:yL;let p='';l.vals.forEach((v,i)=>{if(v==null)return;p+=(p?'L':'M')+(L+i*slot+slot/2)+','+yy(v)});
  s+=`<path d="${p}" fill="none" stroke="${l.color}" stroke-width="2.4" stroke-linejoin="round"${l.dash?' stroke-dasharray="5 4"':''}/>`;
  l.vals.forEach((v,i)=>{if(v==null)return;const on=i===si;s+=`<circle cx="${L+i*slot+slot/2}" cy="${yy(v)}" r="${on?4.5:2.6}" fill="${on?l.color:'#fff'}" stroke="${l.color}" stroke-width="2"/>`;
   if(on)labs.push({x:L+i*slot+slot/2,y:yy(v)-9,t:l.vf(v),c:l.color,ln:1,py:yy(v)})})});
 // resolve collisions among labels (approx text width 6px/char)
 labs.forEach(a=>a.w=a.t.length*6);labs.sort((a,b)=>a.y-b.y);
 for(let k=0;k<labs.length;k++)for(let m=0;m<k;m++){const a=labs[m],b=labs[k];if(Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<12){if(b.ln&&b.py!=null&&b.py+16<T+ph)b.y=b.py+16;else b.y=a.y+12}}
 labs.forEach(a=>s+=`<text class="lab" x="${a.x}" y="${a.y}" text-anchor="middle"${a.c?` style="fill:${a.c}"`:''}>${a.t}</text>`);
 const step=slot<24?2:1;c.labels.forEach((t,i)=>{if((n-1-i)%step&&i!==si)return;const lab=slot<44?"'"+String(t).slice(2):'FY'+t;s+=`<text x="${L+i*slot+slot/2}" y="${Hh-6}" text-anchor="middle"${i===si?' style="fill:'+C.navy+';font-weight:700"':''}>${lab}</text>`});
 c.labels.forEach((t,i)=>s+=`<rect class="hit" data-i="${i}" x="${L+i*slot}" y="${T-6}" width="${slot}" height="${ph+B}"/>`);
 el.innerHTML=s+'</svg>';
 el.querySelectorAll('.hit').forEach(h=>{const i=+h.dataset.i;const txt='FY'+c.labels[i]+' · '+[...(c.bars||[]).map(b=>b.name+' '+(b.vals[i]==null?'n/a':c.vf(b.vals[i]))),...(c.lines||[]).map(l=>l.name+' '+(l.vals[i]==null?'n/a':l.vf(l.vals[i])))].join(' · ');
  const show=e=>tip(txt,e);h.addEventListener('pointerenter',show);h.addEventListener('pointerdown',show);h.addEventListener('pointerleave',hideTip)})}
function waterfall(id,steps){const el=document.getElementById(id);if(!el)return;const W=Math.max(280,el.clientWidth),Hh=W<520?240:260,L=8,R=8,T=20,B=44,pw=W-L-R,ph=Hh-T-B,n=steps.length,slot=pw/n,bw=Math.min(slot*.68,64);
 let run=0;const seg=steps.map(st=>{if(st.total){run=st.v;return{...st,a:0,b:st.v}}const a=run;run+=st.v;return{...st,a,b:run}});const mx=Math.max(...seg.map(x=>Math.max(x.a,x.b)));const y=v=>T+ph-v/mx*ph;
 let s=`<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Revenue to profit after tax waterfall"><line class="gl" x1="${L}" x2="${W-R}" y1="${y(0)}" y2="${y(0)}"/>`;
 seg.forEach((g2,i)=>{const x=L+i*slot+(slot-bw)/2,col=g2.total?C.perf:g2.v<0?C.neg:C.cash;s+=`<rect x="${x}" y="${y(Math.max(g2.a,g2.b))}" width="${bw}" height="${Math.max(1.5,Math.abs(y(g2.a)-y(g2.b)))}" rx="3" fill="${col}"/>`;
  if(i<n-1)s+=`<line x1="${x+bw}" x2="${x+slot}" y1="${y(g2.b)}" y2="${y(g2.b)}" stroke="#b7c1ca" stroke-dasharray="3 3"/>`;
  s+=`<text class="lab" x="${x+bw/2}" y="${y(Math.max(g2.a,g2.b))-5}" style="font-size:${slot<60?9:10}px" text-anchor="middle">${fa(g2.v)}</text>`;
  const w=slot>=100?[g2.n]:g2.n.split(' '),fsz=slot<60?9:10;w.forEach((t,k)=>s+=`<text x="${x+bw/2}" y="${Hh-B+12+k*11}" text-anchor="middle" style="font-size:${fsz}px">${t}</text>`)});
 el.innerHTML=s+'</svg>'}
// ---------- tooltip / toast / sheet
const tipEl=$('#tip');let tipT;function tip(t,e){tipEl.textContent=t;tipEl.hidden=false;const w=tipEl.offsetWidth,x=Math.min(Math.max(8,e.clientX-w/2),innerWidth-w-8);tipEl.style.left=x+'px';tipEl.style.top=Math.max(8,e.clientY-44)+'px';clearTimeout(tipT);if(e.pointerType!=='mouse')tipT=setTimeout(hideTip,2600)}
function hideTip(){tipEl.hidden=true}
let toT;function toast(t){const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toT);toT=setTimeout(()=>el.hidden=true,2600)}
function openSheet(html){$('#sheetBody').innerHTML=html;$('#sheet').hidden=false;$('#scrim').hidden=false;const b=$('#sheet').querySelector('button');b&&b.focus()}
function closeSheet(){$('#sheet').hidden=true;$('#scrim').hidden=true;$('#fyBtn').focus()}
$('#scrim').addEventListener('click',closeSheet);addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheet').hidden)closeSheet()});
$('#fyBtn').addEventListener('click',()=>{const sc=SCR.find(x=>x.id===S.scr),ys=D.meta.years.slice().reverse();
 openSheet(`<h3>Financial year</h3><p>${sc.detail?'Financial Position covers FY2021–FY2025.':'Headline results available FY2011–FY2025.'}</p><div class="yrs">${ys.map(y=>`<button type="button" class="yr" data-y="${y}" aria-pressed="${y===S.year}"${sc.detail&&!isD(y)?' disabled':''}>FY${String(y).slice(2)}</button>`).join('')}</div>`);
 $('#sheetBody').querySelectorAll('.yr').forEach(b=>b.addEventListener('click',()=>{setYear(+b.dataset.y);closeSheet()}))});
function setYear(y){S.year=y;try{localStorage.setItem(KEY+'year',y)}catch(e){}render()}
// ---------- screens
const Y=()=>D.meta.years,DY=()=>D.meta.detailYears,ser=(k,ys)=>ys.map(y=>hv(k,y)),dser=(k,ys)=>ys.map(y=>dv(k,y)),mser=(f,ys)=>ys.map(f);
const pctAx=v=>Math.round(v*100)+'%';
function home(y){const r=hv('revenue',y),c10=cagr('revenue',y,10),c5=cagr('revenue',y,5),e10=cagr('eps',y,10);
 const chips=[`Trading margin ${fp(M.tradingMargin(y))}`,c5!=null?`Revenue 5Y CAGR ${fp(c5)}`:null,c10!=null?`Revenue 10Y CAGR ${fp(c10)}`:null,e10!=null?`EPS 10Y CAGR ${fp(e10)}`:null].filter(Boolean);
 reg('chHome',{labels:Y(),sel:y,axisL:true,af:fa,vf:fa,aria:'Revenue and trading margin FY2011 to FY2025',bars:[{name:'Revenue',color:C.perf,vals:ser('revenue',Y())}],lines:[{name:'Trading margin',color:C.retD,axis:'r',vals:mser(M.tradingMargin,Y()),vf:fp,af:pctAx}]});
 return`<div class="hero"><div><div class="k">Revenue · FY${y}</div><div class="v">${fm(r)}</div><div class="s">${yoy(k=>hv('revenue',k),y)==null?'First year in dataset':(yoy(k=>hv('revenue',k),y)>=0?'Up ':'Down ')+Math.abs(yoy(k=>hv('revenue',k),y)*100).toFixed(1)+'% on FY'+(y-1)}</div></div><div class="chips">${chips.map(c=>`<span class="chip">${c}</span>`).join('')}</div></div>
 ${sect('Headline results','FY'+y)}<div class="grid g4">${kpi('tradingProfit',fm(hv('tradingProfit',y)),delta(yoy(k=>hv('tradingProfit',k),y)),C.perf)}${kpi('pat',fm(hv('pat',y)),delta(yoy(k=>hv('pat',k),y)),C.perf)}${kpi('eps',fc(hv('eps',y)),delta(yoy(k=>hv('eps',k),y)),C.ret)}${kpi('dps',fc(hv('dps',y)),delta(yoy(k=>hv('dps',k),y)),C.ret)}</div>
 ${card('15-year growth','Revenue (€) and trading margin (%) · tap a year for detail',legend([['Revenue',C.perf],['Trading margin',C.retD,1]])+'<div class="chart" id="chHome"></div>')}
 ${sect('Balance sheet strength','FY'+y)}<div class="grid g4">${kpi('netDebt',fm(hv('netDebt',y)),delta(yoy(k=>hv('netDebt',k),y),'pct',true),C.cash)}${kpi('leverage',fx(hv('leverage',y)),levD(y),C.cash)}${kpi('payout',fp(M.payout(y)),delta(ppt(M.payout,y),'ppt'),C.ret)}${kpi('cover',fx(M.cover(y)),delta(yoy(M.cover,y)),C.ret)}</div>${foot()}`}
function perf(y){const d=isD(y);
 reg('chRev',{labels:Y(),sel:y,axisL:true,af:fa,vf:fa,aria:'Revenue and trading profit',bars:[{name:'Revenue',color:C.perf,vals:ser('revenue',Y())},{name:'Trading profit',color:C.perf2,vals:ser('tradingProfit',Y())}]});
 reg('chMar',{labels:Y(),sel:y,axisL:true,af:pctAx,vf:fp,aria:'Margins',lines:[{name:'Trading margin',color:C.perf,vals:mser(M.tradingMargin,Y()),vf:fp},{name:'Net margin',color:C.retD,vals:mser(M.patMargin,Y()),vf:fp},{name:'Gross margin',color:C.cash,dash:1,vals:mser(M.grossMargin,Y()),vf:fp}]});
 reg('chEps',{labels:Y(),sel:y,axisL:true,af:v=>Math.round(v)+'c',vf:fc,aria:'Basic EPS',bars:[{name:'Basic EPS',color:C.ret,vals:ser('eps',Y())}]});
 const gp=dv('grossProfit',y),op=dv('operatingProfit',y),pat=hv('pat',y),r=hv('revenue',y);
 return`${sect('Income statement','FY'+y)}<div class="grid g4">${kpi('revenue',fm(r),delta(yoy(k=>hv('revenue',k),y)),C.perf)}${kpi('tradingProfit',fm(hv('tradingProfit',y)),delta(yoy(k=>hv('tradingProfit',k),y)),C.perf)}${kpi('tradingMargin',fp(M.tradingMargin(y)),delta(ppt(M.tradingMargin,y),'ppt'),C.perf)}${kpi('pat',fm(pat),delta(yoy(k=>hv('pat',k),y)),C.perf)}
 ${kpi('patMargin',fp(M.patMargin(y)),delta(ppt(M.patMargin,y),'ppt'),C.perf)}${kpi('eps',fc(hv('eps',y)),delta(yoy(k=>hv('eps',k),y)),C.ret)}${kpi('grossProfit',fm(gp),d?delta(yoy(k=>dv('grossProfit',k),y)):'<div class="d na">Detail from FY2021</div>',C.pos)}${kpi('grossMargin',fp(M.grossMargin(y)),d?delta(ppt(M.grossMargin,y),'ppt'):'<div class="d na">Detail from FY2021</div>',C.pos)}</div>
 ${card('Revenue & trading profit','FY2011–FY2025 · tap a year for values',legend([['Revenue',C.perf],['Trading profit',C.perf2]])+'<div class="chart" id="chRev"></div>')}
 <div class="duo">${card('Margin trend','Trading, net and gross margin',legend([['Trading',C.perf,1],['Net',C.retD,1],['Gross (FY21+)',C.cash,1]])+'<div class="chart" id="chMar"></div>')}${card('Basic EPS','Euro cent per share','<div class="chart" id="chEps"></div>')}</div>
 ${d?card('Revenue to profit after tax','FY'+y+' · €','<div class="chart" id="wf"></div>'+`<div class="note">Operating profit is after intangible amortisation${y===2022?' and a non-trading item':''}, so it is below reported trading profit (${fm(hv('tradingProfit',y))}). Finance &amp; tax includes other non-operating items.</div>`,'wfc'):card('Revenue to profit after tax','FY'+y,'<div class="banner">The income statement breakdown is available for FY2021–FY2025. Select a year from FY2021 onwards to view it.</div>')}${foot()}`}
function wfSteps(y){const r=hv('revenue',y),gp=dv('grossProfit',y),op=dv('operatingProfit',y),pat=hv('pat',y);return[{n:'Revenue',v:r,total:1},{n:'Cost of sales',v:gp-r},{n:'Gross profit',v:gp,total:1},{n:'Operating costs',v:op-gp},{n:'Operating profit',v:op,total:1},{n:'Finance & tax',v:pat-op},{n:'Profit after tax',v:pat,total:1}]}
function cash(y){const d=isD(y),o=dv('opCF',y),i=dv('invCF',y),f=dv('finCF',y);
 reg('chNd',{labels:Y(),sel:y,axisL:true,af:fa,vf:fa,aria:'Net debt and leverage',bars:[{name:'Net debt',color:C.cash,vals:ser('netDebt',Y())}],lines:[{name:'Net debt / EBITDA',color:C.navy,axis:'r',vals:ser('leverage',Y()),vf:v=>v.toFixed(2)+'×',af:v=>v.toFixed(1)+'×'}]});
 reg('chCf',{labels:DY(),sel:y,axisL:true,af:fa,vf:fa,aria:'Cash flows',bars:[{name:'Operating',color:C.cash,vals:dser('opCF',DY())},{name:'Investing',color:C.neg,vals:dser('invCF',DY())},{name:'Financing',color:C.grey,vals:dser('finCF',DY())}]});
 return`${sect('Debt & liquidity','FY'+y)}<div class="grid g4">${kpi('netDebt',fm(hv('netDebt',y)),delta(yoy(k=>hv('netDebt',k),y),'pct',true),C.cash)}${kpi('leverage',fx(hv('leverage',y)),levD(y),C.cash)}
 ${kpi('cash',fm(dv('cash',y)),d?delta(yoy(k=>dv('cash',k),y)):'<div class="d na">Detail from FY2021</div>',C.cash)}${kpi('opCF',fm(o),d?delta(yoy(k=>dv('opCF',k),y)):'<div class="d na">Detail from FY2021</div>',C.cash)}</div>
 ${card('Net debt & leverage','FY2011–FY2025 · net debt (€) and net debt / EBITDA (×)',legend([['Net debt',C.cash],['Net debt / EBITDA',C.navy,1]])+'<div class="chart" id="chNd"></div>')}
 <div class="duo">${card('Cash flows','FY2021–FY2025',legend([['Operating',C.cash],['Investing',C.neg],['Financing',C.grey]])+'<div class="chart" id="chCf"></div>')}
 ${card('Cash flow summary','FY'+y,d?rows([['Operating activities',fm(o)],['Investing activities',fm(i)],['Financing activities',fm(f)],['Net cash flow (before FX)',fm(o+i+f),1],['Closing cash & equivalents',fm(dv('cash',y)),1]])+'<div class="note">Differences between net cash flow and the movement in cash reflect FX translation.</div>':'<div class="banner">The cash-flow breakdown is available for FY2021–FY2025.</div>')}</div>${foot()}`}
function ret(y){const d=isD(y);
 reg('chDps',{labels:Y(),sel:y,axisL:true,af:v=>Math.round(v)+'c',vf:fc,aria:'EPS and DPS',bars:[{name:'Basic EPS',color:C.ret2,vals:ser('eps',Y())},{name:'Dividend per share',color:C.ret,vals:ser('dps',Y())}]});
 reg('chPay',{labels:Y(),sel:y,axisL:true,af:pctAx,vf:fp,aria:'Payout ratio',lines:[{name:'Payout ratio',color:C.retD,vals:mser(M.payout,Y()),vf:fp}]});
 reg('chRe',{labels:DY(),sel:y,axisL:true,af:fa,vf:fa,aria:'Retained earnings',bars:[{name:'Retained earnings',color:C.ret,vals:dser('retainedEarnings',DY())}]});
 return`${sect('Per-share returns','FY'+y)}<div class="grid g4">${kpi('dps',fc(hv('dps',y)),delta(yoy(k=>hv('dps',k),y)),C.ret)}${kpi('eps',fc(hv('eps',y)),delta(yoy(k=>hv('eps',k),y)),C.ret)}${kpi('payout',fp(M.payout(y)),delta(ppt(M.payout,y),'ppt'),C.ret)}${kpi('cover',fx(M.cover(y)),delta(yoy(M.cover,y)),C.ret)}</div>
 ${card('Earnings & dividends per share','FY2011–FY2025 · euro cent',legend([['Basic EPS',C.ret2],['Dividend per share',C.ret]])+'<div class="chart" id="chDps"></div>'+'<div class="note">FY2019 reflects the interim dividend only; no final dividend was paid for that year.</div>')}
 <div class="duo">${card('Payout ratio','Dividend per share ÷ basic EPS','<div class="chart" id="chPay"></div>')}${card('Retained earnings','Year-end balance, FY2021–FY2025','<div class="chart" id="chRe"></div>')}</div>${foot()}`}
function pos(y){if(!isD(y))y=2021;const ta=dv('totalAssets',y),tl=dv('totalLiabilities',y),te=dv('totalEquity',y);
 reg('chBs',{labels:DY(),sel:y,axisL:true,af:fa,vf:fa,aria:'Liabilities and equity',bars:[{name:'Total liabilities',color:C.pos2,vals:dser('totalLiabilities',DY())},{name:'Total equity',color:C.pos,vals:dser('totalEquity',DY())}]});
 const ccc=M.dso(y)+M.dio(y)-M.dpo(y);
 return`${sect('Balance sheet','31 Dec '+y)}<div class="grid g4">${kpi('totalAssets',fm(ta),delta(yoy(k=>dv('totalAssets',k),y)),C.pos)}${kpi('totalLiabilities',fm(tl),delta(yoy(k=>dv('totalLiabilities',k),y),'pct',true),C.pos)}${kpi('totalEquity',fm(te),delta(yoy(k=>dv('totalEquity',k),y)),C.pos)}${kpi('equityRatio',fp(M.equityRatio(y)),delta(ppt(M.equityRatio,y),'ppt'),C.pos)}
 ${kpi('gearing',fp(M.gearing(y)),delta(ppt(M.gearing,y),'ppt',true),C.pos)}${kpi('currentRatio',fx(M.currentRatio(y)),delta(yoy(M.currentRatio,y)),C.pos)}${kpi('nwc',fm(M.nwc(y)),delta(yoy(M.nwc,y)),C.pos)}${kpi('roa',fp(M.roa(y)),delta(ppt(M.roa,y),'ppt'),C.pos)}</div>
 <div class="duo">${card('Funding structure','Total liabilities and equity, FY2021–FY2025',legend([['Liabilities',C.pos2],['Equity',C.pos]])+'<div class="chart" id="chBs"></div>')}
 ${card('Working capital days','FY'+y,rows([['Receivable days (DSO)',fd(M.dso(y))],['Inventory days (DIO)',fd(M.dio(y))],['Payable days (DPO)',fd(M.dpo(y))],['Cash conversion cycle',fd(ccc),1]])+'<div class="note">DSO on revenue; DIO and DPO on cost of sales. Year-end balances.</div>')}</div>${foot()}`}
const VIEWS={home,perf,cash,ret,pos};
// ---------- shell
function nav(){const h=SCR.map(s=>`<button type="button" class="tab" data-s="${s.id}"><svg viewBox="0 0 24 24">${ICON[s.id]}</svg><span>${s.s}</span></button>`).join('');$('#tabNav').innerHTML=h;$('#railNav').innerHTML=h;
 document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>go(b.dataset.s)))}
function go(id){if(!VIEWS[id])id='home';const sc=SCR.find(s=>s.id===id);if(sc.detail&&!isD(S.year)){toast('Financial Position covers FY2021–FY2025 · showing FY2021');S.year=2021}
 S.scr=id;if(location.hash!=='#'+id)history.replaceState(null,'','#'+id);render();scrollTo(0,0);$('#view').focus({preventScroll:true})}
function render(){charts.length=0;hideTip();const sc=SCR.find(s=>s.id===S.scr),y=S.year;
 document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-current',b.dataset.s===S.scr?'page':'false'));
 $('#title').textContent=sc.t;document.title=sc.t+' · Kingspan Executive Portal';$('#fyLbl').textContent='FY'+(sc.detail&&!isD(y)?2021:y);
 $('#view').innerHTML=VIEWS[S.scr](y);charts.forEach(([id,c])=>draw(id,c));if(S.scr==='perf'&&isD(y))waterfall('wf',wfSteps(y));
 $('#view').querySelectorAll('.kpi').forEach(k=>k.addEventListener('click',()=>{const[d1,d2]=DEF[k.dataset.def];openSheet(`<h3>${esc(d1)}</h3><p>${esc(d2)}</p><button type="button" class="yr" style="width:100%;margin-top:12px" id="shClose">Close</button>`);$('#shClose').addEventListener('click',closeSheet)}))}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(render,150)});
addEventListener('hashchange',()=>go(location.hash.slice(1)));
fetch('data.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{D=j;if(!D.meta.years.includes(S.year))S.year=D.meta.latestYear;nav();go(location.hash.slice(1)||'home')})
 .catch(()=>{$('#view').innerHTML='<div class="banner">Data could not be loaded. Check your connection and reopen the app.</div>'});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
window.__KS={M,hv,dv,S}; })();
