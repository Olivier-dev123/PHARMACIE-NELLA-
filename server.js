const http = require('http');
const fs = require('fs');
function load(){ try{return JSON.parse(fs.readFileSync('db.json'))}catch(e){return {medicaments:[],ventes:[],clients:[]}} }
function save(db){ if(process.env.VERCEL) return; fs.writeFileSync('db.json', JSON.stringify(db)) }
let db = load();
if(!db.medicaments) db.medicaments=[];
if(!db.ventes) db.ventes=[];
if(!db.clients) db.clients=[];

const LOGO = `<div style="width:60px;height:60px;background:#0a7a42;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-size:32px;font-weight:bold">+</div>`;
const LOGO_BIG = `<div style="width:110px;height:110px;background:#0a7a42;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-size:60px;font-weight:bold;margin:0 auto">+</div><div style="font-size:40px;margin-top:-8px">💊</div>`;
function isSoon(exp){ if(!exp) return false; let d=new Date(exp)-new Date(); return d<30*24*60*60*1000; }

function page(logged){
if(!logged) return `<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#f0f7f2;display:flex;justify-content:center;align-items:center;height:100vh;font-family:Arial}.card{background:white;padding:30px;border-radius:16px;width:340px;text-align:center}input{width:100%;padding:12px;margin:8px 0;border:1px solid #ddd;border-radius:10px}button{width:100%;padding:12px;background:#0a7a42;color:white;border:none;border-radius:10px;font-weight:bold}</style></head><body><div class="card">${LOGO_BIG}<h1 style="color:#0a7a42;font-size:22px">Pharmacie Amagara Meza</h1><form method="POST" action="/login"><input name="user" placeholder="Nom d'utilisateur"><input name="pass" type="password" placeholder="Mot de passe"><button>SE CONNECTER</button></form></div></body></html>`;
let totalStock = db.medicaments.reduce((s,m)=>s+Number(m.qty||0),0);
let totalVentes = db.ventes.reduce((s,v)=>s+Number(v.total||0),0);
let today = new Date().toLocaleDateString();
let ventesToday = db.ventes.filter(v=>v.date && v.date.includes(today)).reduce((s,v)=>s+Number(v.total||0),0);
let alertCount = db.medicaments.filter(m=>isSoon(m.exp)).length;
let faible = db.medicaments.filter(m=>Number(m.qty)<=5);
let counts = {};
db.ventes.forEach(v=>{ counts[v.nom]=(counts[v.nom]||0)+Number(v.qty) });
let top = Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
let maxQty = Math.max(...Object.values(counts),1);
let graphe = Object.entries(counts).map(([nom,qty])=>{
  let w = Math.round((qty/maxQty)*100);
  return `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><b>${nom}</b><span>${qty} vendu(s)</span></div><div style="background:#e0e0e0;border-radius:10px;height:18px;overflow:hidden"><div style="background:#0a7a42;width:${w}%;height:100%;border-radius:10px"></div></div></div>`;
}).join('') || '<p style="font-size:13px">Aucune vente - graphe izogaragara hano</p>';
let options = db.medicaments.map((m,i)=>`<option value="${i}">${m.nom} - ${m.prix} FBu (Stock: ${m.qty})</option>`).join('');
let rows = db.medicaments.map((m,i)=>`<tr style="${isSoon(m.exp)?'background:#ffe0e0':''}"><td>${m.nom} ${isSoon(m.exp)?'⚠️':''}</td><td>${m.prix} FBu</td><td>${m.qty}</td><td>${m.exp}</td><td><a href="/delete?id=${i}">🗑️</a></td></tr>`).join('');
let vrows = db.ventes.slice().reverse().map((v,idx)=>{ let realIdx=db.ventes.length-1-idx; return `<tr><td>${v.nom}</td><td>${v.qty}</td><td>${v.total} FBu</td><td>${v.date}</td><td><a href="/deletevente?id=${realIdx}" style="color:red">🗑️</a></td></tr>` }).join('');
let crows = db.clients.map((c,i)=>`<tr><td>${c.nom}</td><td>${c.tel}</td><td><a href="/delclient?id=${i}">🗑️</a></td></tr>`).join('');
return `<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:Arial;background:#f0f7f2;margin:0;padding:15px}.top{background:white;padding:10px 15px;border-radius:14px;display:flex;justify-content:space-between;align-items:center}.box{background:white;padding:15px;border-radius:14px;margin-top:12px}input,select{padding:10px;margin:4px 0;width:100%;border:1px solid #ddd;border-radius:8px}button{padding:12px;background:#0a7a42;color:white;border:none;border-radius:10px;width:100%}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #eee;text-align:left}.alert{background:#ff3b30;color:white;padding:10px;border-radius:10px}.rapport{background:#0a7a42;color:white}</style></head><body><div class="top"><div style="display:flex;align-items:center;gap:10px">${LOGO}<b>Pharmacie Amagara Meza</b></div><a href="/logout">Deconnexion</a></div>${alertCount>0?`<div class="box alert">⚠️ Attention: ${alertCount} medicament(s) expire(nt) bientot</div>`:''}<div class="box rapport"><h3>📊 Rapports</h3>Ventes Aujourd'hui: <b>${ventesToday} FBu</b><br>Total Ventes: <b>${totalVentes} FBu</b> (${db.ventes.length} ventes)<br>Stock Total: <b>${totalStock}</b> | Clients: <b>${db.clients.length}</b><br>Medicament Plus Vendu: <b>${top?top[0]+' ('+top[1]+')':'Aucun'}</b><br>Stock Faible (≤5): <b>${faible.length?faible.map(m=>m.nom+' ('+m.qty+')').join(', '):'Aucun'}</b></div><div class="box"><h3>📈 Graphe Ventes par Medicament</h3>${graphe}</div><div class="box"><h3>Vendre - Caisse</h3><form method="POST" action="/sell"><select name="id" required>${options || '<option>Aucun medicament</option>'}</select><input name="qty" type="number" placeholder="Quantite" min="1" required><button>VENDRE</button></form></div><div class="box"><h3>Ajouter Medicament</h3><form method="POST" action="/add"><input name="nom" placeholder="Nom ex: Paracetamol" required><input name="prix" type="number" placeholder="Prix FBu" required><input name="qty" type="number" placeholder="Quantite" required><input name="exp" type="date" required><button>AJOUTER</button></form></div><div class="box"><h3>Ajouter Client</h3><form method="POST" action="/addclient"><input name="nom" placeholder="Nom client" required><input name="tel" placeholder="Telephone" required><button>AJOUTER CLIENT</button></form><div style="overflow-x:auto"><table style="min-width:520px"><tr><th>Nom</th><th>Tel</th><th>Action</th></tr>${crows || '<tr><td colspan=3>Aucun client</td></tr>'}</table></div></div><div class="box"><h3>Historique Ventes</h3><div style="overflow-x:auto"><table style="min-width:520px"><tr><th>Nom</th><th>Qty</th><th>Total</th><th>Date</th><th>Action</th></tr>${vrows || '<tr><td colspan=5>Aucune vente</td></tr>'}</table></div></div><div class="box"><h3>Liste Stock</h3><div style="overflow-x:auto"><table style="min-width:520px"><tr><th>Nom</th><th>Prix</th><th>Qty</th><th>Exp</th><th>Action</th></tr>${rows || '<tr><td colspan=5>Aucun medicament</td></tr>'}</table></div></div></body></html>`;
}
const server = http.createServer((req,res)=>{
let body=''; req.on('data',c=>body+=c);
req.on('end',()=>{
let cookie=req.headers.cookie||''; let logged=cookie.includes('nella=ok');
let url=new URL(req.url,'http://localhost');
if(req.url==='/login' && req.method==='POST'){
 let p=new URLSearchParams(body);
 if(p.get('user')==='admin' && p.get('pass')==='nella8'){res.writeHead(302,{'Set-Cookie':'nella=ok; Path=/','Location':'/'}); return res.end();}
 res.writeHead(302,{'Location':'/'}); return res.end();
}
if(url.pathname==='/add' && req.method==='POST'){ let p=new URLSearchParams(body); db.medicaments.push({nom:p.get('nom'),prix:p.get('prix'),qty:p.get('qty'),exp:p.get('exp')}); save(db); res.writeHead(302,{'Location':'/'}); return res.end(); }
if(url.pathname==='/addclient' && req.method==='POST'){ let p=new URLSearchParams(body); db.clients.push({nom:p.get('nom'),tel:p.get('tel')}); save(db); res.writeHead(302,{'Location':'/'}); return res.end(); }
if(url.pathname==='/sell' && req.method==='POST'){ let p=new URLSearchParams(body); let id=Number(p.get('id')); let q=Number(p.get('qty')); let m=db.medicaments[id]; if(m && Number(m.qty)>=q){ m.qty=Number(m.qty)-q; db.ventes.push({nom:m.nom,qty:q,total:Number(m.prix)*q,date:new Date().toLocaleString()}); save(db); } res.writeHead(302,{'Location':'/'}); return res.end(); }
if(url.pathname==='/delete'){ db.medicaments.splice(Number(url.searchParams.get('id')),1); save(db); res.writeHead(302,{'Location':'/'}); return res.end(); }
if(url.pathname==='/deletevente'){ db.ventes.splice(Number(url.searchParams.get('id')),1); save(db); res.writeHead(302,{'Location':'/'}); return res.end(); }
if(url.pathname==='/delclient'){ db.clients.splice(Number(url.searchParams.get('id')),1); save(db); res.writeHead(302,{'Location':'/'}); return res.end(); }
if(req.url==='/logout'){res.writeHead(302,{'Set-Cookie':'nella=; Path=/; Max-Age=0','Location':'/'}); return res.end();}
res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}); res.end(page(logged));
});
});
if(process.env.VERCEL){ module.exports = server; } else { server.listen(3000,()=>console.log('Pharmacie Amagara Meza http://localhost:3000')); }
