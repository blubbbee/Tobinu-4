
// admin_pro.js
const STORAGE_MENU = "tobinu_menu_v2";
const USERS_KEY = "tobinu_users_v2";

function el(tag, cls){ const e=document.createElement(tag); if(cls) e.className=cls; return e; }

function getMenu(){ try{return JSON.parse(localStorage.getItem(STORAGE_MENU)||"[]")}catch(e){return[]}}
function saveMenu(m){ localStorage.setItem(STORAGE_MENU, JSON.stringify(m)); renderList(); }

function getUsers(){ try{return JSON.parse(localStorage.getItem(USERS_KEY)||"[]")}catch(e){return[]}}
function saveUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); renderUsers(); }

// init default users if empty
(function ensureUsers(){
  if(!localStorage.getItem(USERS_KEY)){
    const defs = [{username:"owner",pass:"1234",role:"owner"},{username:"kasir",pass:"1234",role:"kasir"}];
    localStorage.setItem(USERS_KEY, JSON.stringify(defs));
  }
})();

const form = document.getElementById("itemForm");
const itemsList = document.getElementById("itemsList");
const previewBox = document.getElementById("previewBox");
let tempImage = null;

document.getElementById("itemImage").addEventListener("change",(e)=>{
  const f = e.target.files[0]; if(!f) return;
  const r = new FileReader(); r.onload=()=>{ tempImage = r.result; previewBox.innerHTML = '<img src="'+tempImage+'" style="max-width:140px">'; }; r.readAsDataURL(f);
});

form.addEventListener("submit",(e)=>{
  e.preventDefault();
  const idField = document.getElementById("itemId");
  const id = idField.value || 'm'+Date.now();
  const title = document.getElementById("itemTitle").value.trim();
  const desc = document.getElementById("itemDesc").value.trim();
  const price = Number(document.getElementById("itemPrice").value) || 0;
  const items = getMenu();
  const existing = items.find(i=>i.id===id);
  const img = tempImage || (existing && existing.image) || "assets/logo-192.png";
  const newItem = {id,title,desc,price,image:img};
  if(existing){ const idx = items.findIndex(i=>i.id===id); items[idx] = newItem; } else { items.unshift(newItem); }
  saveMenu(items);
  form.reset(); previewBox.innerHTML=""; tempImage=null;
});

function renderList(){
  itemsList.innerHTML = "";
  const items = getMenu();
  if(items.length===0) itemsList.innerHTML = "<p>Belum ada menu</p>";
  items.forEach(it=>{
    const row = el("div"); row.className="admin-row card"; row.innerHTML = `<img src="${it.image}" alt="${it.title}"><div style="flex:1"><strong>${it.title}</strong><div class="muted">${it.desc}</div><div>Rp${it.price.toLocaleString()}</div></div>
      <div><button class="btn" onclick="editItem('${it.id}')">Edit</button><button class="btn" onclick="deleteItem('${it.id}')">Hapus</button></div>`;
    itemsList.appendChild(row);
  });
}

window.editItem = function(id){
  const items = getMenu();
  const it = items.find(x=>x.id===id); if(!it) return;
  document.getElementById("itemId").value = it.id;
  document.getElementById("itemTitle").value = it.title;
  document.getElementById("itemDesc").value = it.desc;
  document.getElementById("itemPrice").value = it.price;
  tempImage = it.image; previewBox.innerHTML = '<img src="'+it.image+'" style="max-width:140px">';
  window.scrollTo({top:0,behavior:"smooth"});
}

window.deleteItem = function(id){ if(!confirm("Hapus item?")) return; const items = getMenu().filter(i=>i.id!==id); saveMenu(items); }

document.getElementById("btnReset").addEventListener("click", ()=>{ form.reset(); previewBox.innerHTML=""; tempImage=null; });

// users
function renderUsers(){
  const list = document.getElementById("usersList"); list.innerHTML = "";
  const users = getUsers();
  users.forEach(u=>{
    const row = el("div"); row.className="card"; row.innerHTML = `<strong>${u.username}</strong> <small>${u.role}</small> <div><button class="btn" onclick="deleteUser('${u.username}')">Hapus</button></div>`;
    list.appendChild(row);
  });
}
document.getElementById("btnSaveUser").addEventListener("click",(e)=>{
  e.preventDefault();
  const un = document.getElementById("userName").value.trim();
  const pw = document.getElementById("userPass").value;
  const role = document.getElementById("userRole").value;
  if(!un||!pw) return alert("Lengkapi username/password");
  const users = getUsers();
  if(users.find(u=>u.username===un)) return alert("Username sudah ada");
  users.push({username:un,pass:pw,role}); saveUsers(users); document.getElementById("userForm").reset();
});
window.deleteUser = function(un){
  if(!confirm("Hapus user "+un+"?")) return;
  const users = getUsers().filter(u=>u.username!==un); saveUsers(users);
}

// reset to default menu
document.getElementById("btnResetAll").addEventListener("click", ()=>{
  if(!confirm("Reset ke default?")) return;
  fetch("menu-default.json").then(r=>r.json()).then(data=>{ localStorage.setItem(STORAGE_MENU, JSON.stringify(data)); renderList(); alert("Reset selesai");});
});

// init
renderList();
renderUsers();
