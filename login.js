
// login.js
const USERS_KEY = "tobinu_users_v2";
function getUsers(){ try{return JSON.parse(localStorage.getItem(USERS_KEY)||"[]")}catch(e){return[]}}
document.getElementById("loginForm").addEventListener("submit", (e)=>{
  e.preventDefault();
  const un = document.getElementById("username").value.trim();
  const pw = document.getElementById("password").value;
  const users = getUsers();
  const u = users.find(x=>x.username===un && x.pass===pw);
  if(!u) return alert("Login gagal");
  // store session
  sessionStorage.setItem("tobinu_session", JSON.stringify({username:u.username,role:u.role}));
  alert("Login sukses sebagai "+u.role);
  // redirect based on role
  if(u.role==="kasir") location.href = "index.html";
  else if(u.role==="admin" || u.role==="owner") location.href = "admin.html";
  else location.href = "index.html";
});
document.getElementById("btnBack").addEventListener("click", ()=> location.href="index.html");
