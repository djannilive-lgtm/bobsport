/* Application boutique : routeur, pages publiques, panier, commande, compte. */
const S={route:'home',params:{},hist:[],F:null,sel:{},co:null,acct:'profile',admin:false};
const ICON={search:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',user:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/></svg>',heart:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20.5S3.500 15.500 3.500 9.500A4.500 4.500 0 0 1 12 7.500 4.500 4.500 0 0 1 20.500 9.500c0 6-8.500 11-8.500 11z"/></svg>',bag:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',chev:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>',menu:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>'};
const ST=['En attente','Confirmée','En préparation','Expédiée','Livrée'];
const pill=s=>`<span class="pill s${({'En attente':1,'Confirmée':2,'En préparation':3,'Expédiée':2,'Livrée':4,'Annulée':5})[s]||1}">${s}</span>`;
const byId=id=>DB.products.find(p=>p.id===id);
const me=()=>DB.users.find(u=>u.id===DB.session);
function pimg(p,i,color){if(p.images&&p.images.length)return `<img src="${p.images[Math.min(i,p.images.length-1)]}" alt="${esc(p.name)}" loading="lazy">`;return art(p.sub,color||p.colors[0],i)}
function toast(msg,p){const t=$('#toast');t.innerHTML=p?`<div class="tt"><div class="ph">${pimg(p,0)}</div><div>${msg}<a data-go="cart">Voir le panier →</a></div></div>`:esc(msg);t.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('on'),2600)}
function go(r,p,silent){if(r==='cart')S.co=null;if(!silent)S.hist.push([S.route,S.params]);S.route=r;S.params=p||{};closeAll();render();window.scrollTo(0,0)}
function back(){const h=S.hist.pop();if(h){S.route=h[0];S.params=h[1];render();window.scrollTo(0,0)}else go('home',{},true)}
function closeAll(){$('#drawer').classList.remove('on');$('#scrim').classList.remove('on');$('#search').classList.remove('on');$$('.modal.on').forEach(m=>m.classList.remove('on'));$('#mbox').classList.remove('wide');const f=$('aside.filters');if(f)f.classList.remove('on')}

/* ---------- En-tête ---------- */
function header(){
 const cnt=DB.cart.reduce((a,i)=>a+i.qty,0);
 const nav=Object.keys(DB.tree).map(c=>`<div><a data-go="catalog" data-cat="${c}" class="${S.route==='catalog'&&S.params.cat===c?'on':''}">${c}</a><div class="drop">${DB.tree[c].map(s=>`<a data-go="catalog" data-cat="${c}" data-sub="${s}">${s}</a>`).join('')}<a data-go="catalog" data-cat="${c}" style="font-weight:700;border-top:1px solid var(--line);margin-top:6px">Tout voir</a></div></div>`).join('');
 $('#hdr').innerHTML=`<div class="wrap in"><button class="ib burger" data-act="menu" aria-label="Menu">${ICON.menu}</button>
 <a class="logo" data-go="home" aria-label="Bob Sport, accueil"><img src="${LOGO.full}" alt="bobsport.ci — C'est la qualité" width="${LOGO.fw}" height="${LOGO.fh}"></a>
 <nav class="mnav"><div><a data-go="home" class="${S.route==='home'?'on':''}">Accueil</a></div>${nav}<div><a data-go="collection" class="${S.route==='collection'?'on':''}">Collection</a></div><div><a data-go="brands" class="${S.route==='brands'?'on':''}">Marques</a></div><div><a data-go="catalog" data-isNew="1" data-title="Nouveautés">Nouveautés</a></div><div><a data-go="catalog" data-promo="1" data-title="Promotions">Promotions</a></div></nav>
 <div class="icons"><button class="ib" data-act="search" aria-label="Recherche">${ICON.search}</button><button class="ib" data-go="${me()?'account':'auth'}" aria-label="Compte">${ICON.user}</button><button class="ib" data-go="favs" aria-label="Favoris">${ICON.heart}<i id="favN">${DB.favs.length||''}</i></button><button class="ib" data-go="cart" aria-label="Panier">${ICON.bag}<i id="cartN">${cnt||''}</i></button></div></div>`;
 $('#drawer').innerHTML=`<a data-go="home">Accueil</a>${Object.keys(DB.tree).map(c=>`<a data-go="catalog" data-cat="${c}">${c}</a><div class="sub">${DB.tree[c].map(s=>`<a data-go="catalog" data-cat="${c}" data-sub="${s}">${s}</a>`).join('')}</div>`).join('')}<a data-go="collection">Collection</a><a data-go="brands">Marques</a><a data-go="catalog" data-isNew="1" data-title="Nouveautés">Nouveautés</a><a data-go="catalog" data-promo="1" data-title="Promotions">Promotions</a><a data-go="${me()?'account':'auth'}">${me()?'Mon compte':'Connexion / Inscription'}</a><a data-go="track">Suivre ma commande</a><a data-go="info" data-page="contact">Contact</a>`;
}
const SOCIAL_ICO={facebook:'<path d="M14 8.5V7c0-.8.2-1.3 1.4-1.3H17V3h-2.4C11.9 3 10.5 4.5 10.5 6.9v1.6H8V11.5h2.5V21H14v-9.5h2.4l.4-3z"/>',instagram:'<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.2" cy="6.8" r="1.1"/>',tiktok:'<path d="M16.5 3h-3v12.2a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.6a5.7 5.7 0 1 0 4.8 5.6V8.6c1 .8 2.2 1.2 3.5 1.2V6.7c-1.9-.1-3.4-1.6-3.5-3.7z"/>',whatsapp:'<path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.1L3.2 20.8l4.6-1.2A8.7 8.7 0 1 0 12 3.2zm4.8 12.1c-.2.6-1.2 1.1-1.7 1.2-.4.1-1 .1-1.6-.1-3-1.2-4.9-4.2-5.1-4.4-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.4 2.5 1.5.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l1.8.9c.3.1.5.2.5.4.1.1.1.7-.2 1.2z"/>',youtube:'<path d="M21 8.2a2.6 2.6 0 0 0-1.8-1.8C17.6 6 12 6 12 6s-5.6 0-7.2.4A2.6 2.6 0 0 0 3 8.2C2.6 9.8 2.6 12 2.6 12s0 2.2.4 3.8a2.6 2.6 0 0 0 1.8 1.8C6.4 18 12 18 12 18s5.6 0 7.2-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-3.8.4-3.8s0-2.2-.4-3.8zM10.2 14.8V9.2l4.8 2.8z"/>'};
const SOC_NAMES={facebook:'Facebook',instagram:'Instagram',tiktok:'TikTok',whatsapp:'WhatsApp',youtube:'YouTube'};
function socialCfg(){const d={facebook:'https://www.facebook.com/Bobsport.ci',instagram:'',tiktok:'',whatsapp:'https://wa.me/2250709691828',youtube:''};return Object.assign(d,(DB&&DB.settings&&DB.settings.social)||{})}
function socials(cls){const c=socialCfg();return `<div class="soc ${cls||''}">${Object.keys(SOCIAL_ICO).filter(k=>/^https?:\/\//.test(c[k]||'')).map(k=>`<a href="${esc(c[k])}" target="_blank" rel="noopener" aria-label="${SOC_NAMES[k]}" title="${SOC_NAMES[k]}"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">${SOCIAL_ICO[k]}</svg></a>`).join('')}</div>`}
function footer(){
 $('#ftr').innerHTML=`<div class="wrap"><div class="g"><div><a class="logo foot" style="padding:0" data-go="home" aria-label="Bob Sport, accueil"><img src="${LOGO.full}" alt="bobsport.ci — C'est la qualité" width="${LOGO.fw}" height="${LOGO.fh}"></a><p style="margin-top:16px;max-width:300px">Vêtements, chaussures, parfums et accessoires de grandes marques pour homme. Boutiques à Angré, Yopougon et Zone 4, Abidjan.</p><div class="pay"><span>Paiement à la livraison</span><span>Mobile Money (à connecter)</span><span>Carte (à connecter)</span></div></div>
 <div><h5>Boutique</h5>${Object.keys(DB.tree).map(c=>`<a data-go="catalog" data-cat="${c}">${c}</a>`).join('')}<a data-go="brands">Marques</a><a data-go="catalog" data-isNew="1" data-title="Nouveautés">Nouveautés</a><a data-go="catalog" data-promo="1" data-title="Promotions">Promotions</a></div>
 <div><h5>Aide</h5><a data-go="track">Suivi de commande</a><a data-go="info" data-page="livraison">Livraison</a><a data-go="info" data-page="retours">Retours</a><a data-go="info" data-page="contact">Contact</a><a data-go="info" data-page="apropos">À propos</a></div>
 <div><h5>Légal</h5><a data-go="info" data-page="cgv">Conditions générales</a><a data-go="info" data-page="confidentialite">Confidentialité</a><a data-go="admin">Administration</a></div>
 <div><h5>Contact</h5><p>Angré · +225 07 88 95 45 21</p><p>Yopougon · +225 07 18 84 69 93</p><p>Zone 4 · +225 05 74 33 33 33</p><p>WhatsApp · +225 07 09 69 18 28</p><a href="https://www.facebook.com/Bobsport.ci" target="_blank" rel="noopener">Facebook · Bob Sport</a></div></div>
 <div class="socbar"><span>Suis Bob Sport</span>${socials()}</div>
 <div class="bot"><span>© ${new Date().getFullYear()} bobsport.ci — Tous droits réservés</span><span>Les marques citées appartiennent à leurs propriétaires respectifs.</span></div></div>`;
}
function cardHTML(p){
 const out=stockOf(p)===0,fav=DB.favs.includes(p.id);
 const hov=p.images.length>1?pimg(p,1):p.images.length?pimg(p,0):art(p.sub,p.colors[0],1);
 return `<div class="card reveal" data-go="product" data-id="${p.id}"><div class="ph"><div class="v1" style="position:absolute;inset:0">${pimg(p,0)}</div><div class="v2" style="position:absolute;inset:0">${hov}</div>
 ${out?'<span class="badge out">Rupture</span>':p.oldPrice?'<span class="badge promo">Promotion</span>':p.isNew?'<span class="badge new">Nouveau</span>':p.best?'<span class="badge best">Meilleure vente</span>':''}
 <button class="fav ${fav?'on':''}" data-act="fav" data-id="${p.id}" aria-label="Favori">${ICON.heart}</button></div>
 <div class="b"><div class="br">${esc(p.brand)}</div><div class="nm">${esc(p.name)}</div><div class="pr">${fmt(p.price)}${p.oldPrice?`<span class="old">${fmt(p.oldPrice)}</span>`:''}</div><div class="cols">${p.colors.map(c=>`<span title="${c}" style="background:${PALETTE[c]||'#999'}"></span>`).join('')}</div></div></div>`;
}
const grid=(l,c3)=>`<div class="pgrid ${c3?'c3':''}">${l.length?l.map(cardHTML).join(''):'<div class="empty">Aucun article ne correspond.</div>'}</div>`;

/* ---------- Pages ---------- */
const P={};
P.home=()=>{
  const nw=DB.products.filter(p=>p.isNew).slice(0,8);
  const shoes=DB.products.filter(p=>p.cat==='Chaussures'&&p.images.length);
  const cat=(img,t,att)=>`<div class="tile reveal" ${att}><img src="${img}" alt="${t}" loading="lazy"><div class="cap"><h3>${t}</h3><span class="btn light sm">Acheter</span></div></div>`;
  const col=(img,k,t,p,att)=>`<div class="tile wide reveal" ${att}><img src="${img}" alt="${t}" loading="lazy"><div class="cap"><span class="eyebrow">${k}</span><h3>${t}</h3><p>${p}</p><span class="btn light sm">Acheter</span></div></div>`;
  return `<section class="hero2" id="hero"><div class="hs" id="hs"><div class="hp"><picture><source media="(max-width:760px)" srcset="img/hero-p.jpg"><img src="img/hero-l.jpg" alt="Mannequin Bob Sport en tenue noire, lunettes de soleil"></picture></div><div class="hc">${P.collection(true)}</div></div><h1 class="hmini">Bob Sport<small>Mode homme</small></h1><div class="btns"><button class="btn" data-go="catalog" data-cat="Vêtements">Vêtements</button><button class="btn" data-go="catalog" data-q="sport">Sport</button></div><div class="hdrag" id="hdrag" role="button" tabindex="0" aria-label="Glisser vers la nouvelle collection" title="Nouvelle collection"><span>›</span><span>›</span><span>›</span></div><button class="hback" data-act="hclose" aria-label="Retour à la photo" title="Retour"><span>‹</span><span>‹</span><span>‹</span></button></section>
  ${promoTomb()}
  <section class="sec"><div class="wrap"><div class="sh"><div><h2>Toutes catégories</h2></div></div><div class="row4">
   ${cat('img/cat-vetements.jpg','Vêtements','data-go="catalog" data-cat="Vêtements"')}${cat('img/cat-chaussures.jpg','Chaussures','data-go="catalog" data-cat="Chaussures"')}${cat('img/cat-accessoires.jpg','Accessoires','data-go="catalog" data-cat="Accessoires"')}
   <div class="tile reveal" data-go="catalog" data-cat="Parfums"><img src="img/cat-parfums.jpg" alt="Parfums" loading="lazy"><div class="cap"><h3>Parfums</h3><span class="btn light sm">Acheter</span></div></div></div></div></section>
  <section class="sec" style="padding-top:0"><div class="wrap"><div class="sh"><div><h2>Indispensables du moment</h2></div><a class="link" data-go="catalog" data-isNew="1" data-title="Nouveautés">Tout voir</a></div><div class="row3">
   ${col('img/col-survet.jpg','Sport & détente','Ensembles survêtement','Coupes larges, bandes contrastées.','data-go="catalog" data-cat="Vêtements" data-sub="Sweats"')}
   ${col('img/col-camo.jpg','Streetwear','Camouflage urbain','Sweats et shorts à motifs, version rue.','data-go="catalog" data-cat="Vêtements" data-sub="Sweats"')}
   ${col('img/col-ete.jpg','Été','Ensembles légers','Chemises et shorts pour la chaleur d\'Abidjan.','data-go="catalog" data-cat="Vêtements" data-sub="Shorts"')}</div></div></section>
  <section class="sec" style="padding-top:0"><div class="wrap"><div class="duo2"><img class="reveal" src="img/duo-1.jpg" alt="Mannequin en survêtement rouge à bandes blanches devant un miroir" loading="lazy"><img class="reveal" src="img/duo-2.jpg" alt="Deux mannequins en survêtement noir et rouge à bandes blanches" loading="lazy"></div>
   <div class="duotx reveal"><span class="eyebrow">Nouvelle sélection</span><h2>Ton style, toute la ville le verra</h2><p>Des pièces qui se portent partout, du quartier à la soirée. Trouve ta tenue et passe-la en boutique ou commande.</p><div class="btns"><button class="btn" data-go="catalog" data-cat="Vêtements">Acheter</button><button class="btn ghost dk" data-go="catalog" data-isNew="1" data-title="Nouveautés">Découvrir</button></div></div></div></section>
  <section class="sec iconic"><div class="wrap"><h2 class="ibig">Tous nos produits</h2><div class="igrid">${[['Chaussures','Sneakers','sneaker','Sneakers'],['Chaussures','Baskets','basket','Baskets'],['Chaussures','Sandales','sandale','Sandales'],['Chaussures','Chaussures de sport','sport','Running & sport'],['Vêtements','T-shirts','tshirt','T-shirts'],['Vêtements','Chemises','chemise','Chemises'],['Vêtements','Sweats','sweat','Sweats'],['Vêtements','Pulls','pull','Pulls'],['Vêtements','Vestes','veste','Vestes'],['Vêtements','Doudounes','doudoune','Doudounes'],['Vêtements','Jeans','jean','Jeans'],['Vêtements','Shorts','short','Shorts'],['Accessoires','Lunettes','lunette','Lunettes'],['Accessoires','Bijoux','bijou','Chaînes & bijoux'],['Parfums','Eaux de parfum','parfum','Eaux de parfum'],['Parfums','Eaux de toilette','toilette','Eaux de toilette']].map(t=>`<a class="ic" data-go="catalog" data-cat="${t[0]}" data-sub="${t[1]}"><span><img src="img/ic/${t[2]}.png" alt="${t[3]}" loading="lazy"></span><b>${t[3]}</b></a>`).join('')}</div></div></section>
  <section class="sec grey"><div class="wrap"><div class="sh"><div><h2>Nos modèles phares</h2></div><span class="shbtns"><button class="shb" data-act="shprev" aria-label="Précédent">‹</button><button class="shb" data-act="shnext" aria-label="Suivant">›</button></span><a class="link" data-go="catalog" data-cat="Chaussures">Toutes les chaussures</a></div><div class="shoes" id="shoes">${shoes.map(p=>`<a class="shoe" data-go="product" data-id="${p.id}"><span><img src="${p.images[0]}" alt="${esc(p.name)}" loading="lazy"></span><small>${esc(p.brand)}</small><b>${esc(p.name)}</b></a>`).join('')}</div></div></section>
  <section class="sec"><div class="wrap"><div class="sh"><div><span class="eyebrow">Fraîchement arrivés</span><h2>Les dernières nouveautés</h2></div><a class="link" data-go="catalog" data-isNew="1" data-title="Nouveautés">Tout voir</a></div>${grid(nw)}</div></section>
  <section class="sec dark"><div class="wrap"><div class="sh"><div><span class="eyebrow">Les marques</span><h2>Les plus grandes signatures</h2></div><a class="link" data-go="brands">Toutes les marques</a></div><div class="brands">${DB.brands.slice(0,10).map(b=>`<a data-go="catalog" data-brand="${esc(b)}">${esc(b)}</a>`).join('')}</div></div></section>
  <section class="sec"><div class="wrap"><div class="sh"><div><h2>Nos boutiques</h2></div></div><div class="shops"><div><h4>Angré</h4><p>+225 07 88 95 45 21</p></div><div><h4>Yopougon</h4><p>+225 07 18 84 69 93</p></div><div><h4>Zone 4</h4><p>+225 05 74 33 33 33</p></div><div><h4>Suis-nous</h4>${socials('dk')}</div></div></div></section>
  <section class="news"><span class="eyebrow">Newsletter</span><h2 style="font-size:48px">Reste dans le style</h2><p style="color:#bbb;margin-top:10px">Nouveautés, promotions et ventes privées, directement dans ta boîte mail.</p><form data-form="news"><input type="email" name="email" placeholder="Ton adresse e-mail" required aria-label="E-mail"><button class="btn gold">S'inscrire</button></form></section>`;
};
/* ---------- Tombola iPhone ---------- */
const tomb=()=>Object.assign({on:true,prize:'iPhone 18',date:'',winners:[]},(DB&&DB.settings&&DB.settings.tombola)||{});
const tombCount=()=>DB.orders.filter(o=>o.tombola&&o.status!=='Annulée').length;
function phoneSVG(){return `<svg class="ph-svg" viewBox="0 0 520 560" role="img" aria-label="Smartphone rouge bordeaux, lot de la tombola">
<defs><linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b3213f"/><stop offset=".55" stop-color="#7d1128"/><stop offset="1" stop-color="#4a0817"/></linearGradient>
<linearGradient id="bd2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d94a63" stop-opacity=".0"/><stop offset=".5" stop-color="#ffb3c1" stop-opacity=".55"/><stop offset="1" stop-color="#d94a63" stop-opacity="0"/></linearGradient>
<linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0710"/><stop offset="1" stop-color="#0c0206"/></linearGradient>
<radialGradient id="lens" cx=".35" cy=".3"><stop offset="0" stop-color="#5b6a86"/><stop offset=".35" stop-color="#1b2233"/><stop offset="1" stop-color="#05070c"/></radialGradient>
<clipPath id="cp"><rect x="40" y="30" width="230" height="480" rx="44"/></clipPath></defs>
<g class="ph-back" transform="translate(190 0) rotate(8 155 270)"><rect x="40" y="30" width="230" height="480" rx="46" fill="#2b0410"/><rect x="46" y="36" width="218" height="468" rx="41" fill="url(#bd)"/>
<g clip-path="url(#cp)" transform="translate(0 0)"><rect class="shine" x="-120" y="20" width="70" height="500" fill="url(#bd2)" transform="rotate(14 155 270)"/></g>
<rect x="64" y="58" width="104" height="112" rx="26" fill="#6b0e24" stroke="#c2465f" stroke-opacity=".45" stroke-width="2"/>
<circle cx="97" cy="92" r="21" fill="#10131c" stroke="#9a9fae" stroke-width="3"/><circle cx="97" cy="92" r="14" fill="url(#lens)"/><circle cx="91" cy="86" r="4" fill="#fff" fill-opacity=".5"/>
<circle cx="97" cy="140" r="21" fill="#10131c" stroke="#9a9fae" stroke-width="3"/><circle cx="97" cy="140" r="14" fill="url(#lens)"/><circle cx="91" cy="134" r="4" fill="#fff" fill-opacity=".5"/>
<circle cx="142" cy="78" r="7" fill="#f6e7b4"/><circle cx="142" cy="108" r="4" fill="#1a0a10"/></g>
<g class="ph-front" transform="translate(30 40) rotate(-7 130 250)"><rect x="40" y="30" width="230" height="480" rx="46" fill="#1a0309"/><rect x="46" y="36" width="218" height="468" rx="41" fill="url(#bd)"/><rect x="56" y="46" width="198" height="448" rx="33" fill="url(#scr)"/>
<rect x="125" y="58" width="60" height="18" rx="9" fill="#000"/>
<text x="155" y="132" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,Arial" font-weight="700" font-size="22" letter-spacing="4" fill="#e09603">TOMBOLA</text>
<text x="155" y="200" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,Arial" font-weight="800" font-size="62" fill="#fff">GAGNE</text>
<text x="155" y="256" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,Arial" font-weight="800" font-size="52" fill="#ff8da1">ton iPhone</text>
<rect x="88" y="300" width="134" height="44" rx="22" fill="#e09603"/><text x="155" y="329" text-anchor="middle" font-family="Inter,Arial" font-weight="700" font-size="16" fill="#111">Participer</text>
<text x="155" y="420" text-anchor="middle" font-family="Inter,Arial" font-size="13" fill="#d8a0ac">1 achat = 1 ticket</text>
<rect x="125" y="478" width="60" height="5" rx="3" fill="#fff" fill-opacity=".6"/></g></svg>`}
function promoTomb(){
 const t=tomb();if(!t.on)return '';
 const n=tombCount();
 return `<section class="tomb" id="tomb"><div class="rays"></div><canvas id="conf" aria-hidden="true"></canvas><div class="wrap tgrid">
 <div class="ttx"><span class="eyebrow">Grande tombola Bob Sport</span><h2>Un <em>${esc(t.prize)}</em><br>à gagner</h2><p>Chaque achat te donne un ticket. Ton nom est enregistré avec ta commande et on tire au sort le gagnant du ${esc(t.prize)} rouge bordeaux.</p>
 <ol class="tsteps"><li><b>1</b>Fais tes achats</li><li><b>2</b>Écris ton nom à la commande</li><li><b>3</b>Ton ticket entre dans le tirage</li></ol>
 <div class="btns"><button class="btn" data-go="catalog" data-isNew="1" data-title="Nouveautés">Je participe</button><a class="link light" data-go="info" data-page="tombola">Règlement</a></div>
 <div class="tcnt">${n?`<span>${n}</span> ticket${n>1?'s':''} déjà en jeu`:'Les premiers tickets sont à prendre'}${t.date?` · tirage le ${esc(new Date(t.date).toLocaleDateString('fr-FR',{day:'numeric',month:'long'}))}`:''}</div></div>
 <div class="tph" id="tph"><div class="glow"></div><img class="ph-svg ph-img" src="img/iphone.webp" alt="iPhone 18 Pro Max rouge bordeaux, lot de la tombola" width="591" height="709"><i class="sp s1"></i><i class="sp s2"></i><i class="sp s3"></i><i class="sp s4"></i><i class="tk k1">TICKET</i><i class="tk k2">TICKET</i><i class="tk k3">TICKET</i></div></div></section>`}
function tombInit(){
 const ph=$('#tph');if(!ph)return;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const sc=ph.querySelector('.ph-svg');
 ph.addEventListener('pointermove',e=>{const r=ph.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;sc.style.transform=`perspective(900px) rotateY(${x*18}deg) rotateX(${-y*14}deg)`});
 ph.addEventListener('pointerleave',()=>sc.style.transform='');
 const cv=$('#conf');if(!cv)return;const ctx=cv.getContext('2d');let W,H,parts=[],raf=0,seen=false;
 const fit=()=>{const r=cv.parentElement.getBoundingClientRect();W=cv.width=r.width;H=cv.height=r.height};fit();
 const cols=['#e09603','#ff8da1','#fff','#b3213f','#f6e7b4'];
 const burst=()=>{for(let i=0;i<70;i++)parts.push({x:W*.68,y:H*.4,vx:(Math.random()-.5)*9,vy:-Math.random()*9-2,g:.22,s:4+Math.random()*5,c:cols[i%5],r:Math.random()*6,vr:(Math.random()-.5)*.4,l:140+Math.random()*60});if(!raf)loop()};
 const loop=()=>{ctx.clearRect(0,0,W,H);parts=parts.filter(p=>p.l>0);parts.forEach(p=>{p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.l--;ctx.save();ctx.globalAlpha=Math.min(1,p.l/40);ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);ctx.restore()});raf=parts.length?requestAnimationFrame(loop):0};
 new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!seen){seen=true;setTimeout(burst,500)}}),{threshold:.35}).observe(cv.parentElement);
 ph.addEventListener('click',burst);window.addEventListener('resize',fit);
}
/* ---------- Nouvelle collection : barre de cintres ---------- */
const COLL=[
 {img:'rail-1-sweat-vert',n:'Sweat à capuche Vert Forêt',p:24000,o:30000,tag:'-20 %',txt:'Molleton épais, coupe oversize. Fait pour durer.',cat:'Vêtements',sub:'Sweats',left:4},
 {img:'rail-2-zip-gris',n:'Sweat zippé Gris Chiné',p:27500,tag:'NOUVEAU',txt:'Zip intégral, capuche doublée, gris chiné.',cat:'Vêtements',sub:'Sweats'},
 {img:'rail-3-tee-noir',n:'T-shirt Noir Oversize',p:12000,tag:'NOUVEAU',txt:'Coton lourd, col côtelé, coupe ample.',cat:'Vêtements',sub:'T-shirts'},
 {img:'rail-4-bomber',n:'Bomber Noir',p:38000,o:47500,tag:'-20 %',txt:'Bombers à bords-côtes, zip métal.',cat:'Vêtements',sub:'Vestes',left:3},
 {img:'rail-5-tee-blanc',n:'T-shirt Écru Oversize',p:12000,tag:'Plus que 3',txt:'Le basique clair qui va avec tout.',cat:'Vêtements',sub:'T-shirts',left:3},
 {img:'rail-6-jean',n:'Veste en Jean Délavé',p:35000,tag:'NOUVEAU',txt:'Denim bleu délavé, boutonnée, coupe droite.',cat:'Vêtements',sub:'Vestes'},
 {img:'rail-7-sweat-beige',n:'Sweat à capuche Sable',p:25000,o:31500,tag:'-20 %',txt:'Teinte sable, molleton brossé, poche kangourou.',cat:'Vêtements',sub:'Sweats',left:5}
];
P.collection=(embed)=>`<section class="coll${embed?' emb':''}">${embed?'':'<div class="wrap"><span class="eyebrow">Nouvelle collection</span><h1>Streetwear<br>premium</h1></div>'}
 <div class="rail" id="rail"><div class="rod"></div><div class="trk" id="rtrk">${COLL.map((c,i)=>`<div class="ri" data-i="${i}"><div class="sw"><img src="img/rail/${c.img}.webp" alt="${esc(c.n)}" ${i<3?'':'loading="lazy"'}><span class="tg${/^-/.test(c.tag)?' pr':c.tag==='NOUVEAU'?' nw':' lf'}"><i></i>${c.tag}</span></div></div>`).join('')}</div>
 <button class="rb prev" data-act="rprev" aria-label="Précédent">‹</button><button class="rb next" data-act="rnext" aria-label="Suivant">›</button></div>
 <div class="wrap rinfo" id="rinfo" aria-live="polite"></div>
 <div class="wrap rdots" id="rdots">${COLL.map((c,i)=>`<button data-act="rgo" data-i="${i}" aria-label="Pièce ${i+1}"></button>`).join('')}</div></section>`;
function heroOpen(on){
 const hs=$('#hs'),h=$('#hero');if(!hs||!h)return;S.hs=!!on;hs.style.transition='';hs.style.transform=on?'translateX(-50%)':'translateX(0)';h.classList.toggle('open',!!on);
  if(on){railShow(S.rail?S.rail.i:2);railAuto(true)}else clearInterval(railAuto.t)
}
function heroInit(){
 const d=$('#hdrag'),hs=$('#hs'),h=$('#hero');if(!d||!hs||!h)return;
 let x0=null,moved=false,W=1;
 d.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false;W=h.clientWidth*.4;try{d.setPointerCapture(e.pointerId)}catch(_){}hs.style.transition='none'});
 d.addEventListener('pointermove',e=>{if(x0===null)return;const dx=Math.max(0,Math.min(W,x0-e.clientX));if(dx>6)moved=true;hs.style.transform=`translateX(${-50*dx/W}%)`});
 d.addEventListener('pointerup',e=>{if(x0===null)return;const dx=Math.max(0,Math.min(W,x0-e.clientX));x0=null;heroOpen(!moved||dx/W>.3)});
 d.addEventListener('pointercancel',()=>{x0=null;heroOpen(false)});
 d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '||e.key==='ArrowRight'){e.preventDefault();heroOpen(true)}});
 let t0=null;const hp=h.querySelector('.hp');
 hp.addEventListener('touchstart',e=>{t0=e.touches[0].clientX},{passive:true});
 hp.addEventListener('touchend',e=>{if(t0===null)return;const dx=e.changedTouches[0].clientX-t0;t0=null;if(dx<-60)heroOpen(true)});
}
function railLive(){return S.route==='collection'||(S.route==='home'&&S.hs)}
function railShow(i,user){
 const R=S.rail;if(!R)return;R.i=(i+COLL.length)%COLL.length;const c=COLL[R.i];
 const trk=$('#rtrk'),rail=$('#rail');if(!trk||!rail)return;
 const items=[...trk.children],it=items[R.i];
 const x=rail.clientWidth/2-(it.offsetLeft+it.offsetWidth/2);trk.style.transform=`translateX(${x}px)`;
 items.forEach((e,k)=>{const d=k-R.i;e.classList.toggle('on',d===0);e.style.setProperty('--d',d);e.classList.remove('sway');if(d===0){void e.offsetWidth;e.classList.add('sway')}});
 $$('#rdots button').forEach((b,k)=>b.classList.toggle('on',k===R.i));
 $('#rinfo').innerHTML=`<div class="ri-in"><h2>${esc(c.n)}</h2><div class="pr">${fmt(c.p)}${c.o?`<span class="old">${fmt(c.o)}</span>`:''}</div><p>${esc(c.txt)}${c.left?` <b class="lf2">Plus que ${c.left} en stock.</b>`:''}</p><div class="btns"><button class="btn" data-go="catalog" data-cat="${c.cat}" data-sub="${c.sub}">Voir la collection</button><button class="btn ghost" data-go="catalog" data-isNew="1" data-title="Nouveautés">Toutes les nouveautés</button></div></div>`;
 if(user)railAuto(true)
}
function railAuto(reset){
 clearInterval(railAuto.t);const R=S.rail;if(!R||!railLive())return;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 railAuto.t=setInterval(()=>{if(!railLive()){clearInterval(railAuto.t);return}if(!R.hold)railShow(R.i+1)},4200)
}
function railInit(){
 clearInterval(railAuto.t);if(S.route!=='collection'&&S.route!=='home'){S.rail=null;return}
 S.rail={i:2,hold:false};railShow(2);
 const rail=$('#rail');let x0=null;
 rail.addEventListener('mouseenter',()=>S.rail.hold=true);rail.addEventListener('mouseleave',()=>S.rail.hold=false);
 rail.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;S.rail.hold=true},{passive:true});
 rail.addEventListener('touchend',e=>{S.rail.hold=false;if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)railShow(S.rail.i+(dx<0?1:-1),true);x0=null});
 rail.addEventListener('click',e=>{const r=e.target.closest('.ri');if(r&&!r.classList.contains('on'))railShow(+r.dataset.i,true)});
 window.addEventListener('keydown',railKey);railAuto();
 setTimeout(()=>railShow(S.rail.i),400);
}
function railKey(e){if(!railLive()||!S.rail)return;if(e.key==='Escape'&&S.route==='home'){heroOpen(false);return}if(e.key==='ArrowRight')railShow(S.rail.i+1,true);if(e.key==='ArrowLeft')railShow(S.rail.i-1,true)}
window.addEventListener('resize',()=>{if((S.route==='collection'||S.route==='home')&&S.rail)railShow(S.rail.i)});
P.categories=()=>`<div class="chead"><div class="wrap"><div class="crumb"><a data-go="home">Accueil</a> / Toutes les catégories</div><h1>Toutes les catégories</h1></div></div><div class="wrap sec">${Object.keys(DB.tree).map(c=>`<div style="margin-bottom:50px"><div class="sh"><h2>${c}</h2><a class="link" data-go="catalog" data-cat="${c}">Tout voir (${DB.products.filter(p=>p.cat===c).length})</a></div><div class="subs">${DB.tree[c].map(s=>`<a data-go="catalog" data-cat="${c}" data-sub="${s}">${s} (${DB.products.filter(p=>p.sub===s).length})</a>`).join('')}</div></div>`).join('')}</div>`;
P.brands=()=>`<div class="chead"><div class="wrap"><div class="crumb"><a data-go="home">Accueil</a> / Marques</div><h1>Les marques</h1><p>Toutes les signatures disponibles en boutique.</p></div></div><div class="wrap sec"><div class="brands" style="grid-template-columns:repeat(4,1fr)">${DB.brands.map(b=>`<a data-go="catalog" data-brand="${esc(b)}" style="flex-direction:column">${esc(b)}<small style="font:12px var(--b);letter-spacing:.1em;margin-top:6px;opacity:.7">${DB.products.filter(p=>p.brand===b).length} articles</small></a>`).join('')}</div></div>`;

/* Catalogue / recherche */
function newF(q){return {cat:q.cat||'',sub:q.sub||'',q:q.q||'',brands:new Set(q.brand?[q.brand]:[]),min:'',max:'',sizes:new Set(),colors:new Set(),avail:false,promo:!!q.promo,isNew:!!q.isNew,best:!!q.best,sort:q.best?'best':q.isNew?'new':q.promo?'promo':'feat',limit:12,hide:false,title:q.title||'',sig:JSON.stringify([q.cat,q.sub,q.q,q.brand,q.promo,q.isNew,q.best])}}
function applyF(F){
 const q=F.q.toLowerCase().trim();
 let a=DB.products.filter(p=>(!F.cat||p.cat===F.cat)&&(!F.sub||p.sub===F.sub)&&(!F.brands.size||F.brands.has(p.brand))
  &&(!q||(p.name+' '+p.brand+' '+p.ref+' '+p.sub+' '+p.cat).toLowerCase().includes(q))
  &&(F.min===''||p.price>=+F.min)&&(F.max===''||p.price<=+F.max)
  &&(!F.sizes.size||p.sizes.some(s=>F.sizes.has(s)&&p.stock[s]>0))&&(!F.colors.size||p.colors.some(c=>F.colors.has(c)))
  &&(!F.avail||stockOf(p)>0)&&(!F.promo||p.oldPrice)&&(!F.isNew||p.isNew)&&(!F.best||p.best));
 const s=F.sort;
 if(s==='lo')a.sort((x,y)=>x.price-y.price);else if(s==='hi')a.sort((x,y)=>y.price-x.price);else if(s==='new')a.sort((x,y)=>(y.isNew-x.isNew)||y.created-x.created);else if(s==='best')a.sort((x,y)=>y.best-x.best);else if(s==='promo')a.sort((x,y)=>(!!y.oldPrice)-(!!x.oldPrice));
 return a;
}
P.catalog=()=>{
 const q=S.params;const sig=JSON.stringify([q.cat,q.sub,q.q,q.brand,q.promo,q.isNew,q.best]);
 if(!S.F||S.F.sig!==sig)S.F=newF(q);
 const F=S.F,list=applyF(F),shown=list.slice(0,F.limit);
 const base=DB.products.filter(p=>(!F.cat||p.cat===F.cat));
 const title=F.q?`Résultats pour « ${esc(F.q)} »`:F.title||F.sub||F.cat||(F.brands.size?[...F.brands][0]:'Tous les produits');
 const sizes=[...new Set(base.flatMap(p=>p.sizes))],colors=[...new Set(base.flatMap(p=>p.colors))];
 const g=(id,t,b,open)=>`<div class="fg ${open?'open':''}"><button data-act="fg">${t}${ICON.chev}</button><div class="bd">${b}</div></div>`;
 const cnt=(fn)=>DB.products.filter(fn).length;
 const aside=`<aside class="filters" id="filters"><div class="fclose" style="justify-content:space-between;align-items:center;margin-bottom:10px"><b class="disp" style="font-size:26px">Filtres</b><button data-act="fclose" class="ib" style="color:#111;font-size:24px">×</button></div>
 ${g('c','Catégorie',(F.cat?DB.tree[F.cat]:Object.keys(DB.tree)).map(x=>`<label class="chk"><input type="radio" name="cs" data-f="${F.cat?'sub':'cat'}" value="${esc(x)}" ${(F.cat?F.sub:F.cat)===x?'checked':''}>${x}</label>`).join('')+`<label class="chk"><input type="radio" name="cs" data-f="${F.cat?'sub':'cat'}" value="" ${!(F.cat?F.sub:F.cat)?'checked':''}>Tout</label>`,true)}
 ${g('m','Marque',DB.brands.map(b=>`<label class="chk"><input type="checkbox" data-f="brands" value="${esc(b)}" ${F.brands.has(b)?'checked':''}>${esc(b)}<small>${cnt(p=>p.brand===b&&(!F.cat||p.cat===F.cat))}</small></label>`).join(''),true)}
 ${g('p','Prix (FCFA)',`<div class="prr"><input type="number" min="0" placeholder="Min" data-f="min" value="${F.min}"><span>–</span><input type="number" min="0" placeholder="Max" data-f="max" value="${F.max}"></div>`)}
 ${g('t','Taille',`<div class="szg">${sizes.map(s=>`<button data-act="fsize" data-v="${esc(s)}" class="${F.sizes.has(s)?'on':''}">${s}</button>`).join('')}</div>`)}
 ${g('k','Couleur',`<div class="clg">${colors.map(c=>`<button data-act="fcolor" data-v="${c}" class="${F.colors.has(c)?'on':''}"><span style="background:${PALETTE[c]||'#999'}"></span>${c}</button>`).join('')}</div>`)}
 ${g('d','Disponibilité',`<label class="chk"><input type="checkbox" data-f="avail" ${F.avail?'checked':''}>En stock uniquement</label>`)}
 ${g('o','Promotion & nouveautés',`<label class="chk"><input type="checkbox" data-f="promo" ${F.promo?'checked':''}>En promotion</label><label class="chk"><input type="checkbox" data-f="isNew" ${F.isNew?'checked':''}>Nouveautés</label>`)}
 <button class="btn full sm fclose" style="margin-top:20px" data-act="fclose">Voir les résultats (${list.length})</button><button class="btn ghost full sm" style="margin-top:10px" data-act="freset">Réinitialiser</button></aside>`;
 const SO=[['feat','En vedette'],['new','Nouveautés'],['lo','Prix croissant'],['hi','Prix décroissant'],['best','Meilleures ventes'],['promo','Promotions']];
 return `<div class="chead"><div class="wrap"><div class="crumb"><a data-go="home">Accueil</a>${F.cat?` / <a data-go="catalog" data-cat="${F.cat}">${F.cat}</a>`:''}${F.sub?` / ${F.sub}`:''}</div><h1>${title}</h1><p>${F.q?'Résultats de recherche : produits, marques, catégories ou références.':F.sub?`Notre sélection ${F.sub.toLowerCase()} des plus grandes marques.`:F.cat?`Toute la collection ${F.cat.toLowerCase()} : des pièces choisies pour l'homme moderne.`:'Explore toute la boutique.'}</p>
 ${F.cat&&!F.q?`<div class="subs">${DB.tree[F.cat].map(s=>`<a data-act="setsub" data-v="${s}" class="${F.sub===s?'on':''}">${s}</a>`).join('')}</div>`:''}</div></div>
 <div class="wrap"><div class="bar"><b style="font-size:16px">${list.length} produit${list.length>1?'s':''}</b><div class="r"><button class="fbtn" data-act="fopen" style="font-weight:600;gap:8px;align-items:center">Filtres</button><button class="fdesk2" data-act="ftoggle" style="font-weight:600;display:flex;gap:8px;align-items:center">${F.hide?'Afficher':'Masquer'} les filtres <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7h10M17 7h4M3 17h4M11 17h10"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg></button><div class="sortbox" id="sortbox"><button data-act="sort" style="font-weight:600;display:flex;gap:6px;align-items:center">Trier par : ${SO.find(s=>s[0]===F.sort)[1]}${ICON.chev}</button><ul>${SO.map(s=>`<li data-act="setsort" data-v="${s[0]}" class="${F.sort===s[0]?'on':''}">${s[1]}</li>`).join('')}</ul></div></div></div>
 <div class="clay ${F.hide?'nof':''}" style="padding-bottom:80px">${aside}<div>${grid(shown,!F.hide)}${list.length>F.limit?`<div style="text-align:center;margin-top:44px"><button class="btn ghost" data-act="more">Voir plus (${list.length-F.limit})</button></div>`:''}</div></div></div>`;
};
P.search=()=>P.catalog();

/* Fiche produit */
P.product=()=>{
 const p=byId(S.params.id);if(!p)return `<div class="page"><h1>Produit introuvable</h1><a class="btn" data-go="home">Accueil</a></div>`;
 if(!S.sel||S.sel.id!==p.id)S.sel={id:p.id,color:p.colors[0],size:'',img:0,qty:1};
 DB.viewed=[p.id,...(DB.viewed||[]).filter(x=>x!==p.id)].slice(0,12);saveDB();
 const s=S.sel,tot=stockOf(p),fav=DB.favs.includes(p.id);
 const imgs=p.images.length?p.images:[0,1,2];
 const th=imgs.map((x,i)=>`<button data-act="pimg" data-v="${i}" class="${s.img===i?'on':''}">${p.images.length?`<img src="${x}" alt="">`:art(p.sub,s.color,i)}</button>`).join('');
 const main=p.images.length?`<img src="${p.images[s.img]}" alt="${esc(p.name)}">`:art(p.sub,s.color,s.img);
 const sizeStock=s.size?p.stock[s.size]:null;
 const av=tot===0?['no','Rupture de stock']:s.size?(sizeStock<=3?['low',`Plus que ${sizeStock} en stock`]:['ok','En stock']):['ok','En stock — choisis une taille'];
 const sim=DB.products.filter(x=>x.id!==p.id&&x.sub===p.sub).slice(0,4),sb=DB.products.filter(x=>x.id!==p.id&&x.brand===p.brand).slice(0,4);
 const guide=['Chaussures'].includes(p.cat)?'Pointure':'Taille';
 return `<div class="wrap"><div class="crumb" style="padding-top:22px"><a data-go="home">Accueil</a> / <a data-go="catalog" data-cat="${p.cat}">${p.cat}</a> / <a data-go="catalog" data-cat="${p.cat}" data-sub="${p.sub}">${p.sub}</a> / ${esc(p.name)}</div>
 <div class="pp"><div class="gal"><div class="thumbs">${th}</div><div class="pmain" id="zoom" data-act="zoom">${main}</div></div>
 <div class="pi"><a class="eyebrow link" data-go="catalog" data-brand="${esc(p.brand)}">${esc(p.brand)}</a><h1>${esc(p.name)}</h1><div class="pr">${fmt(p.price)}${p.oldPrice?`<span class="old">${fmt(p.oldPrice)}</span> <span class="badge promo" style="position:static;display:inline-block;margin-left:8px">-${Math.round(100-p.price/p.oldPrice*100)} %</span>`:''}</div>
 <p style="color:#444;margin-top:16px">${esc(p.desc)}</p><div style="color:var(--grey);font-size:12.5px;margin-top:10px">Réf. ${p.ref}</div>
 <div class="lbl"><span>Couleur : ${s.color}</span></div><div class="pcols">${p.colors.map(c=>`<button data-act="pcolor" data-v="${c}" class="${s.color===c?'on':''}" style="background:${PALETTE[c]||'#999'}" title="${c}"></button>`).join('')}</div>
 <div class="lbl"><span>${guide}</span><a data-act="guide">Guide des tailles</a></div><div class="psz">${p.sizes.map(z=>`<button data-act="psize" data-v="${z}" class="${s.size===z?'on':''}" ${p.stock[z]<=0?'disabled':''}>${z}</button>`).join('')}</div>
 <div class="avail ${av[0]}">● ${av[1]}</div>
 <div style="display:grid;gap:10px;margin-top:24px"><button class="btn full" data-act="add" ${tot===0?'disabled':''}>Ajouter au panier</button><button class="btn gold full" data-act="buy" ${tot===0?'disabled':''}>Acheter maintenant</button><button class="btn ghost full" data-act="fav" data-id="${p.id}">${fav?'Retirer des favoris':'Ajouter aux favoris'}</button></div>
 <div class="acc" style="margin-top:30px"><details open><summary>Description détaillée<span>+</span></summary><p>${esc(p.desc)} Fiche produit à compléter par l'équipe Bob Sport depuis l'administration.</p></details><details><summary>Composition et matières<span>+</span></summary><p>${esc(p.mat)}</p></details><details><summary>Livraison<span>+</span></summary><p>Livraison à Abidjan sous 24 à 72 h. Retrait gratuit en boutique (Angré, Yopougon, Zone 4). Offerte dès ${fmt(DB.settings.freeShip)}.</p></details><details><summary>Retours<span>+</span></summary><p>Échange ou retour sous 7 jours, article neuf, non porté, avec étiquette.</p></details></div></div></div>
 ${sim.length?`<div class="sh"><h2>Produits similaires</h2></div>${grid(sim)}`:''}${sb.length?`<div class="sh" style="margin-top:60px"><h2>Autres articles ${esc(p.brand)}</h2></div>${grid(sb)}`:''}<div style="height:80px"></div></div>`;
};
function sizeGuide(p){
 const G=p.cat==='Chaussures'?[['Pointure EU','39','40','41','42','43','44','45'],['Longueur pied (cm)','24.5','25.5','26','26.5','27.5','28','28.5']]:['Parfums','Accessoires'].includes(p.cat)?null:/Pantalons|Jeans|Shorts/.test(p.sub)?[['Taille','30','32','34','36','38'],['Tour de taille (cm)','76','81','86','91','97']]:[['Taille','S','M','L','XL','XXL'],['Poitrine (cm)','92–96','97–102','103–108','109–116','117–124'],['Taille (cm)','78–82','83–88','89–94','95–102','103–110']];
 return G?`<h3 class="disp" style="font-size:34px;margin-bottom:14px">Guide des tailles</h3><table class="t">${G.map((r,i)=>`<tr>${r.map(c=>i?`<td>${c}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</table><p style="color:var(--grey);font-size:13px;margin-top:12px">Mesures indicatives ; en cas de doute, prends la taille au-dessus.</p>`:`<h3 class="disp" style="font-size:34px">Guide des tailles</h3><p>Pas de guide nécessaire pour cet article.</p>`;
}

/* Favoris */
P.favs=()=>{const l=DB.favs.map(byId).filter(Boolean);return `<div class="chead"><div class="wrap"><h1>Mes favoris</h1><p>${l.length} article${l.length>1?'s':''} enregistré${l.length>1?'s':''}.</p></div></div><div class="wrap sec">${l.length?grid(l):'<div class="empty">Aucun favori pour l\'instant.<br><br><button class="btn" data-go="catalog" data-isNew="1" data-title="Nouveautés">Découvrir les nouveautés</button></div>'}</div>`};

/* Panier */
function cartLines(){return DB.cart.map((i,idx)=>({...i,idx,p:byId(i.pid)})).filter(i=>i.p)}
function totals(code){
 const L=cartLines(),sub=L.reduce((a,i)=>a+i.p.price*i.qty,0);
 const c=(DB.codes||[]).find(x=>x.code===(code||S.code)&&x.active!==false);const disc=c?Math.round(sub*c.pct/100):0;
 const pickup=S.co&&S.co.ship==='pickup',exp=S.co&&S.co.ship==='express';
 const ship=!L.length?0:pickup?0:(sub-disc>=DB.settings.freeShip?0:DB.settings.shipFee)+(exp?2000:0);
 return {sub,disc,ship,total:sub-disc+ship,code:c};
}
P.cart=()=>{
 const L=cartLines(),T=totals();
 if(!L.length)return `<div class="page" style="text-align:center"><h1>Ton panier est vide</h1><p>Découvre les nouveautés et ajoute tes pièces préférées.</p><button class="btn" data-go="catalog" data-isNew="1" data-title="Nouveautés">Voir les nouveautés</button></div>`;
 return `<div class="wrap"><div class="chead" style="background:none;padding:34px 0 10px"><h1>Mon panier</h1></div><div class="cart"><div>${L.map(i=>`<div class="ci"><div class="t" data-go="product" data-id="${i.p.id}" style="cursor:pointer">${pimg(i.p,0,i.color)}</div><div><div class="br" style="font:600 11px var(--b);letter-spacing:.14em;color:var(--grey);text-transform:uppercase">${esc(i.p.brand)}</div><b>${esc(i.p.name)}</b><div style="color:var(--grey);font-size:14px;margin-top:4px">Taille : ${i.size} · Couleur : ${i.color}</div><div class="qty"><button data-act="qty" data-i="${i.idx}" data-d="-1">−</button><span>${i.qty}</span><button data-act="qty" data-i="${i.idx}" data-d="1">+</button></div></div><div style="text-align:right"><b>${fmt(i.p.price*i.qty)}</b><br><a class="link" data-act="rm" data-i="${i.idx}" style="color:var(--grey);font-size:13px;display:inline-block;margin-top:40px">Supprimer</a></div></div>`).join('')}<div style="margin-top:20px"><a class="link" data-go="catalog" data-cat="Vêtements">← Continuer mes achats</a></div></div>${sumBox(T,true)}</div></div>`;
};
function sumBox(T,btn){return `<div class="sum"><h3>Récapitulatif</h3><div class="row"><span>Sous-total</span><span>${fmt(T.sub)}</span></div><div class="row"><span>Réduction${T.code?` (${T.code.code})`:''}</span><span>${T.disc?'− '+fmt(T.disc):'—'}</span></div><div class="row"><span>Livraison</span><span>${T.ship?fmt(T.ship):'Offerte'}</span></div><div class="row t"><span>Total à payer</span><span>${fmt(T.total)}</span></div>${btn?`<div class="code"><input id="codeIn" placeholder="Code promo" value="${esc(S.code||'')}"><button class="btn sm" data-act="code">Appliquer</button></div><button class="btn gold full" data-act="tocheckout">Passer à la commande</button><p style="font-size:12.5px;color:var(--grey);margin-top:12px">Livraison offerte dès ${fmt(DB.settings.freeShip)}.</p>`:''}</div>`}

/* Commande */
const STEPS=['Identification','Livraison','Mode','Récapitulatif','Paiement','Confirmation'];
const COMMUNES=['Cocody','Angré','Yopougon','Marcory (Zone 4)','Plateau','Abobo','Adjamé','Koumassi','Treichville','Port-Bouët','Bingerville'];
P.checkout=()=>{
 const L=cartLines();
 if(!S.co||(!L.length&&S.co.step!==6)){if(!L.length)return P.cart()}
 if(!S.co)S.co={step:1,ship:'std',pay:'cod',info:{}};
 const c=S.co,T=totals();const u=me();
 if(c.step===1&&u&&!c.info.email)Object.assign(c.info,{name:u.name,email:u.email,phone:u.phone});
 const bar=`<div class="steps">${STEPS.map((s,i)=>`<div class="${c.step===i+1?'on':c.step>i+1?'done':''}">${i+1}. ${s}</div>`).join('')}</div>`;
 let body='';
 const f=(id,l,t,ph,ex)=>`<div class="fld"><label for="${id}">${l}</label><input id="${id}" name="${id}" type="${t||'text'}" value="${esc(c.info[id]||'')}" ${ph?`placeholder="${ph}"`:''} ${ex||''}></div>`;
 if(c.step===1)body=`<h2 style="font-size:38px;margin-bottom:18px">Identification</h2>${u?`<p>Connecté en tant que <b>${esc(u.name)}</b>.</p>`:`<p style="margin-bottom:16px">Commande en invité ou <a class="link" data-go="auth" data-then="checkout">connecte-toi</a>.</p>`}<form class="form" data-form="co1">${f('name','Nom complet')}<div class="f2">${f('email','E-mail','email')}${f('phone','Téléphone','tel','07 00 00 00 00')}</div>${tomb().on?`<label class="chk tchk"><input type="checkbox" name="tombola" ${c.info.tombola===false?'':'checked'}><span>Je participe à la tombola <b>${esc(tomb().prize)}</b> avec ce nom (<a class="link" data-go="info" data-page="tombola">règlement</a>).</span></label>`:''}<div class="err" id="err"></div><button class="btn full">Continuer</button></form>`;
 if(c.step===2)body=`<h2 style="font-size:38px;margin-bottom:18px">Informations de livraison</h2><form class="form" data-form="co2"><div class="fld"><label>Commune</label><select name="commune">${COMMUNES.map(x=>`<option ${c.info.commune===x?'selected':''}>${x}</option>`).join('')}</select></div>${f('addr','Adresse / repère précis','text','Quartier, rue, immeuble…')}<div class="fld"><label>Instructions (facultatif)</label><textarea name="note" rows="2">${esc(c.info.note||'')}</textarea></div><div class="err" id="err"></div><div class="f2"><button type="button" class="btn ghost" data-act="costep" data-v="1">Retour</button><button class="btn">Continuer</button></div></form>`;
 if(c.step===3){const free=T.sub-T.disc>=DB.settings.freeShip;const O=[['std','Livraison standard Abidjan','24 à 72 h',free?0:DB.settings.shipFee],['express','Livraison express',free?'Sous 24 h · supplément de 2 000 FCFA':'Sous 24 h · standard + 2 000 FCFA',(free?0:DB.settings.shipFee)+2000],['pickup','Retrait en boutique','Angré · Yopougon · Zone 4',0]];body=`<h2 style="font-size:38px;margin-bottom:18px">Mode de livraison</h2>${O.map(o=>`<div class="opt ${c.ship===o[0]?'on':''}" data-act="ship" data-v="${o[0]}"><div><b>${o[1]}</b><small>${o[2]}</small></div><b>${o[3]?fmt(o[3]):'Gratuit'}</b></div>`).join('')}<p style="font-size:13px;color:var(--grey)">Livraison offerte dès ${fmt(DB.settings.freeShip)} (hors express).</p><div class="f2" style="margin-top:16px"><button class="btn ghost" data-act="costep" data-v="2">Retour</button><button class="btn" data-act="costep" data-v="4">Continuer</button></div>`}
 if(c.step===4)body=`<h2 style="font-size:38px;margin-bottom:18px">Récapitulatif</h2><div class="panel"><p><b>${esc(c.info.name)}</b> · ${esc(c.info.phone)} · ${esc(c.info.email)}</p><p style="margin-top:6px">${c.ship==='pickup'?'Retrait en boutique':esc(c.info.addr)+', '+esc(c.info.commune)}</p><p style="margin-top:6px;color:var(--grey)">${c.ship==='std'?'Livraison standard':c.ship==='express'?'Livraison express':'Retrait en boutique'}</p></div>${L.map(i=>`<div class="row"><span>${i.qty} × ${esc(i.p.name)} (${i.size}, ${i.color})</span><span>${fmt(i.p.price*i.qty)}</span></div>`).join('')}<div class="f2" style="margin-top:20px"><button class="btn ghost" data-act="costep" data-v="3">Retour</button><button class="btn" data-act="costep" data-v="5">Passer au paiement</button></div>`;
 if(c.step===5)body=`<h2 style="font-size:38px;margin-bottom:18px">Paiement</h2><div class="opt on" data-act="pay" data-v="cod"><div><b>Paiement à la livraison / en boutique</b><small>Tu paies en espèces ou Mobile Money au livreur. Disponible maintenant.</small></div></div><div class="opt dis"><div><b>Mobile Money (Wave, Orange, MTN, Moov)</b><small>Non connecté : à brancher sur un prestataire de paiement sécurisé avant la mise en production.</small></div></div><div class="opt dis"><div><b>Carte bancaire</b><small>Non connecté : à brancher sur un prestataire de paiement sécurisé avant la mise en production.</small></div></div><div class="f2" style="margin-top:16px"><button class="btn ghost" data-act="costep" data-v="4">Retour</button><button class="btn gold" data-act="placeorder">Confirmer la commande · ${fmt(T.total)}</button></div>`;
 if(c.step===6){const o=DB.orders.find(x=>x.no===c.no);return `<div class="page" style="text-align:center"><div style="font-size:60px;color:var(--gold)">✓</div><h1>Merci pour ta commande !</h1><p>Commande <b>${c.no}</b> enregistrée. Montant à régler à la livraison : <b>${fmt(o?o.total:0)}</b>.</p><p>Nous te contacterons au ${esc(c.info.phone)} pour la confirmer.</p><div style="display:flex;gap:12px;justify-content:center;margin-top:20px;flex-wrap:wrap"><button class="btn" data-go="track" data-no="${c.no}">Suivre ma commande</button><button class="btn ghost" data-go="home">Retour à l'accueil</button></div></div>`}
 return `<div class="wrap" style="padding-top:30px;padding-bottom:80px"><div class="cart" style="padding-top:0"><div>${bar}${body}</div>${sumBox(T,false)}</div></div>`;
};

/* Auth / compte */
P.auth=()=>{const tab=S.params.tab||'login';return `<div class="wrap"><div class="auth"><h1>${tab==='login'?'Connexion':'Créer un compte'}</h1><div class="tabs"><a data-act="authtab" data-v="login" class="${tab==='login'?'on':''}">Connexion</a><a data-act="authtab" data-v="register" class="${tab==='register'?'on':''}">Inscription</a></div>
 <form class="form" data-form="${tab}">${tab==='register'?`<div class="fld"><label>Nom complet</label><input name="name" required></div><div class="fld"><label>Téléphone</label><input name="phone" type="tel" required></div>`:''}<div class="fld"><label>E-mail</label><input name="email" type="email" required autocomplete="email"></div><div class="fld"><label>Mot de passe${tab==='register'?' (8 caractères minimum)':''}</label><input name="password" type="password" required minlength="${tab==='register'?8:1}" autocomplete="${tab==='register'?'new-password':'current-password'}"></div><div class="err" id="err"></div><button class="btn full">${tab==='login'?'Se connecter':'Créer mon compte'}</button></form><p style="font-size:12.5px;color:var(--grey);margin-top:18px">Les comptes sont enregistrés dans ce navigateur (version de démonstration). Une base de données serveur est nécessaire pour la mise en production.</p></div></div>`};
P.account=()=>{
 const u=me();if(!u)return P.auth();
 const t=S.acct,orders=DB.orders.filter(o=>o.userId===u.id||(o.guest&&o.guest.email===u.email)).sort((a,b)=>b.created-a.created);
 const M=[['profile','Mon profil'],['orders','Mes commandes'],['track','Suivi de commande'],['favs','Mes favoris'],['addr','Mes adresses'],['hist','Historique']];
 let b='';
 if(t==='profile')b=`<h2 class="disp" style="font-size:38px;margin-bottom:18px">Mon profil</h2><form class="form" data-form="profile" style="max-width:520px"><div class="fld"><label>Nom</label><input name="name" value="${esc(u.name)}" required></div><div class="fld"><label>Téléphone</label><input name="phone" value="${esc(u.phone)}" required></div><div class="fld"><label>E-mail</label><input value="${esc(u.email)}" disabled></div><div class="fld"><label>Nouveau mot de passe (laisser vide pour ne pas changer)</label><input name="password" type="password" minlength="8"></div><div class="err" id="err"></div><button class="btn">Enregistrer</button></form><button class="btn ghost sm" style="margin-top:24px" data-act="logout">Se déconnecter</button>`;
 if(t==='orders')b=`<h2 class="disp" style="font-size:38px;margin-bottom:18px">Mes commandes</h2>${orders.length?orders.map(o=>`<div class="ord"><div class="h"><b>${o.no}</b><span>${new Date(o.created).toLocaleDateString('fr-FR')}</span>${pill(o.status)}<b>${fmt(o.total)}</b></div>${o.items.map(i=>`<div style="color:#555;font-size:14px">${i.qty} × ${esc(i.name)} (${i.size}, ${i.color})</div>`).join('')}<button class="btn ghost sm" style="margin-top:12px" data-go="track" data-no="${o.no}">Suivre</button></div>`).join(''):'<p>Aucune commande pour l\'instant.</p>'}`;
 if(t==='track')b=`<h2 class="disp" style="font-size:38px;margin-bottom:18px">Suivi de commande</h2>${orders.length?orders.map(o=>trackBox(o)).join(''):'<p>Aucune commande à suivre.</p>'}`;
 if(t==='favs'){const l=DB.favs.map(byId).filter(Boolean);b=`<h2 class="disp" style="font-size:38px;margin-bottom:18px">Mes favoris</h2>${grid(l,true)}`}
 if(t==='addr')b=`<h2 class="disp" style="font-size:38px;margin-bottom:18px">Mes adresses</h2>${(u.addrs||[]).map((a,i)=>`<div class="ord" style="display:flex;justify-content:space-between"><span>${esc(a.addr)}, ${esc(a.commune)}</span><a class="link" data-act="deladdr" data-i="${i}">Supprimer</a></div>`).join('')||'<p style="margin-bottom:14px">Aucune adresse enregistrée.</p>'}<form class="form" data-form="addr" style="max-width:520px;margin-top:14px"><div class="fld"><label>Commune</label><select name="commune">${COMMUNES.map(x=>`<option>${x}</option>`).join('')}</select></div><div class="fld"><label>Adresse</label><input name="addr" required></div><button class="btn">Ajouter l'adresse</button></form>`;
 if(t==='hist'){const v=(DB.viewed||[]).map(byId).filter(Boolean).slice(0,8);b=`<h2 class="disp" style="font-size:38px;margin-bottom:18px">Historique</h2><h3 class="disp" style="font-size:26px;margin-bottom:10px">Récemment consultés</h3>${grid(v,true)}<h3 class="disp" style="font-size:26px;margin:30px 0 10px">Activité des commandes</h3>${orders.flatMap(o=>o.history.map(h=>({o:o.no,...h}))).sort((a,b)=>b.t-a.t).map(h=>`<div class="row" style="border-bottom:1px solid var(--line)"><span>${h.o} — ${h.s}</span><span>${new Date(h.t).toLocaleString('fr-FR')}</span></div>`).join('')||'<p>Aucune activité.</p>'}`}
 return `<div class="wrap"><div class="chead" style="background:none;padding:30px 0 0"><h1>Bonjour, ${esc(u.name.split(' ')[0])}</h1></div><div class="acct"><div class="side">${M.map(m=>`<a data-act="atab" data-v="${m[0]}" class="${t===m[0]?'on':''}">${m[1]}</a>`).join('')}</div><div>${b}</div></div></div>`;
};
function trackBox(o){
 const idx=ST.indexOf(o.status);
 return `<div class="ord"><div class="h"><b>${o.no}</b><span>${new Date(o.created).toLocaleDateString('fr-FR')}</span>${pill(o.status)}<b>${fmt(o.total)}</b></div>${o.status==='Annulée'?'<p style="color:var(--red)">Cette commande a été annulée.</p>':`<div class="tl">${ST.map((s,i)=>`<div class="${i<=idx?'done':''}">${s}</div>`).join('')}</div>`}${o.items.map(i=>`<div style="color:#555;font-size:14px">${i.qty} × ${esc(i.name)} (${i.size}, ${i.color})</div>`).join('')}<div style="margin-top:10px;font-size:13px;color:var(--grey)">${o.history.slice().reverse().map(h=>`${new Date(h.t).toLocaleString('fr-FR')} — ${h.s}`).join('<br>')}</div></div>`;
}
P.track=()=>{
 const no=S.params.no||'';const o=no&&DB.orders.find(x=>x.no.toLowerCase()===no.trim().toLowerCase());
 const ok=o&&(me()&&(o.userId===me().id)||S.trackOk===o.no||(S.params.v&&S.params.v===o.no));
 return `<div class="wrap"><div class="auth" style="max-width:640px"><h1>Suivi de commande</h1><form class="form" data-form="track"><div class="fld"><label>Numéro de commande</label><input name="no" value="${esc(no)}" placeholder="BS-1001" required></div><div class="fld"><label>Téléphone ou e-mail utilisé à la commande</label><input name="who" required></div><div class="err" id="err">${S.trackErr||''}</div><button class="btn">Suivre</button></form>${S.trackOrder?`<div style="margin-top:30px">${trackBox(S.trackOrder)}</div>`:''}</div></div>`;
};
const INFO={
 tombola:['Règlement de la tombola',`<p><b>Lot :</b> 1 smartphone {{PRIZE}} rouge bordeaux.</p><p><b>Participation :</b> chaque commande validée donne un ticket, au nom indiqué lors de la commande, si la case « Je participe » est cochée. Une commande annulée ne compte pas.</p><p><b>Tirage :</b> effectué au hasard parmi les tickets valides, à la date annoncée sur le site. Le gagnant est contacté par téléphone et par e-mail.</p><p><b>Données :</b> le nom et les coordonnées servent uniquement à la commande et au tirage.</p><p style="color:var(--grey);font-size:13px">Texte provisoire : le règlement officiel et l'autorisation de la loterie doivent être validés avant le lancement.</p>`],
 contact:['Contact',`<p>Une question sur une commande, un produit ou une boutique ? Écris-nous ou passe en magasin.</p><p><b>Angré</b> : +225 07 88 95 45 21<br><b>Yopougon</b> : +225 07 18 84 69 93<br><b>Zone 4</b> : +225 05 74 33 33 33<br><b>WhatsApp</b> : +225 07 09 69 18 28</p><form class="form" data-form="contact" style="margin-top:24px"><div class="f2"><div class="fld"><label>Nom</label><input name="name" required></div><div class="fld"><label>Téléphone ou e-mail</label><input name="who" required></div></div><div class="fld"><label>Message</label><textarea name="msg" rows="5" required></textarea></div><button class="btn">Envoyer</button></form>`],
 livraison:['Livraison',`<h3>Zones et délais</h3><p>Livraison à Abidjan et environs sous 24 à 72 h après confirmation de la commande. L'option express livre sous 24 h.</p><h3>Frais</h3><p>Frais standard réglables dans l'administration ; offerts au-dessus du seuil indiqué au panier. Retrait gratuit à Angré, Yopougon et Zone 4.</p><h3>Paiement</h3><p>Paiement à la livraison ou en boutique. Les paiements en ligne seront activés après connexion à un prestataire sécurisé.</p>`],
 retours:['Retours',`<p>Tu disposes de 7 jours après réception pour demander un échange ou un retour, sur article neuf, non porté, non lavé, avec étiquettes et emballage d'origine. Les parfums ouverts ne sont ni repris ni échangés.</p><p>Contacte la boutique avec ton numéro de commande pour organiser le retour.</p>`],
 cgv:['Conditions générales',`<p>Texte provisoire à faire valider par le propriétaire de la boutique avant publication : objet, prix en FCFA TTC, commande, paiement, livraison, retours, garanties, droit applicable (Côte d'Ivoire).</p>`],
 confidentialite:['Confidentialité',`<p>Texte provisoire à faire valider avant publication. Les données saisies (nom, téléphone, e-mail, adresse) servent uniquement au traitement des commandes et à la relation client. Elles ne sont pas revendues.</p>`],
 apropos:['À propos',`<p><b>Bob Sport — C'est la qualité.</b> Vêtements, chaussures et accessoires de grandes marques, avec trois boutiques à Abidjan : Angré, Yopougon et Zone 4. Style soigné, qualité premium, confort absolu, tendance assurée.</p>`]
};
P.info=()=>{const i=INFO[S.params.page]||INFO.contact;return `<div class="page"><div class="crumb"><a data-go="home">Accueil</a> / ${i[0]}</div><h1>${i[0]}</h1>${i[1].replace(/\{\{PRIZE\}\}/g,esc(tomb().prize))}</div>`};

/* ---------- Rendu ---------- */
function render(){
 header();footer();
 const fn=P[S.route]||P.home;$('#view').innerHTML=fn();
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
 $$('.reveal').forEach(el=>io.observe(el));
 $('#view').style.animation='none';void $('#view').offsetWidth;$('#view').style.animation='';
 S.hs=false;if(S.route==='collection'||S.route==='home')railInit();if(S.route==='home'){tombInit();heroInit()}else if(S.route!=='collection')clearInterval(railAuto.t);
 document.body.dataset.route=S.route;document.title='Bob Sport — '+({collection:'Nouvelle collection',home:'Mode homme',catalog:'Catalogue',product:'Produit',cart:'Panier',checkout:'Commande',auth:'Compte',account:'Mon compte',favs:'Favoris',track:'Suivi',admin:'Administration'}[S.route]||'Boutique');
}
function refreshCounts(bump){const n=DB.cart.reduce((a,i)=>a+i.qty,0);const c=$('#cartN'),f=$('#favN');if(c){c.textContent=n||'';if(bump){c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump')}}if(f)f.textContent=DB.favs.length||''}
function openSearch(){$('#search').classList.add('on');$('#scrim').classList.remove('on');setTimeout(()=>$('#sq').focus(),300);suggest('')}
function suggest(v){
 const q=v.toLowerCase().trim();let h='';
 if(!q){h=`<div class="sug"><h4>Suggestions populaires</h4>${['Air Force','Polo','Parfum','Montre','Sneakers'].map(x=>`<a data-act="dosearch" data-v="${x}">${x}</a>`).join('')}</div>`}
 else{
  const ps=DB.products.filter(p=>(p.name+' '+p.brand+' '+p.ref).toLowerCase().includes(q)).slice(0,6);
  const bs=DB.brands.filter(b=>b.toLowerCase().includes(q)).slice(0,4);
  const cs=[...Object.keys(DB.tree),...Object.values(DB.tree).flat()].filter(c=>c.toLowerCase().includes(q)).slice(0,4);
  h=`<div class="sug">${bs.length?`<h4>Marques</h4>${bs.map(b=>`<a data-go="catalog" data-brand="${esc(b)}">${esc(b)}</a>`).join('')}`:''}${cs.length?`<h4>Catégories</h4>${cs.map(c=>`<a data-act="dosearch" data-v="${esc(c)}">${esc(c)}</a>`).join('')}`:''}<h4>Produits</h4>${ps.map(p=>`<a data-go="product" data-id="${p.id}"><span class="t">${pimg(p,0)}</span><span><b>${esc(p.name)}</b><br><small>${esc(p.brand)} · ${fmt(p.price)} · ${p.ref}</small></span></a>`).join('')||'<p style="color:var(--grey)">Aucun produit trouvé.</p>'}${ps.length?`<a data-act="dosearch" data-v="${esc(v)}" style="font-weight:600">Voir tous les résultats →</a>`:''}</div>`}
 $('#sres').innerHTML=h;
}
function cartAdd(p,color,size,qty){
 const ex=DB.cart.find(i=>i.pid===p.id&&i.color===color&&i.size===size);
 const have=ex?ex.qty:0;if(have+qty>p.stock[size]){toast('Stock insuffisant pour cette taille');return false}
 if(ex)ex.qty+=qty;else DB.cart.push({pid:p.id,color,size,qty});saveDB();refreshCounts(true);return true;
}
async function formSubmit(form){
 const t=form.dataset.form,fd=Object.fromEntries(new FormData(form)),err=m=>{const e=$('#err',form);if(e)e.textContent=m;return false};
 if(t==='news'){DB.newsletter.push({email:fd.email,t:Date.now()});saveDB();form.reset();toast('Merci ! Tu es inscrit à la newsletter.');return}
 if(t==='contact'){DB.messages=DB.messages||[];DB.messages.push({...fd,t:Date.now()});saveDB();form.reset();toast('Message enregistré. La boutique te répondra.');return}
 if(t==='register'){if(DB.users.some(u=>u.email===fd.email.toLowerCase()))return err('Un compte existe déjà avec cet e-mail.');if(fd.password.length<8)return err('Mot de passe : 8 caractères minimum.');const salt=uid(),u={id:uid(),name:fd.name,email:fd.email.toLowerCase(),phone:fd.phone,salt,hash:await sha(salt+fd.password),addrs:[],created:Date.now()};DB.users.push(u);DB.session=u.id;saveDB();toast('Compte créé. Bienvenue !');go(S.params.then||'account',{},true);return}
 if(t==='login'){const u=DB.users.find(x=>x.email===fd.email.toLowerCase());if(!u||u.hash!==await sha(u.salt+fd.password))return err('E-mail ou mot de passe incorrect.');DB.session=u.id;saveDB();go(S.params.then||'account',{},true);return}
 if(t==='profile'){const u=me();u.name=fd.name;u.phone=fd.phone;if(fd.password){if(fd.password.length<8)return err('Mot de passe : 8 caractères minimum.');u.salt=uid();u.hash=await sha(u.salt+fd.password)}saveDB();toast('Profil enregistré');render();return}
 if(t==='addr'){const u=me();u.addrs=u.addrs||[];u.addrs.push({addr:fd.addr,commune:fd.commune});saveDB();render();return}
 if(t==='co1'){if(!fd.name.trim()||!/^\S+@\S+\.\S+$/.test(fd.email)||fd.phone.replace(/\D/g,'').length<8)return err('Renseigne un nom, un e-mail valide et un téléphone (8 chiffres minimum).');Object.assign(S.co.info,fd,{tombola:fd.tombola==='on'});S.co.step=2;render();return}
 if(t==='co2'){if(fd.addr.trim().length<4)return err('Indique une adresse ou un repère précis.');Object.assign(S.co.info,fd);S.co.step=3;render();return}
 if(t==='track'){const o=DB.orders.find(x=>x.no.toLowerCase()===fd.no.trim().toLowerCase());const w=fd.who.trim().toLowerCase().replace(/\s/g,'');S.params.no=fd.no;if(!o||!(o.guest.email.toLowerCase()===w||o.guest.phone.replace(/\s/g,'')===w)){S.trackOrder=null;S.trackErr='Aucune commande ne correspond à ces informations.'}else{S.trackOrder=o;S.trackErr=''}render();return}
}
function placeOrder(){
 const L=cartLines(),c=S.co,T=totals();
 for(const i of L)if(i.qty>i.p.stock[i.size]){toast(`Stock insuffisant : ${i.p.name} (${i.size})`);return}
 const u=me(),no='BS-'+(++DB.seq);
 L.forEach(i=>i.p.stock[i.size]-=i.qty);
 DB.orders.push({no,userId:u?u.id:null,guest:{name:c.info.name,email:c.info.email,phone:c.info.phone},addr:c.ship==='pickup'?'Retrait en boutique':c.info.addr+', '+c.info.commune,note:c.info.note||'',ship:c.ship,pay:'Paiement à la livraison',items:L.map(i=>({pid:i.pid,name:i.p.name,brand:i.p.brand,color:i.color,size:i.size,qty:i.qty,price:i.p.price})),sub:T.sub,disc:T.disc,shipFee:T.ship,total:T.total,code:T.code?T.code.code:'',status:'En attente',history:[{s:'En attente',t:Date.now()}],tombola:!!(tomb().on&&c.info.tombola!==false),created:Date.now()});
 DB.cart=[];saveDB();c.step=6;c.no=no;S.code='';refreshCounts();render();window.scrollTo(0,0);
}
/* ---------- Événements ---------- */
document.addEventListener('click',e=>{
 const t=e.target;
 if(!t.closest('#sortbox')){const sb=$('#sortbox');if(sb)sb.classList.remove('open')}
 const a=t.closest('[data-act]');
 if(a){const act=a.dataset.act,v=a.dataset.v;
  if(act==='fav'){e.stopPropagation();const id=a.dataset.id;const i=DB.favs.indexOf(id);i>=0?DB.favs.splice(i,1):DB.favs.push(id);saveDB();if(S.route==='favs'||S.route==='product'||S.route==='account')render();else{$$('.fav[data-id="'+id+'"]').forEach(b=>b.classList.toggle('on',DB.favs.includes(id)))}refreshCounts(true);return}
  if(act==='shnext'||act==='shprev'){const e=$('#shoes');if(e)e.scrollBy({left:(act==='shnext'?1:-1)*e.clientWidth*.8,behavior:'smooth'});return}
  if(act==='hclose'){heroOpen(false);return}if(act==='rnext'){railShow(S.rail.i+1,true);return}if(act==='rprev'){railShow(S.rail.i-1,true);return}if(act==='rgo'){railShow(+a.dataset.i,true);return}
  if(act==='menu'){$('#drawer').classList.add('on');$('#scrim').classList.add('on');return}
  if(act==='search'){openSearch();return}
  if(act==='closesearch'){closeAll();return}
  if(act==='dosearch'){go('catalog',{q:v});return}
  if(act==='fg'){a.parentElement.classList.toggle('open');return}
  if(act==='fopen'){$('#filters').classList.add('on');$('#scrim').classList.add('on');return}
  if(act==='fclose'){$('#filters').classList.remove('on');$('#scrim').classList.remove('on');return}
  if(act==='ftoggle'){S.F.hide=!S.F.hide;render();return}
  if(act==='sort'){$('#sortbox').classList.toggle('open');return}
  if(act==='setsort'){S.F.sort=v;render();return}
  if(act==='setsub'){S.F.sub=S.F.sub===v?'':v;S.F.limit=12;S.params.sub=S.F.sub;S.F.sig=JSON.stringify([S.params.cat,S.F.sub,S.params.q,S.params.brand,S.params.promo,S.params.isNew,S.params.best]);render();return}
  if(act==='fsize'||act==='fcolor'){const set=act==='fsize'?S.F.sizes:S.F.colors;set.has(v)?set.delete(v):set.add(v);S.F.limit=12;keepFilters();return}
  if(act==='freset'){const F=newF({cat:S.F.cat,q:S.F.q});F.sig=S.F.sig;S.F=F;render();return}
  if(act==='more'){S.F.limit+=12;render();return}
  if(act==='pimg'){S.sel.img=+v;render();return}
  if(act==='pcolor'){S.sel.color=v;render();return}
  if(act==='psize'){S.sel.size=v;render();return}
  if(act==='zoom'){a.classList.toggle('z');return}
  if(act==='guide'){const p=byId(S.sel.id);$('#mbody').innerHTML=sizeGuide(p);$('#modal').classList.add('on');return}
  if(act==='add'||act==='buy'){const p=byId(S.sel.id);if(!S.sel.size){toast('Choisis d\'abord une taille');return}if(cartAdd(p,S.sel.color,S.sel.size,1)){if(act==='buy'){S.co=null;go('checkout',{})}else toast('Ajouté au panier',p)}return}
  if(act==='qty'){const i=DB.cart[+a.dataset.i],p=byId(i.pid),n=i.qty+ +a.dataset.d;if(n<1)return;if(n>p.stock[i.size]){toast('Stock maximum atteint');return}i.qty=n;saveDB();refreshCounts();render();return}
  if(act==='rm'){DB.cart.splice(+a.dataset.i,1);saveDB();refreshCounts();render();return}
  if(act==='code'){const c=$('#codeIn').value.trim().toUpperCase();const ok=(DB.codes||[]).find(x=>x.code===c&&x.active!==false);S.code=ok?c:'';toast(ok?`Code ${c} appliqué (−${ok.pct} %)`:'Code invalide');render();return}
  if(act==='tocheckout'){S.co=null;go('checkout',{});return}
  if(act==='costep'){S.co.step=+v;render();window.scrollTo(0,0);return}
  if(act==='ship'){S.co.ship=v;render();return}
  if(act==='placeorder'){placeOrder();return}
  if(act==='authtab'){S.params.tab=v;render();return}
  if(act==='atab'){S.acct=v;render();return}
  if(act==='logout'){DB.session=null;saveDB();go('home',{},true);return}
  if(act==='deladdr'){me().addrs.splice(+a.dataset.i,1);saveDB();render();return}
  if(act==='mclose'){closeAll();return}
  if(window.ADM&&ADM.click(a,e))return;
 }
 const g=t.closest('[data-go]');
 if(g){e.preventDefault();const p={...g.dataset};delete p.go;if(p.isnew)p.isNew=p.isnew;if(g.dataset.go==='account'&&p.tab)S.acct=p.tab;S.trackOrder=null;S.trackErr='';if(g.dataset.go==='track'&&p.no){const o=DB.orders.find(x=>x.no===p.no);if(o&&(S.co&&S.co.no===o.no||me()&&o.userId===me().id)){S.trackOrder=o}}go(g.dataset.go,p);return}
 if(t.id==='scrim'||t.id==='modal'){closeAll()}
});
function keepFilters(){const y=window.scrollY,af=$('#filters')&&$('#filters').classList.contains('on'),fs=$$('.fg.open').map(x=>$('button',x).textContent.trim());render();window.scrollTo(0,y);$$('.fg').forEach(x=>{if(fs.includes($('button',x).textContent.trim()))x.classList.add('open')});if(af){$('#filters').classList.add('on');$('#scrim').classList.add('on')}}
document.addEventListener('change',e=>{
 const f=e.target.dataset.f;if(f&&S.F){const v=e.target.value;
  if(f==='brands'){e.target.checked?S.F.brands.add(v):S.F.brands.delete(v)}
  else if(f==='cat'){S.F.cat=v;S.F.sub='';S.params.cat=v;S.params.sub='';S.F.sig=JSON.stringify([v,'',S.params.q,S.params.brand,S.params.promo,S.params.isNew,S.params.best])}
  else if(f==='sub'){S.F.sub=v;S.params.sub=v;S.F.sig=JSON.stringify([S.F.cat,v,S.params.q,S.params.brand,S.params.promo,S.params.isNew,S.params.best])}
  else if(f==='min'||f==='max'){S.F[f]=v}
  else S.F[f]=e.target.checked;
  S.F.limit=12;keepFilters();return}
 if(window.ADM&&ADM.change)ADM.change(e);
});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-form]');if(f){e.preventDefault();formSubmit(f)}else if(window.ADM&&ADM.submit)ADM.submit(e)});
document.addEventListener('input',e=>{if(e.target.id==='sq')suggest(e.target.value);if(window.ADM&&ADM.input)ADM.input(e)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll();if(e.key==='Enter'&&e.target.id==='sq'&&e.target.value.trim()){e.preventDefault();go('catalog',{q:e.target.value.trim()})}});
document.addEventListener('mousemove',e=>{const z=e.target.closest&&e.target.closest('.pmain.z');if(z){const r=z.getBoundingClientRect();z.firstElementChild.style.transformOrigin=((e.clientX-r.left)/r.width*100)+'% '+((e.clientY-r.top)/r.height*100)+'%'}});
initDB();DB.codes=DB.codes||[];DB.messages=DB.messages||[];render();
