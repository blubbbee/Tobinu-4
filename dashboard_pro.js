
// dashboard_pro.js
const TX_KEY = "tobinu_tx_v2";

function money(n){ return "Rp"+Number(n).toLocaleString("id-ID"); }

function getTx(){ try{return JSON.parse(localStorage.getItem(TX_KEY)||"[]")}catch(e){return[]}}
function renderSummary(){
  const tx = getTx();
  const total = tx.reduce((s,t)=>s+t.total,0);
  const count = tx.length;
  document.getElementById("summary").innerHTML = `<div>Total Transaksi: <strong>${count}</strong></div><div>Omset: <strong>${money(total)}</strong></div>`;
  // build daily last 7 days
  const days = {};
  for(let i=6;i>=0;i--){ const d = new Date(); d.setDate(d.getDate()-i); days[d.toISOString().slice(0,10)]=0; }
  tx.forEach(t=>{
    const d = t.at.slice(0,10);
    if(days[d] !== undefined) days[d] += t.total;
  });
  const labels = Object.keys(days);
  const data = Object.values(days);
  const ctx = document.getElementById("chart").getContext("2d");
  if(window._chart) window._chart.destroy();
  window._chart = new Chart(ctx, {type:'bar',data:{labels, datasets:[{label:'Omset', data}]}, options:{}});
}

document.getElementById("btnExportPDF").addEventListener("click", ()=>{
  const tx = getTx();
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text("Laporan Transaksi Tobinu", 14, 20);
  let y = 30;
  tx.forEach(t=>{
    doc.text(`${t.id} - ${t.at} - ${money(t.total)}`, 14, y);
    y += 8;
    if(y>270){ doc.addPage(); y=20; }
  });
  doc.save("laporan_transaksi.pdf");
});

document.getElementById("btnClearTx").addEventListener("click", ()=>{
  if(confirm("Hapus semua transaksi?")){ localStorage.removeItem(TX_KEY); renderSummary(); }
});

renderSummary();
