const KEY="moneo_data_v1";
const defaultData={transactions:[],startDay:15,savings:0,debt:0,theme:"mist"};
let data=loadData(),kind="支出";
const $=id=>document.getElementById(id);
const expenseCats=["餐饮","交通","购物","日用品","娱乐","房租","通讯","医疗","其他"];
const incomeCats=["工资","兼职","奖金","退款","其他"];
function loadData(){try{return {...defaultData,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return {...defaultData}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function money(n){return "¥"+Number(n||0).toLocaleString("zh-CN",{minimumFractionDigits:2,maximumFractionDigits:2})}
function dateObj(s){const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)}
function dateStr(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function cycleFor(date){const d=dateObj(date),day=Number(data.startDay);let y=d.getFullYear(),m=d.getMonth();if(d.getDate()<day){m--;if(m<0){m=11;y--}}const start=new Date(y,m,day);const end=new Date(y,m+1,day-1);return {start:dateStr(start),end:dateStr(end)}}
function currentCycle(){return cycleFor(dateStr(new Date()))}
function inCurrent(t){const c=currentCycle();return t.date>=c.start&&t.date<=c.end}
function totals(items){return items.reduce((a,t)=>{if(t.kind==="收入")a.income+=t.amount;else a.expense+=t.amount;return a},{income:0,expense:0})}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function txHTML(t,index){return `<div class="transaction"><div class="tx-icon">${t.kind==="收入"?"↙":"↗"}</div><div class="tx-main"><div class="tx-title">${escapeHTML(t.note||t.category)}</div><div class="tx-meta">${escapeHTML(t.date)} · ${escapeHTML(t.category)}</div></div><div class="tx-amount ${t.kind==="收入"?"in":"out"}">${t.kind==="收入"?"+":"−"}${money(t.amount)}</div><button class="delete-tx" data-delete="${index}">删除</button></div>`}
function render(){
 document.body.dataset.theme=data.theme||"mist";
 const c=currentCycle(),items=data.transactions.filter(inCurrent),sum=totals(items),bal=sum.income-sum.expense;
 $("periodLabel").textContent=`${c.start.slice(5)} — ${c.end.slice(5)}`;
 $("balanceValue").textContent=money(bal);$("incomeValue").textContent="+"+money(sum.income);$("expenseValue").textContent="−"+money(sum.expense);
 $("homeIncome").textContent=money(sum.income);$("homeExpense").textContent=money(sum.expense);$("homeCount").textContent=items.length;
 const days=Math.max(1,Math.floor((dateObj(dateStr(new Date()))-dateObj(c.start))/86400000)+1);$("dailyAverage").textContent=money(sum.expense/days);
 $("recentList").innerHTML=items.length?items.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.created-b.created).slice(0,5).map(t=>txHTML(t,data.transactions.indexOf(t))).join(""):'<div class="empty-state">还没有记录，记下第一笔吧。</div>';
 const pf=$("billPeriodFilter").value,tf=$("billTypeFilter").value;
 let all=data.transactions.filter(t=>(pf==="all"||inCurrent(t))&&(tf==="all"||t.kind===tf)).sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created);
 $("allList").innerHTML=all.length?all.map(t=>txHTML(t,data.transactions.indexOf(t))).join(""):'<div class="empty-state">暂无账单</div>';
 $("savingDisplay").textContent=money(data.savings);$("debtDisplay").textContent=money(data.debt);
 $("startDay").value=String(data.startDay);$("cycleHint").textContent=`当前周期：${c.start} 至 ${c.end}`;
 document.querySelectorAll(".theme-choice").forEach(b=>b.classList.toggle("selected",b.dataset.theme===data.theme));
}
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===name));window.scrollTo(0,0)}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),1900)}
function setKind(k){kind=k;document.querySelectorAll("[data-kind]").forEach(b=>b.classList.toggle("selected",b.dataset.kind===k));$("entryCategory").innerHTML=(k==="支出"?expenseCats:incomeCats).map(x=>`<option>${x}</option>`).join("");}
function openModal(k="支出"){setKind(k);$("entryDate").value=dateStr(new Date());$("entryAmount").value="";$("entryNote").value="";$("entryModal").hidden=false;setTimeout(()=>$("entryAmount").focus(),100)}
document.querySelectorAll("[data-open-add]").forEach(b=>b.addEventListener("click",()=>openModal(b.dataset.openAdd)));
$("tabAdd").addEventListener("click",()=>openModal());
$("addFromBills").addEventListener("click",()=>openModal());
$("settingsShortcut").addEventListener("click",()=>showPage("settings"));
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$("entryModal").hidden=true));
$("entryModal").addEventListener("click",e=>{if(e.target===$("entryModal"))$("entryModal").hidden=true});
document.querySelectorAll("[data-kind]").forEach(b=>b.addEventListener("click",()=>setKind(b.dataset.kind)));
$("entryForm").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("entryAmount").value);if(!amount||amount<=0)return;data.transactions.push({kind,amount,category:$("entryCategory").value,note:$("entryNote").value.trim(),date:$("entryDate").value,created:Date.now()});save();$("entryModal").hidden=true;toast("已保存这笔记录")});
document.addEventListener("click",e=>{const b=e.target.closest("[data-delete]");if(b){const i=Number(b.dataset.delete);if(confirm("确定删除这笔记录吗？")){data.transactions.splice(i,1);save();toast("记录已删除")}}});
$("startDay").innerHTML=Array.from({length:28},(_,i)=>`<option value="${i+1}">每月${i+1}日</option>`).join("");
$("startDay").addEventListener("change",e=>{data.startDay=Number(e.target.value);save();toast("记账周期已更新")});
$("billPeriodFilter").addEventListener("change",render);$("billTypeFilter").addEventListener("change",render);
$("themeOptions").addEventListener("click",e=>{const b=e.target.closest("[data-theme]");if(b){data.theme=b.dataset.theme;save();toast("主页主题已切换") }});
$("editSavings").addEventListener("click",()=>{const v=prompt("输入当前累计存款金额",data.savings);if(v!==null&&v.trim()!==""&&Number(v)>=0){data.savings=Number(v);save()}});
$("editDebt").addEventListener("click",()=>{const v=prompt("输入当前剩余负债金额",data.debt);if(v!==null&&v.trim()!==""&&Number(v)>=0){data.debt=Number(v);save()}});
$("exportData").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="moneo-backup.json";a.click();URL.revokeObjectURL(a.href);toast("备份文件已导出")});
$("importData").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const obj=JSON.parse(await f.text());if(!Array.isArray(obj.transactions))throw Error();data={...defaultData,...obj};save();toast("备份导入成功")}catch{alert("文件格式不正确，无法导入")}e.target.value=""});
$("clearData").addEventListener("click",()=>{if(confirm("确定清空所有账单、存款和负债数据吗？建议先导出备份。")){data={...defaultData};save();toast("数据已清空")}});
$("todayLabel").textContent=dateStr(new Date());
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();
