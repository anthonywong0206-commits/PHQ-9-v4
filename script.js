const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const questions = [
  {t:"做事時提不起勁或沒有樂趣", e:["對平時喜歡的事失去興趣","不想出門或不想見人","以前喜歡的東西變得無感","感覺生活很空白"]},
  {t:"感到情緒低落、沮喪或絕望", e:["容易想哭","覺得前路很灰暗","整天覺得沉重","很難被開心的事帶動"]},
  {t:"入睡困難、睡不安穩，或睡太多", e:["躺很久仍睡不著","半夜醒來很多次","早醒後難再入睡","睡很多仍然覺得累"]},
  {t:"覺得疲倦或沒有活力", e:["起床已經很累","做少量事情也覺得耗盡","需要經常躺下","覺得身體很沉"]},
  {t:"胃口差，或吃得比平時多", e:["沒有胃口","忘記吃飯","用食物安慰自己","體重或食量明顯改變"]},
  {t:"覺得自己很差、失敗，或令自己／家人失望", e:["常常責怪自己","覺得自己沒有價值","覺得拖累別人","對自己非常苛刻"]},
  {t:"難以集中精神，例如看書、看電視或工作", e:["看完一頁也記不起內容","工作效率明顯下降","容易分心","做決定變得困難"]},
  {t:"動作或說話變慢；或相反地坐立不安", e:["別人覺得你反應變慢","走路或說話變慢","停不下來、很焦躁","難以安坐"]},
  {t:"有傷害自己，或覺得自己死了會比較好的念頭", e:["覺得消失會比較好","想過傷害自己","覺得別人沒有你會更好","曾想像死亡或自傷方式"]}
];

const options = [
  ["0","完全沒有"],
  ["1","幾日"],
  ["2","一半以上日子"],
  ["3","幾乎每日"]
];

const supportServices = [
  {name:"賽馬會樂齡同行計劃", type:"重點社區支援", desc:"以長者情緒健康、及早識別、社區陪伴及轉介支援為核心。適合長者、照顧者或關心長者情緒健康的人士了解服務。", fit:"長者情緒困擾、照顧者支援、社區轉介、情緒健康推廣", url:"https://www.jcjoyage.hk/", priority:true},
  {name:"聖匠堂長者地區中心求助", type:"本區中心支援", desc:"如自評分數較高，建議盡快向中心社工求助；即使分數較低，也歡迎向中心分享結果，了解情緒健康資訊並換取小禮物。", fit:"高分尋求社工跟進；低分分享結果、了解支援及換取禮物", tel:"39604306", whatsapp:"62055126", priority:true},
  {name:"心伴 Companion AI 情緒陪伴", type:"AI 陪伴網站", desc:"可作初步情緒陪伴、深夜傾訴及自我整理。AI 不能取代社工、醫生或緊急服務；如有危險請即時求助。", fit:"想先整理心情、需要有人聆聽、非緊急陪伴", url:"https://heart-eta-ashen.vercel.app/", priority:true},
  {name:"18111 精神健康支援熱線", type:"緊急／即時支援", desc:"24 小時精神健康支援及轉介服務，適合需要即時情緒支援或服務導航的人士。", fit:"情緒困擾、需要轉介、不知從何求助", tel:"18111", crisis:true},
  {name:"醫院管理局精神健康專線", type:"醫療資訊", desc:"24 小時精神健康查詢熱線，提供精神健康服務資訊及指引。", fit:"想了解公營精神健康服務或醫療求助方向", tel:"24667350", crisis:true},
  {name:"撒瑪利亞會 The Samaritans", type:"情緒熱線", desc:"24 小時多語言情緒支援，適合感到孤單、絕望或有自殺念頭人士。", fit:"深夜情緒支援、危機聆聽", tel:"28960000", crisis:true},
  {name:"香港撒瑪利亞防止自殺會", type:"24 小時廣東話熱線", desc:"提供 24 小時情緒支援熱線及網上支援服務。", fit:"廣東話情緒支援、即時聆聽", tel:"23892222", crisis:true},
  {name:"Open 噏", type:"網上情緒支援", desc:"24/7 網上文字輔導平台，較適合青年及習慣文字求助的人。", fit:"不想打電話、想用 WhatsApp / 網上文字求助", url:"https://www.openup.hk/"},
  {name:"社區精神健康中心 / 社工服務", type:"社區轉介", desc:"可透過地區長者中心、綜合家庭服務中心、青年中心或醫務社工尋找持續支援。", fit:"需要持續跟進、社區資源、家庭或照顧壓力", tel:"23432255"}
];

const answers = Array(9).fill(null);
let selectedMood = null;
let breathTimer = null;
let breathStep = 0;
const breathWords = ["吸氣", "停一停", "呼氣"];

function route(){
  const hash = location.hash || "#home";
  $$(".page").forEach(p => p.classList.remove("active"));
  const page = $(hash) || $("#home");
  page.classList.add("active");
  if(hash === "#result") renderResult();
}
window.addEventListener("hashchange", route);

function initQuiz(){
  const form = $("#quizForm");
  form.innerHTML = questions.map((q, i) => `
    <article class="question-card" data-q="${i}">
      <div class="q-title">
        <div class="q-num">${i+1}</div>
        <div>
          <h3>${q.t}</h3>
          <details class="examples">
            <summary>常見情況例子</summary>
            <ul>${q.e.map(x=>`<li>${x}</li>`).join("")}</ul>
          </details>
        </div>
      </div>
      <div class="options" role="radiogroup" aria-label="第 ${i+1} 題">
        ${options.map(o => `<button type="button" class="option" data-score="${o[0]}"><strong>${o[0]}</strong><small>${o[1]}</small></button>`).join("")}
      </div>
    </article>
  `).join("");

  form.addEventListener("click", e => {
    const btn = e.target.closest(".option");
    if(!btn) return;
    const card = e.target.closest(".question-card");
    const i = Number(card.dataset.q);
    answers[i] = Number(btn.dataset.score);
    card.querySelectorAll(".option").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    updateProgress();
    if(i === 8 && answers[8] >= 1) $("#safetyNotice").classList.remove("hidden");
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    saveResult();
    location.hash = "#result";
  });
}

function updateProgress(){
  const done = answers.filter(v => v !== null).length;
  $("#progressText").textContent = `${done} / 9`;
  $("#progressBar").style.width = `${done / 9 * 100}%`;
  $("#submitBtn").disabled = done !== 9;
}

function category(score){
  if(score <= 4) return {label:"情緒狀況大致穩定", level:"穩定", note:"你的分數顯示目前情緒困擾較少。仍可繼續留意睡眠、壓力和社交支援。", advice:["保持規律作息","繼續做能令你有力量的事","定期檢視自己的壓力水平"]};
  if(score <= 9) return {label:"輕度情緒困擾", level:"輕度", note:"你可能正承受一些情緒壓力。及早照顧自己、找人傾訴，通常會有幫助。", advice:["建立生活節奏","找可信任的人傾訴","嘗試睡眠管理與簡單運動","如情況持續可諮詢社工或輔導員"]};
  if(score <= 14) return {label:"中度抑鬱症狀", level:"中度", note:"你的情緒困擾已值得認真處理。建議尋找專業人士作進一步評估。", advice:["聯絡社工／輔導員","考慮心理輔導或醫療評估","告訴一位可信任的人你的狀況","減少獨自硬撐"]};
  if(score <= 19) return {label:"中重度抑鬱症狀", level:"中重度", note:"你的分數顯示情緒困擾較明顯，建議盡快尋求專業協助。", advice:["盡快預約醫生或心理健康服務","尋求社工個案跟進","如有自傷念頭，立即使用緊急支援","讓家人或朋友知道你需要陪伴"]};
  return {label:"嚴重抑鬱風險", level:"嚴重", note:"你的分數顯示高度風險，請盡快尋求專業及即時支援。你不需要一個人面對。", advice:["立即聯絡熱線或醫療服務","如有即時危險請致電 999 或到急症室","請找可信任的人陪伴你","避免獨處及移開可能傷害自己的物品"]};
}

function recommended(score, q9){
  if(q9 >= 1 || score >= 15) return supportServices.filter(s => s.crisis || ["聖匠堂長者地區中心求助","賽馬會樂齡同行計劃","心伴 Companion AI 情緒陪伴"].includes(s.name));
  if(score >= 10) return supportServices.filter(s => ["聖匠堂長者地區中心求助","賽馬會樂齡同行計劃","18111 精神健康支援熱線","醫院管理局精神健康專線","心伴 Companion AI 情緒陪伴","社區精神健康中心 / 社工服務"].includes(s.name));
  if(score >= 5) return supportServices.filter(s => ["聖匠堂長者地區中心求助","賽馬會樂齡同行計劃","心伴 Companion AI 情緒陪伴","Open 噏","18111 精神健康支援熱線"].includes(s.name));
  return supportServices.filter(s => ["聖匠堂長者地區中心求助","賽馬會樂齡同行計劃","心伴 Companion AI 情緒陪伴"].includes(s.name));
}

function formatPhone(num){ return num.replace(/(\d{4})(?=\d)/g,"$1 "); }
function serviceCard(s){
  const actions = [];
  if(s.tel) actions.push(`<a class="secondary-btn" href="tel:${s.tel}">致電 ${formatPhone(s.tel)}</a>`);
  if(s.whatsapp) actions.push(`<a class="secondary-btn" href="https://wa.me/852${s.whatsapp}" target="_blank" rel="noopener">WhatsApp ${formatPhone(s.whatsapp)}</a>`);
  if(s.url) actions.push(`<a class="secondary-btn" href="${s.url}" target="_blank" rel="noopener">開啟網站</a>`);
  return `<article class="support-card ${s.priority ? 'featured-support' : ''}">
    <span class="tag">${s.type}</span>
    <h3>${s.name}</h3>
    <p>${s.desc}</p>
    <div class="meta">適合：${s.fit}</div>
    <div class="card-actions">${actions.join("")}</div>
  </article>`;
}

function saveResult(){
  const score = answers.reduce((a,b)=>a+b,0);
  localStorage.setItem("phq9:lastResult", JSON.stringify({score, answers, date:new Date().toISOString()}));
}

function renderResult(){
  const saved = JSON.parse(localStorage.getItem("phq9:lastResult") || "null");
  const usable = saved || (answers.every(v=>v!==null) ? {score:answers.reduce((a,b)=>a+b,0), answers, date:new Date().toISOString()} : null);
  if(!usable){ $("#resultPanel").innerHTML = `<h2>尚未完成評估</h2><p>請先完成 PHQ-9 自評。</p><a class="primary-btn" href="#quiz">開始評估</a>`; return; }
  const c = category(usable.score);
  const q9 = usable.answers[8] || 0;
  const deg = Math.round(usable.score / 27 * 360);
  $("#resultPanel").innerHTML = `
    <p class="eyebrow">Result</p>
    <h2>${c.label}</h2>
    <p class="lead">${c.note}</p>
    <div class="score-circle" style="--deg:${deg}deg"><div><strong>${usable.score}</strong><br><span>/ 27</span></div></div>
    ${q9 >= 1 ? `<div class="safety-notice"><h3>第 9 題顯示需要即時留意</h3><p>你曾出現傷害自己的念頭。請不要獨自面對，建議立即聯絡支援熱線、可信任的人，或在有即時危險時致電 999。</p><a class="danger-btn" href="#emergency">查看緊急支援</a></div>` : ""}
    <div class="result-grid">
      <article class="mini-card"><h3>建議方向</h3><ul class="care-list">${c.advice.map(a=>`<li>${a}</li>`).join("")}</ul></article>
      <article class="mini-card share-card"><h3>一鍵分享給中心工作員</h3><p>${usable.score >= 10 || q9 >= 1 ? "你的分數較高，建議把結果分享給聖匠堂長者地區中心社工，讓工作員可進一步關心及跟進。" : "你的分數暫時較低，也可以把結果分享給聖匠堂長者地區中心，了解情緒健康資訊並換取小禮物。"}</p>
        <label class="consent-box"><input id="staffConsent" type="checkbox"> 我同意將 PHQ-9 總分及各題分數製成圖片，透過 WhatsApp 傳送至聖匠堂長者地區中心（6205 5126），並同意工作員可按我主動提供的聯絡方式進一步聯絡我。</label>
        <div class="share-fields"><input id="shareName" type="text" placeholder="稱呼／姓名（可選填）"><input id="sharePhone" type="tel" placeholder="聯絡電話（可選填）"></div>
        <div class="card-actions">
          <button class="primary-btn" onclick="generateResultImage()">一鍵生成結果圖片</button>
          <button class="secondary-btn" onclick="shareImageToWhatsApp()">分享圖片至 WhatsApp</button>
          <button class="secondary-btn" onclick="openWorkerWhatsAppText()">WhatsApp 文字傳送至中心</button>
        </div>
        <div id="sharePreview" class="share-preview hidden"></div>
        <small class="privacy-note">提示：瀏覽器安全限制下，網頁不能自動把圖片直接傳送到指定 WhatsApp 號碼。手機瀏覽器支援時可直接叫出分享面板並選擇 WhatsApp；若不支援，系統會下載圖片，再開啟傳送至 6205 5126 的 WhatsApp 文字訊息，你可手動附上圖片。</small>
      </article>
    </div>
    <h3 style="margin-top:24px">可能適合你的支援</h3>
    <div class="support-grid">${recommended(usable.score, q9).map(serviceCard).join("")}</div>
  `;
}


function resultPayload(){
  const saved = JSON.parse(localStorage.getItem("phq9:lastResult") || "null");
  if(!saved) return null;
  const score = saved.score;
  const c = category(score);
  return {...saved, category:c};
}

function scoreText(v){
  return options[Number(v)] ? `${v}｜${options[Number(v)][1]}` : `${v}`;
}

function roundRect(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.arcTo(x+w, y, x+w, y+h, r);
  ctx.arcTo(x+w, y+h, x, y+h, r);
  ctx.arcTo(x, y+h, x, y, r);
  ctx.arcTo(x, y, x+w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight){
  const chars = String(text).split("");
  let line = "";
  for(const ch of chars){
    const test = line + ch;
    if(ctx.measureText(test).width > maxWidth && line){
      ctx.fillText(line, x, y);
      line = ch;
      y += lineHeight;
    }else line = test;
  }
  if(line) ctx.fillText(line, x, y);
  return y + lineHeight;
}

async function createResultImageBlob(){
  const data = resultPayload();
  if(!data) throw new Error("未有結果");
  const name = document.querySelector("#shareName")?.value.trim() || "未填寫";
  const phone = document.querySelector("#sharePhone")?.value.trim() || "未填寫";
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1600;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0,0,1080,1600);
  grad.addColorStop(0,"#fff8ed"); grad.addColorStop(.45,"#edf7ff"); grad.addColorStop(1,"#f4efff");
  ctx.fillStyle = grad; ctx.fillRect(0,0,1080,1600);

  ctx.fillStyle = "rgba(143,185,255,.35)"; ctx.beginPath(); ctx.arc(130,180,150,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "rgba(167,219,196,.42)"; ctx.beginPath(); ctx.arc(940,230,190,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "rgba(197,168,255,.36)"; ctx.beginPath(); ctx.arc(850,1360,220,0,Math.PI*2); ctx.fill();

  roundRect(ctx,70,70,940,1460,44);
  ctx.fillStyle = "rgba(255,255,255,.78)"; ctx.fill();
  ctx.strokeStyle = "rgba(80,110,130,.22)"; ctx.lineWidth = 3; ctx.stroke();

  ctx.fillStyle = "#25303b";
  ctx.font = "900 54px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
  ctx.fillText("心情溫度計 PHQ-9",110,160);
  ctx.font = "500 28px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
  ctx.fillStyle = "#647282";
  ctx.fillText("情緒健康自評結果｜分享予聖匠堂長者地區中心",110,205);

  ctx.save();
  ctx.translate(110,260);
  ctx.fillStyle = "#8fb9ff"; ctx.beginPath(); ctx.arc(145,145,145,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.beginPath(); ctx.arc(145,145,112,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#25303b"; ctx.font = "900 88px system-ui"; ctx.textAlign = "center"; ctx.fillText(String(data.score),145,142);
  ctx.font = "700 30px system-ui"; ctx.fillStyle = "#647282"; ctx.fillText("/ 27",145,188);
  ctx.restore();

  ctx.textAlign = "left";
  ctx.fillStyle = "#25303b"; ctx.font = "900 42px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
  ctx.fillText(data.category.label,450,330);
  ctx.fillStyle = "#647282"; ctx.font = "500 28px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
  wrapText(ctx, data.category.note, 450, 380, 500, 40);

  const qStartY = 540;
  ctx.fillStyle = "#25303b"; ctx.font = "900 34px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
  ctx.fillText("各題分數",110,qStartY);
  ctx.font = "500 25px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
  let y = qStartY + 50;
  questions.forEach((q,i)=>{
    roundRect(ctx,110,y-30,860,72,20);
    ctx.fillStyle = i===8 && data.answers[i] >= 1 ? "rgba(255,218,225,.85)" : "rgba(255,255,255,.72)";
    ctx.fill();
    ctx.fillStyle = "#25303b"; ctx.font = "800 24px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
    ctx.fillText(`${i+1}. ${q.t}`,135,y);
    ctx.fillStyle = "#506b7f"; ctx.font = "800 24px system-ui";
    ctx.fillText(scoreText(data.answers[i]),780,y);
    y += 82;
  });

  roundRect(ctx,110,1320,860,128,24);
  ctx.fillStyle = "rgba(167,219,196,.32)"; ctx.fill();
  ctx.fillStyle = "#25303b"; ctx.font = "800 27px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
  ctx.fillText("分享同意及聯絡資料",135,1362);
  ctx.fillStyle = "#647282"; ctx.font = "500 24px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
  wrapText(ctx, `我同意中心工作員可按我主動提供的聯絡方式進一步聯絡我。稱呼：${name}｜電話：${phone}`, 135, 1400, 800, 34);

  ctx.fillStyle = "#7b8794"; ctx.font = "500 22px system-ui, -apple-system, 'Noto Sans TC', sans-serif";
  ctx.fillText("此結果只供自我覺察及服務轉介參考，不能取代專業診斷。",110,1505);
  return await new Promise(resolve => canvas.toBlob(resolve, "image/png", .96));
}

function requireShareConsent(){
  const consent = document.querySelector("#staffConsent");
  if(!consent || !consent.checked){
    alert("請先勾選同意分享結果及同意工作員進一步聯絡。");
    return false;
  }
  if(!resultPayload()){
    alert("請先完成 PHQ-9 自評。");
    return false;
  }
  return true;
}

function buildWorkerMessage(){
  const data = resultPayload();
  if(!data) return "";
  const name = document.querySelector("#shareName")?.value.trim();
  const phone = document.querySelector("#sharePhone")?.value.trim();
  const q9Notice = data.answers[8] >= 1 ? "\n⚠️ 第9題分數高於0，請工作員優先留意。" : "";
  return `你好，我想將 PHQ-9 情緒健康自評結果分享給聖匠堂長者地區中心工作員。\n\n總分：${data.score}/27\n結果：${data.category.label}${q9Notice}\n\n我同意工作員可就此結果進一步聯絡我。${name ? `\n稱呼：${name}` : ""}${phone ? `\n聯絡電話：${phone}` : ""}\n\n我會一併傳送 PHQ-9 結果圖片，內含總分及各題分數摘要。`;
}

function downloadBlob(blob, filename){
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 1500);
}

async function generateResultImage(){
  if(!requireShareConsent()) return null;
  const blob = await createResultImageBlob();
  const fileName = `PHQ9-result-${new Date().toISOString().slice(0,10)}.png`;
  downloadBlob(blob, fileName);
  const preview = document.querySelector("#sharePreview");
  if(preview){
    preview.classList.remove("hidden");
    preview.innerHTML = `<strong>已生成結果圖片</strong><p>圖片已下載到你的裝置。如要傳給中心，可按「分享圖片至 WhatsApp」或在 WhatsApp 對話中手動附上圖片。</p><img alt="PHQ-9 結果圖片預覽" src="${URL.createObjectURL(blob)}">`;
  }
  return {blob, fileName};
}

async function shareImageToWhatsApp(){
  if(!requireShareConsent()) return;
  const blob = await createResultImageBlob();
  const file = new File([blob], `PHQ9-result-${new Date().toISOString().slice(0,10)}.png`, {type:"image/png"});
  const message = buildWorkerMessage();

  if(navigator.canShare && navigator.canShare({files:[file]})){
    try{
      await navigator.share({title:"PHQ-9 自評結果", text:message, files:[file]});
      return;
    }catch(err){
      if(err && err.name === "AbortError") return;
    }
  }

  downloadBlob(blob, file.name);
  alert("此瀏覽器未能直接分享圖片到 WhatsApp。結果圖片已下載；下一步會開啟 WhatsApp 文字訊息至 6205 5126，請在對話中手動附上剛下載的圖片。手機 Chrome / Safari 通常支援直接分享圖片。");
  openWorkerWhatsAppText(false);
}

function openWorkerWhatsAppText(checkConsent=true){
  if(checkConsent && !requireShareConsent()) return;
  const message = buildWorkerMessage();
  window.open(`https://wa.me/85262055126?text=${encodeURIComponent(message)}`, "_blank", "noopener");
}

async function shareToWorker(){
  await shareImageToWhatsApp();
}
function shareResult(){
  shareImageToWhatsApp();
}

function renderSupport(){
  $("#supportCards").innerHTML = supportServices.map(serviceCard).join("");
  $("#emergencyList").innerHTML = supportServices.filter(s => s.crisis || s.name === "心伴 Companion AI 情緒陪伴").map(serviceCard).join("");
}

function initMood(){
  const moods = ["😊","🙂","😐","😟","😢","😴","😤","🌧️","🌤️"];
  $("#moodButtons").innerHTML = moods.map(m=>`<button class="mood" type="button">${m}</button>`).join("");
  $("#moodButtons").addEventListener("click", e=>{
    if(!e.target.classList.contains("mood")) return;
    $$(".mood").forEach(b=>b.classList.remove("selected"));
    e.target.classList.add("selected"); selectedMood = e.target.textContent;
  });
  $("#saveMoodBtn").addEventListener("click", ()=>{
    if(!selectedMood){ alert("請先選擇一個 emoji"); return; }
    const list = JSON.parse(localStorage.getItem("phq9:moods") || "[]");
    list.unshift({mood:selectedMood, note:$("#moodNote").value.trim(), date:new Date().toLocaleDateString("zh-HK")});
    localStorage.setItem("phq9:moods", JSON.stringify(list.slice(0,14)));
    $("#moodNote").value = ""; renderMoodHistory();
  });
  renderMoodHistory();
}
function renderMoodHistory(){
  const list = JSON.parse(localStorage.getItem("phq9:moods") || "[]");
  $("#moodHistory").innerHTML = list.length ? list.map(x=>`<div>${x.date}　${x.mood}　${x.note || ""}</div>`).join("") : "暫時未有紀錄。";
}

function initBreath(){
  $("#breathBtn").addEventListener("click", ()=>{
    if(breathTimer){ clearInterval(breathTimer); breathTimer=null; return; }
    $("#breathText").textContent = breathWords[0];
    breathTimer = setInterval(()=>{
      breathStep = (breathStep+1)%3;
      $("#breathText").textContent = breathWords[breathStep];
    },4000);
  });
}

$("#themeToggle").addEventListener("click", ()=>{
  document.body.classList.toggle("dark");
  localStorage.setItem("phq9:theme", document.body.classList.contains("dark") ? "dark" : "light");
});
$("#resetBtn").addEventListener("click", ()=>{
  answers.fill(null); $$(".option").forEach(b=>b.classList.remove("selected")); $("#safetyNotice").classList.add("hidden"); updateProgress();
  localStorage.removeItem("phq9:lastResult");
});
$("#year").textContent = new Date().getFullYear();
if(localStorage.getItem("phq9:theme")==="dark") document.body.classList.add("dark");

initQuiz(); renderSupport(); initMood(); initBreath(); route(); updateProgress();

if("serviceWorker" in navigator){ navigator.serviceWorker.register("sw.js").catch(()=>{}); }
window.shareResult = shareResult;
window.shareToWorker = shareToWorker;
window.generateResultImage = generateResultImage;
window.shareImageToWhatsApp = shareImageToWhatsApp;
window.openWorkerWhatsAppText = openWorkerWhatsAppText;
