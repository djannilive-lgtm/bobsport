/* Interface d'administration (authentification locale : à remplacer par une API sécurisée en production). */
const ADM={tab:'dash',q:'',draft:null,ostatus:'',
 ok(){try{return sessionStorage.getItem('bs.admin')==='1'}catch(e){return !!ADM._m}},
 set(v){ADM._m=v;try{v?sessionStorage.setItem('bs.admin','1'):sessionStorage.removeItem('bs.admin')}catch(e){}},
 confirm(msg,fn){ADM._fn=fn;$('#mbody').innerHTML=`<h3 class="disp" style="font-size:30px;margin-bottom:10px">Confirmation</h3><p>${msg}</p><div style="display:flex;gap:10px;margin-top:22px"><button class="btn" data-act="aok">Confirmer</button><button class="btn ghost" data-act="mclose">Annuler</button></div>`;$('#modal').classList.add('on')}};
const revenue=()=>DB.orders.filter(o=>o.status!=='Annulée').reduce((a,o)=>a+o.total,0);
P.admin=()=>{
 if(!ADM.ok()){
  const setup=!DB.admin;
  return `<div class="wrap"><div class="auth"><h1>${setup?'Créer l\'administrateur':'Administration'}</h1><p style="margin-bottom:18px;color:var(--grey)">${setup?'Première utilisation : crée le compte administrateur de la boutique.':'Accès réservé à l\'équipe Bob Sport.'}</p><form class="form" data-form="${setup?'asetup':'alogin'}"><div class="fld"><label>E-mail</label><input name="email" type="email" required></div><div class="fld"><label>Mot de passe${setup?' (10 caractères minimum)':''}</label><input name="password" type="password" required minlength="${setup?10:1}"></div>${setup?'<div class="fld"><label>Confirmer</label><input name="password2" type="password" required></div>':''}<div class="err" id="err"></div><button class="btn full">${setup?'Créer et entrer':'Se connecter'}</button></form></div></div>`;
 }
 const T=[['dash','Tableau de bord'],['products','Produits'],['brands','Marques'],['cats','Catégories'],['promos','Promotions'],['stock','Stocks'],['orders','Commandes'],['customers','Clients'],['tombola','Tombola'],['stats','Ventes & stats'],['inbox','Messages'],['settings','Paramètres']];
 const pend=DB.orders.filter(o=>o.status==='En attente').length;
 return `<div class="adm"><div class="side">${T.map(t=>`<a data-act="atab2" data-v="${t[0]}" class="${ADM.tab===t[0]?'on':''}">${t[1]}${t[0]==='orders'&&pend?` <span class="pill s1">${pend}</span>`:''}</a>`).join('')}<a data-act="alogout" style="margin-top:20px;color:#e88">Déconnexion</a></div><div class="mn">${ADM['t_'+ADM.tab]()}</div></div>`;
};
const A=ADM;
A.t_dash=()=>{
 const rev=revenue(),cust=new Set([...DB.users.map(u=>u.email),...DB.orders.map(o=>o.guest.email)]).size;
 const sold={};DB.orders.filter(o=>o.status!=='Annulée').forEach(o=>o.items.forEach(i=>sold[i.pid]=(sold[i.pid]||0)+i.qty));
 const top=Object.entries(sold).sort((a,b)=>b[1]-a[1]).slice(0,5),mx=top[0]?top[0][1]:1;
 const out=DB.products.filter(p=>stockOf(p)===0);
 return `<h1>Tableau de bord</h1><div class="kpis"><div class="kpi"><small>Chiffre d'affaires</small><b>${fmt(rev)}</b></div><div class="kpi"><small>Commandes</small><b>${DB.orders.length}</b></div><div class="kpi"><small>Clients</small><b>${cust}</b></div><div class="kpi"><small>Produits en rupture</small><b>${out.length}</b></div></div>
 <div class="two"><div class="panel"><h3>Produits les plus vendus</h3>${top.length?`<div class="bars">${top.map(([id,n])=>`<div><span>${esc(byId(id)?byId(id).name:id)}</span><i style="width:${n/mx*100}%"></i><b>${n}</b></div>`).join('')}</div>`:'<p style="color:var(--grey)">Aucune vente enregistrée.</p>'}</div>
 <div class="panel"><h3>Produits en rupture de stock</h3>${out.length?out.slice(0,8).map(p=>`<div class="row"><span>${esc(p.name)} <small style="color:var(--grey)">${p.ref}</small></span><a class="link" data-act="aedit" data-id="${p.id}">Modifier</a></div>`).join(''):'<p style="color:var(--grey)">Aucune rupture.</p>'}</div></div>
 <div class="panel"><h3>Commandes récentes</h3>${ordersTable(DB.orders.slice().sort((a,b)=>b.created-a.created).slice(0,6))}</div>`;
};
function ordersTable(l){return l.length?`<table class="t"><tr><th>N°</th><th>Date</th><th>Client</th><th>Total</th><th>Statut</th><th></th></tr>${l.map(o=>`<tr><td><b>${o.no}</b></td><td>${new Date(o.created).toLocaleDateString('fr-FR')}</td><td>${esc(o.guest.name)}</td><td>${fmt(o.total)}</td><td>${pill(o.status)}</td><td><a class="link" data-act="aorder" data-no="${o.no}">Ouvrir</a></td></tr>`).join('')}</table>`:'<p style="color:var(--grey)">Aucune commande.</p>'}
A.t_products=()=>{
 const q=A.q.toLowerCase(),l=DB.products.filter(p=>!q||(p.name+p.brand+p.ref+p.sub).toLowerCase().includes(q));
 return `<h1>Produits</h1><div class="tbar"><input id="aq" placeholder="Rechercher (nom, marque, réf.)" value="${esc(A.q)}"><button class="btn sm" data-act="anew">+ Ajouter un produit</button><span style="color:var(--grey)">${l.length} produit(s)</span></div><div class="panel" style="padding:0"><table class="t"><tr><th></th><th>Réf.</th><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th></th></tr>${l.map(p=>`<tr><td><div class="thm">${pimg(p,0)}</div></td><td>${p.ref}</td><td><b>${esc(p.name)}</b><br><small style="color:var(--grey)">${esc(p.brand)}</small></td><td>${p.sub}</td><td>${fmt(p.price)}${p.oldPrice?`<br><small style="color:var(--red)">promo (avant ${fmt(p.oldPrice)})</small>`:''}</td><td>${stockOf(p)||'<span class="pill s5">Rupture</span>'}</td><td style="white-space:nowrap"><a class="link" data-act="aedit" data-id="${p.id}">Modifier</a> · <a class="link" data-act="adel" data-id="${p.id}" style="color:var(--red)">Supprimer</a></td></tr>`).join('')}</table></div>`;
};
A.t_brands=()=>`<h1>Marques</h1><form class="tbar" data-aform="brand"><input name="b" placeholder="Nouvelle marque" required><button class="btn sm">Ajouter</button></form><div class="panel"><table class="t"><tr><th>Marque</th><th>Produits</th><th></th></tr>${DB.brands.map(b=>`<tr><td><b>${esc(b)}</b></td><td>${DB.products.filter(p=>p.brand===b).length}</td><td><a class="link" data-act="adelbrand" data-v="${esc(b)}" style="color:var(--red)">Retirer</a></td></tr>`).join('')}</table></div><p style="color:var(--grey)">Les logos officiels des marques doivent être fournis par leurs titulaires ; ils sont affichés ici en texte.</p>`;
A.t_cats=()=>`<h1>Catégories</h1><form class="tbar" data-aform="cat"><input name="c" placeholder="Nouvelle catégorie principale" required><button class="btn sm">Ajouter</button></form>${Object.keys(DB.tree).map(c=>`<div class="panel"><h3>${esc(c)}</h3><div class="subs">${DB.tree[c].map(s=>`<a>${esc(s)} (${DB.products.filter(p=>p.sub===s).length}) <b data-act="adelsub" data-c="${esc(c)}" data-v="${esc(s)}" style="color:var(--red);margin-left:6px">×</b></a>`).join('')}</div><form class="tbar" data-aform="sub" data-c="${esc(c)}" style="margin-top:14px"><input name="s" placeholder="Nouvelle sous-catégorie" required><button class="btn sm ghost">Ajouter</button></form></div>`).join('')}`;
A.t_promos=()=>`<h1>Promotions</h1><div class="panel"><h3>Codes promo</h3><form class="tbar" data-aform="code"><input name="code" placeholder="CODE" required style="text-transform:uppercase"><input name="pct" type="number" min="1" max="90" placeholder="% remise" required><button class="btn sm">Créer</button></form>${(DB.codes||[]).length?`<table class="t"><tr><th>Code</th><th>Remise</th><th>Statut</th><th></th></tr>${DB.codes.map((c,i)=>`<tr><td><b>${esc(c.code)}</b></td><td>${c.pct} %</td><td>${c.active!==false?'Actif':'Désactivé'}</td><td><a class="link" data-act="acodetoggle" data-i="${i}">${c.active!==false?'Désactiver':'Activer'}</a> · <a class="link" data-act="acodedel" data-i="${i}" style="color:var(--red)">Supprimer</a></td></tr>`).join('')}</table>`:'<p style="color:var(--grey)">Aucun code.</p>'}</div>
 <div class="panel"><h3>Promotions produit</h3><table class="t"><tr><th>Produit</th><th>Prix</th><th>Promotion</th></tr>${DB.products.map(p=>`<tr><td>${esc(p.name)}</td><td>${fmt(p.price)}${p.oldPrice?` <small style="color:var(--grey);text-decoration:line-through">${fmt(p.oldPrice)}</small>`:''}</td><td><input type="number" min="1" max="90" placeholder="%" style="width:70px;padding:6px" id="pp_${p.id}"> <a class="link" data-act="apromo" data-id="${p.id}">Appliquer</a>${p.oldPrice?` · <a class="link" data-act="aunpromo" data-id="${p.id}" style="color:var(--red)">Retirer</a>`:''}</td></tr>`).join('')}</table></div>`;
A.t_stock=()=>`<h1>Stocks</h1><p style="color:var(--grey);margin-bottom:14px">Modifie les quantités : l'enregistrement est immédiat.</p>${DB.products.map(p=>`<div class="panel"><b>${esc(p.name)}</b> <small style="color:var(--grey)">${p.ref} · total ${stockOf(p)}</small><div class="stk" style="margin-top:10px">${p.sizes.map(s=>`<label>${s}<input type="number" min="0" data-stk="${p.id}|${s}" value="${p.stock[s]||0}"></label>`).join('')}</div></div>`).join('')}`;
A.t_orders=()=>{const l=DB.orders.filter(o=>!A.ostatus||o.status===A.ostatus).sort((a,b)=>b.created-a.created);return `<h1>Commandes</h1><div class="tbar"><select data-act="ofilter"><option value="">Tous les statuts</option>${[...ST,'Annulée'].map(s=>`<option ${A.ostatus===s?'selected':''}>${s}</option>`).join('')}</select></div><div class="panel">${ordersTable(l)}</div>`};
A.t_tombola=()=>{const t=tomb(),l=DB.orders.filter(o=>o.tombola&&o.status!=='Annulée');
 return `<h1>Tombola ${esc(t.prize)}</h1><div class="panel"><h3>Réglages</h3><form class="tbar" data-aform="tombola"><label class="chk"><input type="checkbox" name="on" ${t.on?'checked':''}>Tombola active</label><input name="prize" value="${esc(t.prize)}" placeholder="Lot" required><input name="date" type="date" value="${esc(t.date)}"><button class="btn sm">Enregistrer</button></form></div>
 <div class="panel"><h3>Tirage au sort</h3><p style="color:var(--grey);margin-bottom:12px">${l.length} ticket(s) valide(s). Le tirage est aléatoire (une commande = un ticket).</p><div id="drawbox" class="drawbox">${l.length?'Prêt':'Aucun ticket'}</div><button class="btn" data-act="adraw" ${l.length?'':'disabled'}>Tirer au sort</button></div>
 ${(t.winners||[]).length?`<div class="panel"><h3>Gagnants déjà tirés</h3><table class="t"><tr><th>Date</th><th>Nom</th><th>Téléphone</th><th>Commande</th></tr>${t.winners.map(w=>`<tr><td>${new Date(w.t).toLocaleString('fr-FR')}</td><td><b>${esc(w.name)}</b></td><td>${esc(w.phone)}</td><td>${w.no}</td></tr>`).join('')}</table></div>`:''}
 <div class="panel"><h3>Participants</h3>${l.length?`<table class="t"><tr><th>Commande</th><th>Nom</th><th>Téléphone</th><th>E-mail</th></tr>${l.map(o=>`<tr><td>${o.no}</td><td>${esc(o.guest.name)}</td><td>${esc(o.guest.phone)}</td><td>${esc(o.guest.email)}</td></tr>`).join('')}</table>`:'<p style="color:var(--grey)">Aucun participant pour l\'instant.</p>'}</div>`};
A.t_customers=()=>{const m={};DB.users.forEach(u=>m[u.email]={n:u.name,e:u.email,p:u.phone,c:0,t:0,acc:true});DB.orders.forEach(o=>{const k=o.guest.email.toLowerCase();m[k]=m[k]||{n:o.guest.name,e:k,p:o.guest.phone,c:0,t:0,acc:false};m[k].c++;if(o.status!=='Annulée')m[k].t+=o.total});const l=Object.values(m);return `<h1>Clients</h1><div class="panel">${l.length?`<table class="t"><tr><th>Nom</th><th>E-mail</th><th>Téléphone</th><th>Compte</th><th>Commandes</th><th>Total</th></tr>${l.map(c=>`<tr><td>${esc(c.n)}</td><td>${esc(c.e)}</td><td>${esc(c.p)}</td><td>${c.acc?'Oui':'Invité'}</td><td>${c.c}</td><td>${fmt(c.t)}</td></tr>`).join('')}</table>`:'<p style="color:var(--grey)">Aucun client.</p>'}</div>`};
A.t_stats=()=>{
 const ok=DB.orders.filter(o=>o.status!=='Annulée'),by=(fn)=>{const m={};ok.forEach(o=>o.items.forEach(i=>{const k=fn(i);m[k]=(m[k]||0)+i.price*i.qty}));return Object.entries(m).sort((a,b)=>b[1]-a[1])};
 const bars=(l)=>{const mx=l[0]?l[0][1]:1;return l.length?`<div class="bars">${l.map(([k,v])=>`<div><span>${esc(k)}</span><i style="width:${v/mx*100}%"></i><b>${fmt(v)}</b></div>`).join('')}</div>`:'<p style="color:var(--grey)">Pas encore de données.</p>'};
 const mo={};ok.forEach(o=>{const k=new Date(o.created).toLocaleDateString('fr-FR',{month:'short',year:'numeric'});mo[k]=(mo[k]||0)+o.total});
 const st={};DB.orders.forEach(o=>st[o.status]=(st[o.status]||0)+1);
 return `<h1>Ventes & statistiques</h1><div class="kpis"><div class="kpi"><small>CA total</small><b>${fmt(revenue())}</b></div><div class="kpi"><small>Panier moyen</small><b>${ok.length?fmt(revenue()/ok.length):'—'}</b></div><div class="kpi"><small>Articles vendus</small><b>${ok.reduce((a,o)=>a+o.items.reduce((x,i)=>x+i.qty,0),0)}</b></div><div class="kpi"><small>Annulées</small><b>${DB.orders.filter(o=>o.status==='Annulée').length}</b></div></div><div class="two"><div class="panel"><h3>CA par mois</h3>${bars(Object.entries(mo))}</div><div class="panel"><h3>CA par marque</h3>${bars(by(i=>i.brand))}</div><div class="panel"><h3>CA par catégorie</h3>${bars(by(i=>{const p=byId(i.pid);return p?p.cat:'Autre'}))}</div><div class="panel"><h3>Commandes par statut</h3>${bars(Object.entries(st).map(([k,v])=>[k,v]))}</div></div>`;
};
A.t_inbox=()=>`<h1>Messages & abonnés</h1><div class="panel"><h3>Messages de contact</h3>${DB.messages.length?DB.messages.slice().reverse().map(m=>`<div class="ord"><b>${esc(m.name)}</b> · ${esc(m.who)} · <small>${new Date(m.t).toLocaleString('fr-FR')}</small><p style="margin-top:6px">${esc(m.msg)}</p></div>`).join(''):'<p style="color:var(--grey)">Aucun message.</p>'}</div><div class="panel"><h3>Abonnés newsletter (${DB.newsletter.length})</h3>${DB.newsletter.map(n=>`<div>${esc(n.email)}</div>`).join('')||'<p style="color:var(--grey)">Aucun abonné.</p>'}</div>`;
A.t_settings=()=>`<h1>Paramètres</h1><div class="panel"><h3>Livraison</h3><form class="form" data-aform="settings" style="max-width:420px"><div class="fld"><label>Frais de livraison standard (FCFA)</label><input name="ship" type="number" min="0" value="${DB.settings.shipFee}"></div><div class="fld"><label>Livraison offerte à partir de (FCFA)</label><input name="free" type="number" min="0" value="${DB.settings.freeShip}"></div><button class="btn sm">Enregistrer</button></form></div>
<div class="panel"><h3>Réseaux sociaux</h3><p style="color:var(--grey);margin-bottom:12px">Colle les adresses complètes (https://…). Une icône n'apparaît sur le site que si son adresse est renseignée.</p><form class="form" data-aform="social" style="max-width:520px">${Object.keys(SOC_NAMES).map(k=>`<div class="fld"><label>${SOC_NAMES[k]}</label><input name="${k}" type="url" placeholder="https://…" value="${esc(socialCfg()[k]||'')}"></div>`).join('')}<button class="btn sm">Enregistrer</button></form></div>
<div class="panel"><h3>Sécurité</h3><form class="form" data-aform="apass" style="max-width:420px"><div class="fld"><label>Nouveau mot de passe (10 caractères minimum)</label><input name="p" type="password" minlength="10" required></div><button class="btn sm">Changer le mot de passe</button></form></div>
<div class="panel"><h3>Mise en production</h3><p>Cette version enregistre tout dans le navigateur (idéal pour la démonstration). Pour ouvrir la boutique au public il faut un serveur : base SQL, authentification serveur (mots de passe hachés avec bcrypt/argon2, sessions sécurisées), stockage des photos et passerelle de paiement (Wave, Orange Money, MTN, Moov, carte). Schéma conseillé :</p><pre style="background:#111;color:#ddd;padding:16px;overflow:auto;font-size:12.5px;margin-top:10px">brands(id, name) · categories(id, parent_id, name)
products(id, ref, name, brand_id, category_id, price, old_price, desc, material, is_new, is_best, created_at)
product_images(id, product_id, url, position)
variants(id, product_id, color, size, stock)
users(id, name, email, phone, password_hash, role) · addresses(id, user_id, commune, address)
orders(id, number, user_id, guest_name, guest_email, guest_phone, address, shipping, payment, subtotal, discount, shipping_fee, total, status, created_at)
order_items(id, order_id, variant_id, name, color, size, qty, unit_price)
order_events(id, order_id, status, at) · promo_codes(id, code, pct, active)
messages(id, name, contact, body, at) · newsletter(id, email, at)</pre></div>
<div class="panel"><h3>Données</h3><button class="btn ghost sm" data-act="areset">Réinitialiser les données de démonstration</button></div>`;
/* édition produit */
function prodForm(){
 const d=A.draft,cats=Object.keys(DB.tree);
 return `<h3 class="disp" style="font-size:34px;margin-bottom:16px">${d._new?'Ajouter un produit':'Modifier le produit'}</h3><form class="form" data-aform="product" id="pf"><div class="f2"><div class="fld"><label>Nom</label><input name="name" value="${esc(d.name)}" required></div><div class="fld"><label>Référence</label><input name="ref" value="${esc(d.ref)}" required></div></div>
 <div class="f2"><div class="fld"><label>Marque</label><select name="brand">${DB.brands.map(b=>`<option ${d.brand===b?'selected':''}>${esc(b)}</option>`).join('')}</select></div><div class="fld"><label>Catégorie</label><select name="cat" data-act="pcat">${cats.map(c=>`<option ${d.cat===c?'selected':''}>${esc(c)}</option>`).join('')}</select></div></div>
 <div class="f2"><div class="fld"><label>Sous-catégorie</label><select name="sub" id="subsel" data-act="psub">${DB.tree[d.cat].map(s=>`<option ${d.sub===s?'selected':''}>${esc(s)}</option>`).join('')}</select></div><div class="fld"><label>Prix de vente (FCFA)</label><input name="price" type="number" min="1" value="${d.price}" required></div></div>
 <div class="fld"><label>Ancien prix barré (promotion, facultatif)</label><input name="oldPrice" type="number" min="0" value="${d.oldPrice||''}"></div>
 <div class="fld"><label>Couleurs</label><div style="display:flex;gap:12px;flex-wrap:wrap">${Object.keys(PALETTE).map(c=>`<label class="chk"><input type="checkbox" name="col" value="${c}" ${d.colors.includes(c)?'checked':''}><span style="width:16px;height:16px;border-radius:50%;background:${PALETTE[c]};border:1px solid #ccc"></span>${c}</label>`).join('')}</div></div>
 <div class="fld"><label>Tailles (séparées par des virgules)</label><input name="sizes" id="szin" data-act="psizes" value="${esc(d.sizes.join(', '))}"></div>
 <div class="fld"><label>Stock par taille</label><div class="stk" id="stkgrid">${stkGrid(d)}</div></div>
 <div class="fld"><label>Description</label><textarea name="desc" rows="3">${esc(d.desc)}</textarea></div><div class="fld"><label>Composition / matières</label><input name="mat" value="${esc(d.mat)}"></div>
 <div style="display:flex;gap:20px"><label class="chk"><input type="checkbox" name="isNew" ${d.isNew?'checked':''}>Nouveauté</label><label class="chk"><input type="checkbox" name="best" ${d.best?'checked':''}>Meilleure vente</label></div>
 <div class="fld"><label>Photographies (la 1re est l'image principale ; sans photo, un visuel provisoire est affiché)</label><input type="file" accept="image/*" multiple data-act="pfiles"><div class="imgs" id="imgs">${imgsHTML(d)}</div></div><div class="err" id="err"></div><button class="btn full">Enregistrer le produit</button></form>`;
}
const stkGrid=d=>d.sizes.map(s=>`<label>${esc(s)}<input type="number" min="0" name="stk_${esc(s)}" value="${d.stock[s]||0}"></label>`).join('');
const imgsHTML=d=>d.images.map((x,i)=>`<div><img src="${x}" alt=""><button type="button" data-act="aimgdel" data-i="${i}">×</button></div>`).join('');
function readDraft(){const f=$('#pf');if(!f)return;const d=A.draft,fd=new FormData(f);d.name=fd.get('name');d.ref=fd.get('ref');d.brand=fd.get('brand');d.cat=fd.get('cat');d.sub=fd.get('sub');d.price=+fd.get('price')||0;d.oldPrice=+fd.get('oldPrice')||0;d.colors=fd.getAll('col');d.desc=fd.get('desc');d.mat=fd.get('mat');d.isNew=!!fd.get('isNew');d.best=!!fd.get('best');d.sizes=String(fd.get('sizes')).split(',').map(s=>s.trim()).filter(Boolean);const st={};d.sizes.forEach(s=>{const v=fd.get('stk_'+s);st[s]=v===null?(d.stock[s]||0):Math.max(0,+v||0)});d.stock=st}
function resize(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.8))};im.onerror=()=>res(null);im.src=r.result};r.onerror=()=>res(null);r.readAsDataURL(file)})}
function openProd(d){A.draft=d;$('#mbox').classList.add('wide');$('#mbody').innerHTML=prodForm();$('#modal').classList.add('on')}
A.click=(a,e)=>{
 const act=a.dataset.act,v=a.dataset.v,id=a.dataset.id;
 if(act==='adraw'){const l=DB.orders.filter(o=>o.tombola&&o.status!=='Annulée');if(!l.length)return true;const box=$('#drawbox');const w=l[crypto.getRandomValues(new Uint32Array(1))[0]%l.length];let n=0;const iv=setInterval(()=>{box.textContent=l[Math.floor(Math.random()*l.length)].guest.name;box.classList.add('roll');if(++n>28){clearInterval(iv);box.classList.remove('roll');box.innerHTML='🎉 '+esc(w.guest.name)+'<small>'+esc(w.guest.phone)+' · '+w.no+'</small>';DB.settings.tombola=Object.assign(tomb(),{winners:[...(tomb().winners||[]),{t:Date.now(),name:w.guest.name,phone:w.guest.phone,no:w.no}]});saveDB()}},90);return true}
 if(act==='atab2'){A.tab=v;render();return true}
 if(act==='alogout'){A.set(false);render();return true}
 if(act==='anew'){const c=Object.keys(DB.tree)[0],s=DB.tree[c][0];openProd({_new:true,id:'P'+String(DB.products.length+1+Math.floor(Math.random()*900)).padStart(3,'0'),ref:'BS-'+(2000+DB.products.length),name:'',brand:DB.brands[0],cat:c,sub:s,price:0,oldPrice:0,colors:['Noir'],sizes:SIZESET(s),stock:Object.fromEntries(SIZESET(s).map(x=>[x,5])),desc:'',mat:'',isNew:true,best:false,images:[],created:Date.now()});return true}
 if(act==='aedit'){openProd(JSON.parse(JSON.stringify(byId(id))));return true}
 if(act==='adel'){const p=byId(id);A.confirm(`Supprimer définitivement « ${esc(p.name)} » ?`,()=>{DB.products=DB.products.filter(x=>x.id!==id);DB.cart=DB.cart.filter(i=>i.pid!==id);DB.favs=DB.favs.filter(x=>x!==id);saveDB();render();toast('Produit supprimé')});return true}
 if(act==='aok'){const f=A._fn;$('#modal').classList.remove('on');f&&f();return true}
 if(act==='mclose'){$('#mbox').classList.remove('wide');return false}
 if(act==='aimgdel'){readDraft();A.draft.images.splice(+a.dataset.i,1);$('#imgs').innerHTML=imgsHTML(A.draft);return true}
 if(act==='adelbrand'){if(DB.products.some(p=>p.brand===v)){toast('Impossible : des produits utilisent cette marque');return true}DB.brands=DB.brands.filter(b=>b!==v);saveDB();render();return true}
 if(act==='adelsub'){const c=a.dataset.c;if(DB.products.some(p=>p.sub===v)){toast('Impossible : des produits utilisent cette sous-catégorie');return true}DB.tree[c]=DB.tree[c].filter(s=>s!==v);saveDB();render();return true}
 if(act==='acodetoggle'){const c=DB.codes[+a.dataset.i];c.active=c.active===false;saveDB();render();return true}
 if(act==='acodedel'){DB.codes.splice(+a.dataset.i,1);saveDB();render();return true}
 if(act==='apromo'){const p=byId(id),pc=+$('#pp_'+id).value;if(!(pc>0&&pc<=90)){toast('Pourcentage entre 1 et 90');return true}const base=p.oldPrice||p.price;p.oldPrice=base;p.price=Math.round(base*(1-pc/100)/500)*500;saveDB();render();return true}
 if(act==='aunpromo'){const p=byId(id);p.price=p.oldPrice;p.oldPrice=0;saveDB();render();return true}
 if(act==='aorder'){const o=DB.orders.find(x=>x.no===a.dataset.no);$('#mbody').innerHTML=`<h3 class="disp" style="font-size:34px">${o.no} ${pill(o.status)}</h3><p style="margin:10px 0"><b>${esc(o.guest.name)}</b> · ${esc(o.guest.phone)} · ${esc(o.guest.email)}<br>${esc(o.addr)}${o.note?`<br><i>${esc(o.note)}</i>`:''}<br>Mode : ${o.ship==='pickup'?'Retrait boutique':o.ship==='express'?'Express':'Standard'} · ${o.pay}</p><table class="t">${o.items.map(i=>`<tr><td>${i.qty} × ${esc(i.name)} (${i.size}, ${i.color})</td><td>${fmt(i.price*i.qty)}</td></tr>`).join('')}<tr><td>Livraison</td><td>${fmt(o.shipFee)}</td></tr>${o.disc?`<tr><td>Réduction ${o.code}</td><td>− ${fmt(o.disc)}</td></tr>`:''}<tr><th>Total</th><th>${fmt(o.total)}</th></tr></table><div class="fld" style="margin-top:16px"><label>Changer le statut</label><select data-act="ostatus" data-no="${o.no}">${[...ST,'Annulée'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></div>`;$('#modal').classList.add('on');return true}
 if(act==='areset'){A.confirm('Effacer toutes les données (produits, commandes, clients) et remettre la démonstration ?',()=>{try{localStorage.removeItem(KEY)}catch(e){}A.set(false);initDB();DB.codes=[];DB.messages=[];S.F=null;saveDB();go('home',{},true)});return true}
 return false;
};
A.change=e=>{
 const t=e.target,a=t.dataset.act;
 if(t.dataset.stk){const[id,s]=t.dataset.stk.split('|');byId(id).stock[s]=Math.max(0,+t.value||0);saveDB();toast('Stock enregistré');return}
 if(a==='ofilter'){A.ostatus=t.value;render();return}
 if(a==='ostatus'){const o=DB.orders.find(x=>x.no===t.dataset.no);if(o.status!==t.value){const wasC=o.status==='Annulée';o.status=t.value;o.history.push({s:t.value,t:Date.now()});if(t.value==='Annulée'&&!wasC)o.items.forEach(i=>{const p=byId(i.pid);if(p)p.stock[i.size]=(p.stock[i.size]||0)+i.qty});if(wasC&&t.value!=='Annulée')o.items.forEach(i=>{const p=byId(i.pid);if(p)p.stock[i.size]=Math.max(0,(p.stock[i.size]||0)-i.qty)});saveDB();toast('Statut mis à jour : '+t.value);render();$('#modal').classList.remove('on')}return}
 if(a==='pcat'){readDraft();const d=A.draft;d.cat=t.value;d.sub=DB.tree[d.cat][0];d.sizes=SIZESET(d.sub);d.stock=Object.fromEntries(d.sizes.map(s=>[s,5]));$('#mbody').innerHTML=prodForm();return}
 if(a==='psub'){readDraft();const d=A.draft;d.sub=t.value;d.sizes=SIZESET(d.sub);d.stock=Object.fromEntries(d.sizes.map(s=>[s,5]));$('#mbody').innerHTML=prodForm();return}
 if(a==='psizes'){readDraft();$('#stkgrid').innerHTML=stkGrid(A.draft);return}
 if(a==='pfiles'){const fs=[...t.files];(async()=>{readDraft();for(const f of fs){const u=await resize(f);if(u)A.draft.images.push(u)}$('#imgs').innerHTML=imgsHTML(A.draft);t.value=''})();return}
};
A.input=e=>{if(e.target.id==='aq'){A.q=e.target.value;const pos=e.target.selectionStart;render();const i=$('#aq');i.focus();i.setSelectionRange(pos,pos)}};
A.submit=async e=>{
 const f=e.target.closest('form[data-aform]');if(!f)return;e.preventDefault();
 const t=f.dataset.aform,fd=Object.fromEntries(new FormData(f));
 if(t==='brand'){const b=fd.b.trim();if(b&&!DB.brands.includes(b))DB.brands.push(b);saveDB();render();return}
 if(t==='cat'){const c=fd.c.trim();if(c&&!DB.tree[c])DB.tree[c]=[];saveDB();render();return}
 if(t==='sub'){const c=f.dataset.c,s=fd.s.trim();if(s&&!DB.tree[c].includes(s))DB.tree[c].push(s);saveDB();render();return}
 if(t==='code'){const c=fd.code.trim().toUpperCase();if((DB.codes||[]).some(x=>x.code===c)){toast('Ce code existe déjà');return}DB.codes.push({code:c,pct:+fd.pct,active:true});saveDB();render();return}
 if(t==='tombola'){DB.settings.tombola=Object.assign(tomb(),{on:fd.on==='on',prize:(fd.prize||'iPhone 18').trim(),date:fd.date||''});saveDB();toast('Tombola enregistrée');render();return}
 if(t==='social'){DB.settings.social={};Object.keys(SOC_NAMES).forEach(k=>{DB.settings.social[k]=(fd[k]||'').trim()});saveDB();footer();toast('Réseaux sociaux enregistrés');return}
 if(t==='settings'){DB.settings.shipFee=+fd.ship||0;DB.settings.freeShip=+fd.free||0;saveDB();toast('Paramètres enregistrés');return}
 if(t==='apass'){DB.admin.salt=uid();DB.admin.hash=await sha(DB.admin.salt+fd.p);saveDB();f.reset();toast('Mot de passe modifié');return}
 if(t==='product'){readDraft();const d=A.draft,err=m=>{$('#err').textContent=m};
  if(!d.name.trim())return err('Nom obligatoire.');if(d.price<=0)return err('Prix invalide.');if(!d.colors.length)return err('Choisis au moins une couleur.');if(!d.sizes.length)return err('Indique au moins une taille.');
  if(d.oldPrice&&d.oldPrice<=d.price)return err('L\'ancien prix doit être supérieur au prix de vente.');
  if(DB.products.some(p=>p.ref===d.ref&&p.id!==d.id))return err('Cette référence existe déjà.');
  const isNew=d._new;delete d._new;const i=DB.products.findIndex(p=>p.id===d.id);if(i>=0)DB.products[i]=d;else DB.products.unshift(d);
  if(saveDB()){$('#modal').classList.remove('on');render();toast(isNew?'Produit ajouté':'Produit modifié')}return}
};
/* connexion admin (formulaires publics data-form) */
const _fs=formSubmit;
formSubmit=async function(form){
 const t=form.dataset.form;
 if(t==='asetup'||t==='alogin'){
  const fd=Object.fromEntries(new FormData(form)),err=m=>{$('#err',form).textContent=m};
  if(t==='asetup'){if(DB.admin)return err('Un administrateur existe déjà.');if(fd.password.length<10)return err('10 caractères minimum.');if(fd.password!==fd.password2)return err('Les mots de passe ne correspondent pas.');const salt=uid();DB.admin={email:fd.email.toLowerCase(),salt,hash:await sha(salt+fd.password)};saveDB();A.set(true);render();return}
  if(!DB.admin||DB.admin.email!==fd.email.toLowerCase()||DB.admin.hash!==await sha(DB.admin.salt+fd.password))return err('Identifiants incorrects.');
  A.set(true);render();return}
 return _fs(form);
};
const _cl=closeAll;
