/* 月報產生器：共用核心（三個樣本共用）
   貼上表格 → 判斷欄位 → 依月份彙整 → 產出摘要文字、表格、圖。
   全部在瀏覽器內計算，不上傳資料。 */
(function(){
const MR = {};

/* ---------- 範例資料（虛構） ---------- */
function rng(seed){return ()=>(seed=seed*16807%2147483647)/2147483647;}
const pad=n=>String(n).padStart(2,'0');
function community(){ // 社區收支，民國日期，收入／支出兩欄
  const r=rng(7),out=[['日期','科目','摘要','收入','支出']];
  [[10,1.0],[11,1.12]].forEach(([m,k])=>{
    const d=x=>`115/${pad(m)}/${pad(x)}`;
    for(let i=0;i<6;i++)out.push([d(1+i*5),'管理費','住戶繳納 第'+(i+1)+'批',Math.round(18000+r()*6000),'']);
    out.push([d(5),'停車費','車位月租',m===10?24000:24000,'']);
    out.push([d(25),'利息收入','活存利息',Math.round(300+r()*80),'']);
    out.push([d(5),'保全費','保全公司月費','',45000]);
    out.push([d(6),'清潔費','清潔公司月費','',12000]);
    out.push([d(10),'電梯保養','定期保養','',6000]);
    out.push([d(18),'公共電費','台電帳單','',Math.round(8200*k+r()*600)]);
    out.push([d(19),'公共水費','自來水帳單','',Math.round(1800+r()*300)]);
    out.push([d(12),'雜支','文具與影印','',Math.round(400+r()*500)]);
    if(m===11){out.push([d(14),'修繕費','地下室排水泵更換','',18500]);out.push([d(22),'雜支','區權會茶點','',2600]);}
    else out.push([d(20),'修繕費','大門門弓器調整','',2200]);
  });
  return out;
}
function stores(){ // 門市營收，西元日期，一個金額欄，門市＋類別
  const r=rng(3),out=[['日期','門市','類別','營收']];
  const S=[['中山店',1.2],['西屯店',1],['苓雅店',.85]],C=[['飲品',9000],['餐點',15000],['甜點',4000]];
  [[10,31,1],[11,30,1.06]].forEach(([m,days,g])=>{
    for(let dd=1;dd<=days;dd++){const wk=new Date(2026,m-1,dd).getDay(),w=(wk===0||wk===6)?1.35:1;
      S.forEach(([s,sk])=>C.forEach(([c,base])=>{
        let v=base*sk*w*g*(.8+r()*.4); if(m===11&&s==='苓雅店'&&c==='甜點')v*=.55;
        out.push([`2026-${pad(m)}-${pad(dd)}`,s,c,Math.round(v/10)*10]);}));}
  });
  return out;
}
function office(){ // 行政經費，斜線日期，一個金額欄
  const r=rng(11),out=[['日期','經費項目','說明','金額']];
  const plan=[['印刷費','講義印製',3,2400],['郵資','公文寄送',4,320],['講座鐘點費','專題講座',2,4000],['交通費','講者交通',2,900],['膳費','會議便當',3,1500],['文具','辦公用品',2,520]];
  [[10,1],[11,1]].forEach(([m])=>{let day=2;
    plan.forEach(([it,desc,times,base])=>{for(let i=0;i<times;i++){let v=Math.round(base*(.85+r()*.3)/10)*10;
      if(m===11&&it==='印刷費')v=Math.round(v*1.9/10)*10;
      out.push([`2026/${m}/${day}`,it,desc+(times>1?'（第 '+(i+1)+' 次）':''),v]);day=day%27+3;}});
    if(m===11)out.push([`2026/11/26`,'設備維修','投影機燈泡更換',3800]);
  });
  return out;
}
MR.samples={
  community:{name:'社區收支',title:'社區財務月報',unit:'○○社區管理委員會',rows:community()},
  stores:{name:'門市營收',title:'門市營收月報',unit:'○○餐飲',rows:stores()},
  office:{name:'行政經費',title:'經費執行月報',unit:'○○辦公室',rows:office()},
};
MR.toText=rows=>rows.map(r=>r.join('\t')).join('\n');

/* ---------- 解析 ---------- */
MR.parseNum=v=>{if(v==null)return NaN;let s=String(v).trim();if(!s)return NaN;let neg=/^\(.*\)$/.test(s)||/^-/.test(s);
  s=s.replace(/[()\s,，$元]|NT\$?/g,'').replace(/^-/,'');if(!/^\d+(\.\d+)?$/.test(s))return NaN;return neg?-parseFloat(s):parseFloat(s);};
MR.parseDate=v=>{let s=String(v||'').trim().replace(/\s+\d{1,2}:\d{2}(:\d{2})?.*$/,'').replace(/[（(][一二三四五六日][)）]$/,'');
  let m=s.match(/^(\d{2,4})[\/\-.年](\d{1,2})[\/\-.月](\d{1,2})日?$/);
  if(!m)m=s.match(/^(\d{4})(\d{2})(\d{2})$/)||s.match(/^(\d{3})(\d{2})(\d{2})$/);
  if(m){let y=+m[1];if(y<1000)y+=1911;const mo=+m[2],d=+m[3];if(mo<1||mo>12||d<1||d>31)return null;return {y,m:mo,d};}
  m=s.match(/^(\d{1,2})[\/\-.](\d{1,2})$/);if(m)return {y:new Date().getFullYear(),m:+m[1],d:+m[2]};return null;};
MR.rowsFromText=text=>{
  const lines=String(text).replace(/^﻿/,'').replace(/\r/g,'').split('\n');
  const tab=lines.some(l=>l.includes('\t'));
  const split=l=>tab?l.split('\t'):(l.match(/("([^"]|"")*"|[^,]*)(,|$)/g)||[]).filter((x,i,a)=>!(i===a.length-1&&x==='')).map(x=>x.replace(/,$/,'').replace(/^"|"$/g,'').replace(/""/g,'"'));
  return lines.map(split);
};
const TOTAL=/^(合計|小計|總計|累計|本頁小計|本月合計|total|subtotal)$/i;
MR.table=raw=>{ // 找標題列、去掉前面的帳號資訊與合計列
  let rows=raw.map(r=>r.map(c=>String(c==null?'':c).trim())).filter(r=>r.some(c=>c));if(!rows.length)return {headers:[],rows:[]};
  const w=Math.max(...rows.map(r=>r.length));rows=rows.map(r=>{while(r.length<w)r.push('');return r;});
  const isText=c=>c&&isNaN(MR.parseNum(c))&&!MR.parseDate(c);
  let hi=-1;for(let i=0;i<Math.min(15,rows.length-1);i++){const t=rows[i].filter(isText).length;
    if(t>=2&&rows[i+1].some(c=>MR.parseDate(c))&&(hi<0||t>rows[hi].filter(isText).length))hi=i;}
  let headers,body;
  if(hi>=0){headers=rows[hi].map((h,i)=>h||'欄 '+(i+1));body=rows.slice(hi+1);}
  else{headers=rows[0].map((_,i)=>'欄 '+(i+1));body=rows;}
  body=body.filter(r=>!r.some(c=>TOTAL.test(c.replace(/\s/g,''))));
  return {headers,rows:body};
};
MR.parse=text=>MR.table(MR.rowsFromText(text));
/* 多個來源合併：依欄名對齊；多個來源時加「資料來源」欄 */
MR.merge=sources=>{const list=sources.filter(s=>s.rows.length);if(!list.length)return {headers:[],rows:[]};
  const headers=[];list.forEach(s=>s.headers.forEach(h=>{if(!headers.includes(h))headers.push(h);}));
  const multi=list.length>1;if(multi)headers.push('資料來源');
  const rows=[];list.forEach(s=>s.rows.forEach(r=>{const o=headers.map(h=>{const i=s.headers.indexOf(h);return i>=0?r[i]:'';});if(multi)o[o.length-1]=s.name;rows.push(o);}));
  return {headers,rows,aligned:multi&&list.some(s=>s.headers.join('|')!==list[0].headers.join('|'))};};
MR.detect=(headers,rows)=>{
  const n=rows.length||1,cols=headers.map((h,i)=>{const vals=rows.map(r=>r[i]).filter(v=>v!=='');
    const nn=vals.length||1,dt=vals.filter(v=>MR.parseDate(v)).length/nn,num=vals.filter(v=>!isNaN(MR.parseNum(v))).length/nn,uniq=new Set(vals).size/nn;
    return {i,h,dt,num,uniq,fill:vals.length/n};});
  const role={date:-1,amount:-1,income:-1,expense:-1,category:-1,group:-1,note:-1};
  const date=cols.find(c=>c.dt>.8);if(date)role.date=date.i;
  const nums=cols.filter(c=>c.i!==role.date&&c.num>.8&&!/餘額|結存|balance|序號|編號|單號|帳號|電話|統編/i.test(c.h));
  const inc=nums.find(c=>/收入|存入|轉入|收款|入帳|貸方|income|deposit|credit/i.test(c.h)),exp=nums.find(c=>/支出|提款|提領|轉出|付款|借方|expense|withdraw|debit/i.test(c.h));
  if(inc&&exp&&inc!==exp){role.income=inc.i;role.expense=exp.i;}else if(nums.length)role.amount=(nums.find(c=>/金額|營收|amount|合計|總/i.test(c.h))||nums[nums.length-1]).i;
  const texts=cols.filter(c=>c.i!==role.date&&!nums.includes(c)&&c.num<.8).sort((a,b)=>a.uniq-b.uniq);
  const cat=texts.find(c=>/科目|類別|項目|分類|category/i.test(c.h))||texts[0];if(cat)role.category=cat.i;
  const grp=texts.find(c=>c!==cat&&/門市|分店|店別|部門|單位|地點|據點|資料來源|store|branch|dept/i.test(c.h));if(grp)role.group=grp.i;
  const note=texts.find(c=>c!==cat&&c!==grp);if(note)role.note=note.i;
  return role;
};
MR.months=(rows,role)=>[...new Set(rows.map(r=>MR.parseDate(r[role.date])).filter(Boolean).map(d=>`${d.y}-${pad(d.m)}`))].sort();

/* ---------- 彙整 ---------- */
function sumBy(list,key,val){const m=new Map();list.forEach(x=>{const k=x[key]||'（未分類）';m.set(k,(m.get(k)||0)+x[val]);});
  return [...m].map(([k,v])=>({k,v})).sort((a,b)=>b.v-a.v);}
MR.build=(parsed,role,month)=>{
  const io=role.income>=0&&role.expense>=0;
  const recs=parsed.rows.map(r=>{const d=MR.parseDate(r[role.date]);if(!d)return null;
    const inc=io?(MR.parseNum(r[role.income])||0):0,exp=io?(MR.parseNum(r[role.expense])||0):0,amt=io?inc-exp:(MR.parseNum(r[role.amount])||0);
    return {ym:`${d.y}-${pad(d.m)}`,d:d.d,cat:role.category>=0?r[role.category]:'',grp:role.group>=0?r[role.group]:'',note:role.note>=0?r[role.note]:'',inc,exp,amt};}).filter(Boolean);
  const [y,m]=month.split('-').map(Number),pm=m===1?`${y-1}-12`:`${y}-${pad(m-1)}`;
  const cur=recs.filter(r=>r.ym===month),prev=recs.filter(r=>r.ym===pm),hasPrev=prev.length>0;
  const key=io?'exp':'amt',total=cur.reduce((s,r)=>s+r[key],0),ptotal=prev.reduce((s,r)=>s+r[key],0);
  const cats=sumBy(cur.filter(r=>!io||r.exp),'cat',key),pcats=new Map(sumBy(prev.filter(r=>!io||r.exp),'cat',key).map(x=>[x.k,x.v]));
  cats.forEach(c=>{c.share=total?c.v/total:0;c.prev=pcats.get(c.k)||0;c.chg=hasPrev&&c.prev?(c.v-c.prev)/c.prev:null;});
  const days=new Date(y,m,0).getDate(),daily=Array.from({length:days},(_,i)=>({d:i+1,v:0}));cur.forEach(r=>{if(daily[r.d-1])daily[r.d-1].v+=r[key];});
  const R={month,y,m,io,count:cur.length,total,ptotal,hasPrev,chg:hasPrev&&ptotal?(total-ptotal)/ptotal:null,cats,daily,
    groups:role.group>=0?sumBy(cur,'grp',key):[],groupName:role.group>=0?parsed.headers[role.group]:'',
    top:[...cur].sort((a,b)=>b[key]-a[key]).slice(0,5),
    income:io?cur.reduce((s,r)=>s+r.inc,0):0,incomeCats:io?sumBy(cur.filter(r=>r.inc),'cat','inc'):[]};
  R.net=R.income-R.total;
  const big=d=>Math.abs(d)>=Math.max(1000,total*.01);
  R.flags=cats.filter(c=>c.chg!=null&&Math.abs(c.chg)>=.3&&big(c.v-c.prev)).map(c=>({k:c.k,chg:c.chg,v:c.v,prev:c.prev}));
  if(role.group>=0&&hasPrev){const combo=l=>sumBy(l.map(r=>({...r,gc:r.grp+'・'+r.cat})),'gc',key),pc=new Map(combo(prev).map(x=>[x.k,x.v]));
    combo(cur).forEach(x=>{const p=pc.get(x.k);if(p&&Math.abs(x.v-p)/p>=.3&&big(x.v-p))R.flags.push({k:x.k,chg:(x.v-p)/p,v:x.v,prev:p});});}
  cats.filter(c=>hasPrev&&!c.prev&&big(c.v)).forEach(c=>R.flags.push({k:c.k,chg:null,v:c.v,prev:0,isNew:true}));
  R.summary=MR.summary(R);return R;
};
MR.money=v=>(v<0?'-':'')+'NT$'+Math.abs(Math.round(v)).toLocaleString('en-US');
MR.pct=v=>(v>0?'+':'')+(v*100).toFixed(1)+'%';
MR.summary=R=>{const s=[],lbl=R.io?'支出':'合計',top=R.cats[0];
  if(R.io)s.push(`${R.y} 年 ${R.m} 月收入 ${MR.money(R.income)}，支出 ${MR.money(R.total)}，結餘 ${MR.money(R.net)}。`);
  else s.push(`${R.y} 年 ${R.m} 月合計 ${MR.money(R.total)}，共 ${R.count} 筆。`);
  if(R.chg!=null)s.push(`${lbl}較上月${R.chg>=0?'增加':'減少'} ${Math.abs(R.chg*100).toFixed(1)}%。`);
  if(top)s.push(`金額最高為「${top.k}」${MR.money(top.v)}，占 ${(top.share*100).toFixed(1)}%。`);
  if(R.groups.length>1)s.push(`各${R.groupName||'分組'}以「${R.groups[0].k}」最高，「${R.groups[R.groups.length-1].k}」最低。`);
  R.flags.forEach(f=>s.push(f.isNew?`「${f.k}」本月新增 ${MR.money(f.v)}，請確認。`:`「${f.k}」較上月${f.chg>0?'增加':'減少'} ${Math.abs(f.chg*100).toFixed(0)}%，請確認。`));
  return s;};

/* ---------- 圖（單一色系，滑過顯示數值） ---------- */
MR.barsSVG=(list,opt={})=>{const W=opt.w||520,rowH=26,lw=opt.lw||96,max=Math.max(...list.map(x=>x.v),1),H=list.length*rowH+4,col=opt.color||'#2a2219';
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${opt.label||'各類別金額'}">`+list.map((x,i)=>{const bw=Math.max(2,(W-lw-110)*x.v/max),y=i*rowH+4;
    return `<g><title>${x.k}：${MR.money(x.v)}</title><text x="${lw-8}" y="${y+15}" text-anchor="end" font-size="13" fill="#2a2219">${x.k}</text><rect x="${lw}" y="${y+3}" width="${bw}" height="16" rx="3" fill="${col}"/><text x="${lw+bw+6}" y="${y+15}" font-size="12" fill="#5b5145">${MR.money(x.v)}</text></g>`;}).join('')+'</svg>';};
MR.dailySVG=(daily,opt={})=>{const W=opt.w||520,H=opt.h||120,max=Math.max(...daily.map(x=>x.v),1),bw=(W-30)/daily.length,col=opt.color||'#d9a441';
  return `<svg viewBox="0 0 ${W} ${H+18}" width="100%" role="img" aria-label="每日金額">`+`<line x1="24" y1="${H}" x2="${W}" y2="${H}" stroke="#cbbf9f"/>`+daily.map((x,i)=>{const h=x.v/max*(H-8),X=26+i*bw;
    return `<g><title>${x.d} 日：${MR.money(x.v)}</title><rect x="${X}" y="${H-h}" width="${Math.max(1,bw-2)}" height="${h}" rx="2" fill="${col}"/><rect x="${X}" y="0" width="${bw}" height="${H}" fill="transparent"/>${(x.d===1||x.d%5===0)?`<text x="${X+bw/2}" y="${H+14}" font-size="10" text-anchor="middle" fill="#5b5145">${x.d}</text>`:''}</g>`;}).join('')+'</svg>';};

/* ---------- 匯出 ---------- */
MR.toTSV=R=>{const L=[[`${R.y} 年 ${R.m} 月月報`],[],['類別','本月金額','占比','上月金額','增減']];
  R.cats.forEach(c=>L.push([c.k,Math.round(c.v),(c.share*100).toFixed(1)+'%',R.hasPrev?Math.round(c.prev):'',c.chg==null?'':(c.chg*100).toFixed(1)+'%']));
  L.push(['合計',Math.round(R.total),'100%',R.hasPrev?Math.round(R.ptotal):'',R.chg==null?'':(R.chg*100).toFixed(1)+'%']);
  if(R.io)L.push([],['收入合計',Math.round(R.income)],['結餘',Math.round(R.net)]);
  L.push([],['摘要'],...R.summary.map(s=>[s]));return L.map(r=>r.join('\t')).join('\n');};
MR.copy=async t=>{try{await navigator.clipboard.writeText(t);return true;}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();return true;}};
MR.roleNames={date:'日期',amount:'金額',income:'收入',expense:'支出',category:'類別',group:'分組',note:'說明'};
window.MR=MR;
})();
