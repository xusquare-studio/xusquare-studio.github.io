/* 月報產生器：共用畫面片段 */
(function(){
const MR=window.MR,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
MR.esc=esc;
// 欄位對應表單：回傳 HTML；select 的 data-role 對應 role 名稱
MR.mappingHTML=(headers,role)=>{
  const io=role.income>=0&&role.expense>=0;
  const keys=io?['date','income','expense','category','group','note']:['date','amount','category','group','note'];
  const opt=v=>`<option value="-1">（不使用）</option>`+headers.map((h,i)=>`<option value="${i}"${i===v?' selected':''}>${esc(h)}</option>`).join('');
  return `<div class="map">`+keys.map(k=>`<label><span>${MR.roleNames[k]}${['date',io?'expense':'amount'].includes(k)?' *':''}</span><select data-role="${k}">${opt(role[k])}</select></label>`).join('')+`</div>`;
};
MR.readMapping=(root,role)=>{root.querySelectorAll('select[data-role]').forEach(s=>role[s.dataset.role]=+s.value);return role;};
MR.monthOptions=(months,sel)=>months.map(m=>{const [y,mm]=m.split('-');return `<option value="${m}"${m===sel?' selected':''}>${y} 年 ${+mm} 月</option>`;}).join('');
// 標準月報區塊
MR.reportHTML=(R,opt={})=>{
  const k=(t,v,sub)=>`<div class="kpi"><small>${t}</small><b>${v}</b>${sub?`<em>${sub}</em>`:''}</div>`;
  const chg=R.chg==null?'無上月資料':`較上月 ${MR.pct(R.chg)}`;
  let h=`<div class="kpis">`;
  if(R.io)h+=k('收入',MR.money(R.income))+k('支出',MR.money(R.total),chg)+k('結餘',MR.money(R.net));
  else h+=k('本月合計',MR.money(R.total),chg)+k('筆數',R.count+' 筆')+k('最高類別',esc(R.cats[0]?R.cats[0].k:'—'),R.cats[0]?MR.money(R.cats[0].v):'');
  h+=`</div><section class="sum"><h4>摘要</h4><ul>${R.summary.map(s=>`<li${/請確認/.test(s)?' class="flag"':''}>${esc(s)}</li>`).join('')}</ul></section>`;
  h+=`<section><h4>${R.io?'支出':'各類別'}金額</h4>${MR.barsSVG(R.cats.slice(0,8),{label:'各類別金額'})}
    <table><thead><tr><th>類別</th><th>本月</th><th>占比</th>${R.hasPrev?'<th>上月</th><th>增減</th>':''}</tr></thead><tbody>
    ${R.cats.map(c=>`<tr><td>${esc(c.k)}</td><td>${MR.money(c.v)}</td><td>${(c.share*100).toFixed(1)}%</td>${R.hasPrev?`<td>${MR.money(c.prev)}</td><td class="${c.chg>0?'up':c.chg<0?'down':''}">${c.chg==null?'新增':MR.pct(c.chg)}</td>`:''}</tr>`).join('')}
    <tr class="tot"><td>合計</td><td>${MR.money(R.total)}</td><td>100%</td>${R.hasPrev?`<td>${MR.money(R.ptotal)}</td><td>${R.chg==null?'':MR.pct(R.chg)}</td>`:''}</tr></tbody></table></section>`;
  if(R.io&&R.incomeCats.length)h+=`<section><h4>收入明細</h4><table><tbody>${R.incomeCats.map(c=>`<tr><td>${esc(c.k)}</td><td>${MR.money(c.v)}</td></tr>`).join('')}</tbody></table></section>`;
  if(R.groups.length>1)h+=`<section><h4>各${esc(R.groupName)}金額</h4>${MR.barsSVG(R.groups,{label:'各分組金額',color:'#7a5530'})}</section>`;
  if(!opt.noDaily)h+=`<section><h4>每日金額</h4>${MR.dailySVG(R.daily)}</section>`;
  return h;
};
MR.baseCSS=`
.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:14px}
.kpi{background:#fff;border:1.5px solid #2a2219;border-radius:8px;padding:10px 14px}
.kpi small{display:block;font-size:12px;color:#6b6052}.kpi b{font-size:22px;font-weight:700;display:block;line-height:1.3}.kpi em{font-style:normal;font-size:12px;color:#6b6052}
.sum ul{margin:4px 0 0;padding-left:1.2em}.sum li{margin:2px 0}.sum li.flag{color:#b3341f;font-weight:500}
section svg{max-width:620px;display:block}
section h4{font-family:Huninn,"Noto Sans TC",sans-serif;font-weight:400;font-size:17px;margin:18px 0 6px;letter-spacing:.04em}
table{width:100%;border-collapse:collapse;font-size:14px;margin-top:6px}th,td{padding:5px 8px;border-bottom:1px solid #e3d8c0;text-align:right}th:first-child,td:first-child{text-align:left}
th{font-weight:500;color:#6b6052;font-size:12px}tr.tot td{font-weight:700;border-top:1.5px solid #2a2219}td.up{color:#b3341f}td.down{color:#2f6b52}
.map{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.map label span{display:block;font-size:12px;color:#6b6052}
select.month{width:auto!important}
.map select,select.month{width:100%;font:inherit;font-size:14px;padding:5px 6px;border:1.5px solid #2a2219;border-radius:6px;background:#fff}
@media(max-width:640px){.kpis{grid-template-columns:1fr 1fr}.kpi b{font-size:18px}}
@media print{.noprint{display:none!important}body{background:#fff!important}}
`;
})();
