const STORAGE_KEY = "prug-helper-items-v1";
const $ = (id) => document.getElementById(id);
let items = loadItems();
function loadItems() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; } }
function saveItems() { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); render(); }
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (ch) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch])); }
function makeId() { return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }
$("search-form").addEventListener("submit", (event) => {
  event.preventDefault(); const query = $("search-query").value.trim(); if (!query) return;
  const url = "https://www.google.com/search?q=" + encodeURIComponent("site:prog.co.il " + query);
  window.open(url, "_blank", "noopener,noreferrer");
});
$("discussion-form").addEventListener("submit", (event) => {
  event.preventDefault(); const url = $("discussion-url").value.trim();
  try { const parsed = new URL(url); if (!/(^|\\.)prog\\.co\\.il$/i.test(parsed.hostname)) { alert("נא להזין קישור מתוך prog.co.il"); return; } }
  catch { alert("הקישור אינו תקין"); return; }
  items.unshift({id:makeId(),title:$("discussion-title").value.trim(),url,content:$("discussion-content").value.trim(),reply:"",approved:false,createdAt:new Date().toISOString()});
  $("discussion-form").reset(); saveItems();
});
function buildPrompt(item) {
  return ["נסח תגובה טבעית, עניינית ומועילה לדיון בפורום פרוג.","הסתמך רק על המידע שמופיע בדיון. אל תמציא ניסיון אישי, עובדות, מקורות או הבטחות.","אם חסר מידע מהותי, ציין זאת או שאל שאלה קצרה במקום לנחש.","שמור על טון מכבד, ברור ולא מתנשא. התגובה צריכה להישמע אנושית ולא פרסומית.","החזר רק את נוסח התגובה, בלי הקדמות ובלי הסברים.","","כותרת הדיון: "+item.title,"קישור: "+item.url,"תוכן הדיון והתגובות:",item.content].join("\n");
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch { const area=document.createElement("textarea"); area.value=text; document.body.appendChild(area); area.select(); const ok=document.execCommand("copy"); area.remove(); return ok; }
}
function render() {
  const list=$("discussion-list"); $("empty-state").hidden=items.length>0;
  list.innerHTML=items.map((item)=>`
    <article class="discussion-card" data-id="${escapeHtml(item.id)}">
      <div class="card-top"><div><p class="card-title">${escapeHtml(item.title)}</p><a class="card-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">פתיחת הדיון בפרוג ↗</a></div>
      <span class="status ${item.approved?"ready":""}">${item.approved?"אושר על ידך":"ממתין לבדיקה"}</span></div>
      <p class="card-content">${escapeHtml(item.content.slice(0,220))}${item.content.length>220?"…":""}</p>
      <div class="reply-area"><label>טיוטת תגובה<textarea class="reply-input" rows="5" placeholder="אחרי שתקבל הצעה מ-ChatGPT, הדבק אותה כאן, ערוך ובדוק אותה">${escapeHtml(item.reply)}</textarea></label></div>
      <div class="card-actions"><button class="secondary prompt-btn" type="button">העתק הנחיה ל-ChatGPT</button><button class="secondary save-btn" type="button">שמור טיוטה</button><button class="primary approve-btn" type="button">${item.approved?"בטל אישור":"אשר טיוטה"}</button><button class="secondary copy-btn" type="button">העתק תגובה</button><button class="danger delete-btn" type="button">מחק</button></div>
    </article>`).join("");
  list.querySelectorAll(".discussion-card").forEach((card)=>{
    const id=card.dataset.id; const item=items.find((x)=>x.id===id); const replyInput=card.querySelector(".reply-input");
    card.querySelector(".prompt-btn").addEventListener("click",async()=>{const ok=await copyText(buildPrompt(item));if(ok){alert("ההנחיה הועתקה. עכשיו פתח את ChatGPT, הדבק אותה ובקש ליצור טיוטה. לאחר מכן החזר את התגובה לכרטיס הזה.");window.open("https://chatgpt.com/","_blank","noopener,noreferrer");}else alert("לא ניתן להעתיק אוטומטית. בדוק את הגדרות הדפדפן.");});
    card.querySelector(".save-btn").addEventListener("click",()=>{item.reply=replyInput.value.trim();item.approved=false;saveItems();alert("הטיוטה נשמרה במכשיר הזה.");});
    card.querySelector(".approve-btn").addEventListener("click",()=>{item.reply=replyInput.value.trim();if(!item.reply){alert("צריך לכתוב או להדביק טיוטה לפני האישור.");return;}item.approved=!item.approved;saveItems();});
    card.querySelector(".copy-btn").addEventListener("click",async()=>{const text=replyInput.value.trim();if(!text){alert("אין עדיין תגובה להעתקה.");return;}const ok=await copyText(text);alert(ok?"התגובה הועתקה. אפשר לפתוח את הדיון ולהדביק אותה בעצמך.":"ההעתקה נכשלה.");});
    card.querySelector(".delete-btn").addEventListener("click",()=>{if(confirm("למחוק את הדיון והטיוטה מהמכשיר?")){items=items.filter((x)=>x.id!==id);saveItems();}});
  });
}
render();