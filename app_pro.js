
// Tobinu PRO - app_pro.js
const STORAGE_MENU = "tobinu_menu_v2";
const CART_KEY = "tobinu_cart_v2";
const TX_KEY = "tobinu_tx_v2";
const USERS_KEY = "tobinu_users_v2";

function money(n){ return "Rp" + Number(n).toLocaleString("id-ID"); }
function el(t, c){ const e=document.createElement(t); if(c) e.className=c; return e; }

async function ensureMenu(){
  if(!localStorage.getItem(STORAGE_MENU)){
    const r = await fetch("menu-default.json");
    const j = await r.json();
    localStorage.setItem(STORAGE_MENU, JSON.stringify(j));
  }
}

function getMenu(){ try{return JSON.parse(localStorage.getItem(STORAGE_MENU)||"[]")}catch(e){return[]}}
function saveMenu(m){ localStorage.setItem(STORAGE_MENU, JSON.stringify(m)); renderMenu(); }

function getCart(){ try{return JSON.parse(localStorage.getItem(CART_KEY)||"{}")}catch(e){return{}}}
function saveCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); renderCart(); }

function addToCart(id){
  const menu = getMenu();
  const it = menu.find(x=>x.id===id);
  if(!it) return;
  const cart = getCart();
  if(cart[id]) cart[id].qty++;
  else cart[id] = {id:it.id,title:it.title,price:it.price,image:it.image,qty:1};
  saveCart(cart);
}

function renderMenu(){
  const grid = document.getElementById("menuGrid");
  grid.innerHTML = "";
  const menu = getMenu();
  menu.forEach((it, idx)=>{
    const card = el("div","card menu-card");
    const img = el("img"); img.src = it.image; img.alt = it.title;
    img.addEventListener("click", ()=> showImage(idx));
    const h = el("h3"); h.textContent = it.title;
    const p = el("p"); p.textContent = it.desc || "";
    const meta = el("div"); meta.style.display="flex"; meta.style.justifyContent="space-between";
    const price = el("div"); price.textContent = money(it.price);
    const btn = el("button","cta"); btn.textContent = "+";
    btn.addEventListener("click", ()=> addToCart(it.id));
    meta.appendChild(price); meta.appendChild(btn);
    card.appendChild(img); card.appendChild(h); card.appendChild(p); card.appendChild(meta);
    grid.appendChild(card);
  });
}

function renderCart(){
  const container = document.getElementById("cartItems");
  container.innerHTML = "";
  const cart = getCart();
  let total=0;
  const keys = Object.keys(cart);
  if(keys.length===0){ container.innerHTML="<p>Keranjang kosong</p>"; document.getElementById("cartTotal").textContent = money(0); return;}
  keys.forEach(k=>{
    const it = cart[k];
    total += it.qty*it.price;
    const row = el("div"); row.className="cart-item";
    row.innerHTML = `<img src="${it.image}" style="width:80px;height:64px;object-fit:cover;border-radius:6px;margin-right:8px"><div style="flex:1"><strong>${it.title}</strong><div class="muted">${money(it.price)}</div></div>
    <div style="display:flex;flex-direction:column;gap:6px"><span>${it.qty}x</span><button class="btn" onclick="window.changeQty('${it.id}',1)">+</button><button class="btn" onclick="window.changeQty('${it.id}',-1)">-</button></div>`;
    container.appendChild(row);
  });
  document.getElementById("cartTotal").textContent = money(total);
}

window.changeQty = function(id,delta){
  const cart = getCart();
  if(!cart[id]) return;
  cart[id].qty += delta;
  if(cart[id].qty <= 0) delete cart[id];
  saveCart(cart);
}

function checkout(){
  const cart = getCart();
  if(Object.keys(cart).length===0){ alert("Keranjang kosong"); return; }
  // create mock invoice id and show QR modal
  const invoice = "INV-"+Date.now();
  const total = Object.values(cart).reduce((s,i)=>s+i.price*i.qty,0);
  showQR(invoice, total,() => {
    // on paid confirmed
    recordTransaction(invoice, total, cart);
    localStorage.removeItem(CART_KEY);
    renderCart();
    alert("Pembayaran tercatat. Terima kasih!");
  });
}

function recordTransaction(invoice, total, cart){
  const txs = JSON.parse(localStorage.getItem(TX_KEY) || "[]");
  const tx = {id: invoice, total, items: cart, at: new Date().toISOString()};
  txs.push(tx);
  localStorage.setItem(TX_KEY, JSON.stringify(txs));
}

// QR Modal logic
const qrModal = document.getElementById("qrModal");
const qrcodeDiv = document.getElementById("qrcode");
let qrTimerInterval = null;

function showQR(invoice, total, onPaid){
  qrModal.style.display = "flex";
  qrModal.setAttribute("aria-hidden","false");
  // generate QR code using qrious
  qrcodeDiv.innerHTML = "";
  const qr = new QRious({value: JSON.stringify({invoice,total}), size:200});
  const img = document.createElement("img"); img.src = qr.toDataURL();
  qrcodeDiv.appendChild(img);
  let t = 120;
  document.getElementById("qrCountdown").textContent = t + "s";
  if(qrTimerInterval) clearInterval(qrTimerInterval);
  qrTimerInterval = setInterval(()=>{
    t--;
    document.getElementById("qrCountdown").textContent = t + "s";
    if(t<=0){ clearInterval(qrTimerInterval); alert("Waktu QR habis"); closeQR(); }
  },1000);
  // attach paid button
  const paidBtn = document.getElementById("btnPaid");
  const paidHandler = ()=>{ clearInterval(qrTimerInterval); onPaid(); closeQR(); paidBtn.removeEventListener("click", paidHandler); };
  paidBtn.addEventListener("click", paidHandler);
}

function closeQR(){ qrModal.style.display="none"; qrModal.setAttribute("aria-hidden","true"); if(qrTimerInterval) clearInterval(qrTimerInterval); }

// Image modal
const imageModal = document.getElementById("imageModal");
const modalClose = document.getElementById("modalClose");
const imgPreview = document.getElementById("imgPreview");
const caption = document.getElementById("caption");
let currentIndex = 0;
function showImage(idx){
  const menu = getMenu();
  if(idx<0||idx>=menu.length) return;
  currentIndex = idx;
  const it = menu[idx];
  imgPreview.src = it.image; imgPreview.alt = it.title;
  caption.textContent = it.title + " — " + (it.desc || "");
  imageModal.style.display = "flex";
  imageModal.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
}
function closeImage(){ imageModal.style.display="none"; imageModal.setAttribute("aria-hidden","true"); document.body.style.overflow=""; }
modalClose.addEventListener("click", closeImage);
imageModal.addEventListener("click",(e)=>{ if(e.target===imageModal) closeImage(); });
document.addEventListener("keydown",(e)=>{ if(e.key==="Escape") { closeImage(); closeQR(); } });

document.getElementById("prevItem").addEventListener("click", ()=>{ const m=getMenu(); currentIndex=(currentIndex-1+m.length)%m.length; showImage(currentIndex); });
document.getElementById("nextItem").addEventListener("click", ()=>{ const m=getMenu(); currentIndex=(currentIndex+1)%m.length; showImage(currentIndex); });

document.getElementById("btnCheckout").addEventListener("click", checkout);
document.getElementById("qrClose").addEventListener("click", closeQR);

// offline banner
function updateOnline(){ const b=document.getElementById("offlineBanner"); if(navigator.onLine) b.style.display="none"; else b.style.display="block"; }
window.addEventListener("online", updateOnline); window.addEventListener("offline", updateOnline);

// service worker register
if('serviceWorker' in navigator){ navigator.serviceWorker.register('/sw.js').catch(e=>console.warn(e)); }

// init
(async function(){
  await ensureMenu();
  renderMenu();
  renderCart();
  updateOnline();
})();
