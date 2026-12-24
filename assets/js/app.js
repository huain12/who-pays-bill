const $=id=>document.getElementById(id);
const COLORS=["#7c3aed","#ec4899","#f59e0b","#10b981","#3b82f6","#ef4444","#06b6d4","#a855f7","#f97316","#84cc16"];
let names=JSON.parse(localStorage.getItem("wpb_names")||'["Alex","Sam","Jordan","Taylor"]');
let history=JSON.parse(localStorage.getItem("wpb_history")||"[]");
let winner=null,rotation=0,spinning=false,soundOn=localStorage.getItem("wpb_sound")!=="0";
if(localStorage.getItem("wpb_theme")==="dark")document.body.classList.add("dark");
const tb=$("themeBtn");if(tb)tb.onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("wpb_theme",document.body.classList.contains("dark")?"dark":"light")};
function cryptoInt(n){const a=new Uint32Array(1);const limit=Math.floor(4294967296/n)*n;let x;do{crypto.getRandomValues(a);x=a[0]}while(x>=limit);return x%n}
function items(){return window.WHEEL_ITEMS||names}
function draw(){const c=$("wheel");if(!c)return;const ctx=c.getContext("2d"),list=items(),cx=260,cy=260,r=252;ctx.clearRect(0,0,520,520);
 if(!list.length){ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fillStyle="#c4b5fd";ctx.fill();ctx.fillStyle="#fff";ctx.font="bold 28px Arial";ctx.textAlign="center";ctx.fillText("Add names",cx,cy);return}
 const seg=2*Math.PI/list.length;
 list.forEach((name,i)=>{ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,i*seg-Math.PI/2,(i+1)*seg-Math.PI/2);ctx.closePath();ctx.fillStyle=COLORS[i%COLORS.length];ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=3;ctx.stroke();
 ctx.save();ctx.translate(cx,cy);ctx.rotate(i*seg+seg/2-Math.PI/2);ctx.fillStyle="#fff";ctx.font="bold 24px Arial";ctx.textAlign="right";ctx.fillText(String(name).slice(0,16),r-18,8);ctx.restore()});
 ctx.beginPath();ctx.arc(cx,cy,52,0,7);ctx.fillStyle="#fff";ctx.fill();ctx.fillStyle="#7c3aed";ctx.font="bold 22px Arial";ctx.textAlign="center";ctx.fillText("SPIN",cx,cy+8)}
function save(){localStorage.setItem("wpb_names",JSON.stringify(names));localStorage.setItem("wpb_history",JSON.stringify(history))}
function render(){const ul=$("nameList");if(ul){ul.innerHTML="";names.forEach((n,i)=>{const li=document.createElement("li");li.innerHTML=`<span></span><span><button aria-label="Edit">✏️</button><button aria-label="Remove">🗑️</button></span>`;li.querySelector("span").textContent=n;
 li.querySelectorAll("button")[0].onclick=()=>{const v=prompt("Edit name",n);if(v&&v.trim()){names[i]=v.trim();save();render()}};
 li.querySelectorAll("button")[1].onclick=()=>{names.splice(i,1);save();render()};ul.appendChild(li)})}
 const h=$("history");if(h)h.innerHTML=history.slice(-10).reverse().map(x=>`<li>${x}</li>`).join("");draw()}
function msg(t){const m=$("msg");if(m)m.textContent=t}
function addNames(list){let added=0;list.forEach(raw=>{const n=raw.trim();if(!n)return;if(names.some(x=>x.toLowerCase()===n.toLowerCase())){msg("Duplicate skipped: "+n);return}names.push(n);added++});if(added)msg(added+" added");save();render()}
if($("addBtn"))$("addBtn").onclick=()=>{addNames([$("nameInput").value]);$("nameInput").value=""};
if($("nameInput"))$("nameInput").addEventListener("keydown",e=>{if(e.key==="Enter")$("addBtn").click()});
if($("pasteBtn"))$("pasteBtn").onclick=()=>{addNames($("pasteBox").value.split(/[\n,]+/));$("pasteBox").value=""};
if($("shuffleBtn"))$("shuffleBtn").onclick=()=>{for(let i=names.length-1;i>0;i--){const j=cryptoInt(i+1);[names[i],names[j]]=[names[j],names[i]]}save();render()};
if($("resetBtn"))$("resetBtn").onclick=()=>{names=["Alex","Sam","Jordan","Taylor"];winner=null;if($("result"))$("result").hidden=true;save();render()};
if($("clearHistoryBtn"))$("clearHistoryBtn").onclick=()=>{history=[];save();render()};
function beep(){if(!soundOn)return;try{const ctx=new(window.AudioContext||window.webkitAudioContext)(),o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.35)}catch(e){}}
if($("soundBtn")){const upd=()=>$("soundBtn").textContent=soundOn?"🔊 Sound":"🔇 Muted";upd();$("soundBtn").onclick=()=>{soundOn=!soundOn;localStorage.setItem("wpb_sound",soundOn?"1":"0");upd()}}
function confetti(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;for(let i=0;i<70;i++){const d=document.createElement("div");d.className="confetti";d.style.left=Math.random()*100+"vw";d.style.background=COLORS[i%COLORS.length];d.style.animationDelay=(Math.random()*.5)+"s";document.body.appendChild(d);setTimeout(()=>d.remove(),3400)}}
function showWinner(name){winner=name;const chore=$("choreInput");const text=chore?`${name} — ${chore.value}`:window.WHEEL_ITEMS?name:`🧾 ${name} pays the bill!`;
 $("winnerText").textContent=text;$("result").hidden=false;history.push(new Date().toLocaleString()+" — "+text);save();render();beep();confetti()}
function spin(){const list=items();if(spinning)return;if(!window.WHEEL_ITEMS&&list.length<2){msg("Add at least 2 names first.");return}
 spinning=true;const idx=cryptoInt(list.length),seg=360/list.length;
 const target=360*6+(360-(idx*seg+seg/2));rotation+=target-(rotation%360)+360*0;rotation=Math.ceil(rotation/360)*360+ (360-(idx*seg+seg/2)) + 360*5;
 const c=$("wheel");c.style.transform=`rotate(${rotation}deg)`;
 setTimeout(()=>{spinning=false;showWinner(list[idx])},matchMedia("(prefers-reduced-motion: reduce)").matches?50:4600)}
if($("spinBtn"))$("spinBtn").onclick=spin;
if($("againBtn"))$("againBtn").onclick=spin;
if($("pickBtn"))$("pickBtn").onclick=()=>{if(names.length<2){msg("Add at least 2 names first.");return}showWinner(names[cryptoInt(names.length)])};
if($("removeWinnerBtn"))$("removeWinnerBtn").onclick=()=>{if(winner){names=names.filter(n=>n!==winner);winner=null;$("result").hidden=true;save();render()}};
if($("shareBtn"))$("shareBtn").onclick=async()=>{const text=$("winnerText").textContent+" — decided by Who Pays the Bill "+location.href;
 if(navigator.share){try{await navigator.share({title:"Who Pays the Bill",text,url:location.href})}catch(e){}}else{await navigator.clipboard.writeText(text);msg("Result copied!")}};
if($("downloadBtn"))$("downloadBtn").onclick=()=>{const c=document.createElement("canvas");c.width=1080;c.height=1080;const x=c.getContext("2d");
 const g=x.createLinearGradient(0,0,1080,1080);g.addColorStop(0,"#7c3aed");g.addColorStop(1,"#ec4899");x.fillStyle=g;x.fillRect(0,0,1080,1080);
 x.fillStyle="#fff";x.textAlign="center";x.font="bold 64px Arial";x.fillText("Who Pays the Bill?",540,300);
 x.font="bold 92px Arial";x.fillText(winner||"",540,520);x.font="40px Arial";x.fillText("pays the bill! 🧾",540,620);
 const a=document.createElement("a");a.download="who-pays-result.png";a.href=c.toDataURL("image/png");a.click()};
if($("calcBtn")){const calc=()=>{const total=parseFloat($("total").value)||0,people=Math.max(1,parseInt($("people").value)||1),tip=parseFloat($("tip").value)||0;
 const tipAmt=total*tip/100,grand=total+tipAmt,per=grand/people;
 $("calcResult").innerHTML=`<h2>${per.toFixed(2)} per person</h2><p>Tip: ${tipAmt.toFixed(2)} · Total with tip: ${grand.toFixed(2)} · People: ${people}</p>`};
 $("calcBtn").onclick=calc;calc()}
render();
