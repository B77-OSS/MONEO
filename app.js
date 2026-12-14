const KEY="moneo_data_v1";
const today=()=>dateStr(new Date());
const defaultData={transactions:[],startDay:15,savings:0,debt:0,theme:"mist",cycleStart:"",cycleEnd:"",budget:0};
let data=loadData(),kind="支出",selectedCategory="餐饮";
const $=id=>document.getElementById(id);
const expenseCats=["餐饮","日用","交通","住房","购物","通讯","医疗","娱乐","其他"];
const incomeCats=["工资","兼职","奖金","退款","其他"];
function dateObj(s){const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)}
function dateStr(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function shiftMonth(d,n){return new Date(d.getFullYear(),d.getMonth()+n,d.getDate())}
function loadData(){
 try{
  const saved=JSON.parse(localStorage.getItem(KEY)||"{}"),d={...defaultData,...saved};
  if(!d.cycleStart||!d.cycleEnd){
   const now=new Date(),day=Math.min(Number(d.startDay)||15,28);
   let start=new Date(now.getFullYear(),now.getMonth(),day);
   if(now.getDate()<day)start=new Date(now.getFullYear(),now.getMonth()-1,day);
   d.cycleStart=dateStr(start);d.cycleEnd=dateStr(new Date(start.getFullYear(),start.getMonth()+1,day-1));
  }
  return d;
 }catch{return {...defaultData,cycleStart:today(),cycleEnd:today()}}
}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function money(n){return "¥"+Number(n||0).toLocaleString("zh-CN",{minimumFractionDigits:2,maximumFractionDigits:2})}
function currentCycle(){return {start:data.cycleStart,end:data.cycleEnd}}
function inCurrent(t){const c=currentCycle();return t.date>=c.start&&t.date<=c.end}
function totals(items){return items.reduce((a,t)=>{if(t.kind==="收入")a.income+=t.amount;else a.expense+=t.amount;return a},{income:0,expense:0})}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function txHTML(t,index){return `<div class="transaction"><div class="tx-icon">${t.kind==="收入"?"↙":"↗"}</div><div class="tx-main"><div class="tx-title">${escapeHTML(t.note||t.category)}</div><div class="tx-meta">${escapeHTML(t.category)}</div></div><div class="tx-amount ${t.kind==="收入"?"in":"out"}">${t.kind==="收入"?"+":"−"}${money(t.amount)}</div><button class="delete-tx" data-delete="${index}">删除</button></div>`}
function groupedHTML(items){
 if(!items.length)return '<div class="empty-state">暂无账单</div>';
 const groups={};items.forEach(t=>(groups[t.date]??=[]).push(t));
 return Object.keys(groups).sort((a,b)=>b.localeCompare(a)).map(day=>{
  const ts=groups[day].sort((a,b)=>b.created-a.created),sum=totals(ts);
  return `<section class="day-group"><div class="day-heading"><strong>${day}</strong><span>支出 ${money(sum.expense)}${sum.income?` · 收入 ${money(sum.income)}`:""}</span></div>${ts.map(t=>txHTML(t,data.transactions.indexOf(t))).join("")}</section>`;
 }).join("");
}
function render(){
 document.body.dataset.theme=data.theme||"mist";
 const c=currentCycle(),items=data.transactions.filter(inCurrent),sum=totals(items),bal=sum.income-sum.expense;
 $("periodLabel").textContent=`${c.start.slice(5)} — ${c.end.slice(5)}`;
 $("balanceValue").textContent=money(bal);$("incomeValue").textContent="+"+money(sum.income);$("expenseValue").textContent="−"+money(sum.expense);
 $("homeIncome").textContent=money(sum.income);$("homeExpense").textContent=money(sum.expense);$("homeCount").textContent=items.length;
 const days=Math.max(1,Math.floor((dateObj(today())-dateObj(c.start))/86400000)+1);$("dailyAverage").textContent=money(sum.expense/days);
 $("recentList").innerHTML=groupedHTML(items.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created).slice(0,5));
 const pf=$("billPeriodFilter").value,tf=$("billTypeFilter").value;
 let all=data.transactions.filter(t=>(pf==="all"||inCurrent(t))&&(tf==="all"||t.kind===tf)).sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created);
 if(tf!=="all") $("allList").innerHTML=groupedHTML(all);
 else $("allList").innerHTML=groupedHTML(all);
 $("savingDisplay").textContent=money(data.savings);$("debtDisplay").textContent=money(data.debt);
 $("cycleStart").value=data.cycleStart;$("cycleEnd").value=data.cycleEnd;$("cycleHint").textContent=`当前周期：${c.start} 至 ${c.end}`;
 $("budgetAmount").value=data.budget||"";
 const spent=sum.expense,budget=Number(data.budget)||0,pct=budget?spent/budget*100:0;
 $("budgetSpent").textContent=money(spent);$("budgetTotal").textContent=budget?`预算 ${money(budget)}`:"预算未设置";
 $("budgetPercent").textContent=budget?`${Math.round(pct)}%`:"未设置";
 $("budgetProgress").style.width=`${Math.min(100,pct)}%`;
 $("budgetRemaining").textContent=budget?(spent<=budget?`还可支出 ${money(budget-spent)}`:`已超出 ${money(spent-budget)}`):"设置预算，开始管理支出";
 $("budgetStatus").textContent=budget?(pct>=100?"已超预算":pct>=80?"接近预算上限":"预算正常"):"";
 $("budgetStatus").style.color=pct>=100?"var(--red)":pct>=80?"#b58a4a":"var(--green)";
 document.querySelectorAll(".theme-choice").forEach(b=>b.classList.toggle("selected",b.dataset.theme===data.theme));
}
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===name));window.scrollTo(0,0)}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),1900)}
function setKind(k){
 kind=k;document.querySelectorAll("[data-kind]").forEach(b=>b.classList.toggle("selected",b.dataset.kind===k));
 const cats=k==="支出"?expenseCats:incomeCats;
 selectedCategory=cats.includes(selectedCategory)?selectedCategory:cats[0];
 $("entryCategories").innerHTML=cats.map(x=>`<button type="button" class="category-chip ${x===selectedCategory?"selected":""}" data-category="${escapeHTML(x)}">${escapeHTML(x)}</button>`).join("");
}
$("entryCategories").addEventListener("click",e=>{
 const b=e.target.closest("[data-category]");if(!b)return;
 selectedCategory=b.dataset.category;
 $("entryCategories").querySelectorAll(".category-chip").forEach(x=>x.classList.toggle("selected",x===b));
});
function openModal(k="支出"){setKind(k);$("entryDate").value=today();$("entryAmount").value="";$("entryNote").value="";$("entryModal").hidden=false;setTimeout(()=>$("entryAmount").focus(),100)}
document.querySelectorAll("[data-open-add]").forEach(b=>b.addEventListener("click",()=>openModal(b.dataset.openAdd)));
$("tabAdd").addEventListener("click",()=>openModal());$("addFromBills").addEventListener("click",()=>openModal());
$("settingsShortcut").addEventListener("click",()=>showPage("settings"));
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$("entryModal").hidden=true));
$("entryModal").addEventListener("click",e=>{if(e.target===$("entryModal"))$("entryModal").hidden=true});
document.querySelectorAll("[data-kind]").forEach(b=>b.addEventListener("click",()=>setKind(b.dataset.kind)));
$("entryForm").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("entryAmount").value);if(!amount||amount<=0)return;data.transactions.push({kind,amount,category:selectedCategory,note:$("entryNote").value.trim(),date:$("entryDate").value,created:Date.now()});save();$("entryModal").hidden=true;toast("已保存这笔记录")});
document.addEventListener("click",e=>{const b=e.target.closest("[data-delete]");if(b){const i=Number(b.dataset.delete);if(confirm("确定删除这笔记录吗？")){data.transactions.splice(i,1);save();toast("记录已删除")}}});
$("saveCycle").addEventListener("click",()=>{const s=$("cycleStart").value,e=$("cycleEnd").value;if(!s||!e||s>e){alert("请检查日期：开始日期不能晚于结束日期。");return}data.cycleStart=s;data.cycleEnd=e;save();toast("记账周期已更新")});
$("saveBudget").addEventListener("click",()=>{const v=Number($("budgetAmount").value);if(!Number.isFinite(v)||v<0){alert("请输入有效的预算金额。");return}data.budget=v;save();toast("本期预算已保存")});
$("billPeriodFilter").addEventListener("change",render);$("billTypeFilter").addEventListener("change",render);
$("themeOptions").addEventListener("click",e=>{const b=e.target.closest("[data-theme]");if(b){data.theme=b.dataset.theme;save();toast("主页主题已切换")}});
$("editSavings").addEventListener("click",()=>{const v=prompt("输入当前累计存款金额",data.savings);if(v!==null&&v.trim()!==""&&Number(v)>=0){data.savings=Number(v);save()}});
$("editDebt").addEventListener("click",()=>{const v=prompt("输入当前剩余负债金额",data.debt);if(v!==null&&v.trim()!==""&&Number(v)>=0){data.debt=Number(v);save()}});
$("exportData").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="moneo-backup.json";a.click();URL.revokeObjectURL(a.href);toast("备份文件已导出")});
$("importData").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const obj=JSON.parse(await f.text());if(!Array.isArray(obj.transactions))throw Error();data={...defaultData,...obj};if(!data.cycleStart||!data.cycleEnd){data.cycleStart=today();data.cycleEnd=today()}save();toast("备份导入成功")}catch{alert("文件格式不正确，无法导入")}e.target.value=""});
$("clearData").addEventListener("click",()=>{if(confirm("确定清空所有账单、存款和负债数据吗？建议先导出备份。")){data={...defaultData,cycleStart:today(),cycleEnd:today()};save();toast("数据已清空")}});
$("todayLabel").textContent=today();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();