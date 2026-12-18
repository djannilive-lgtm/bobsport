/* Couche données : stockage local du navigateur (à remplacer par une API + base SQL en production, voir README dans l'admin). */
const KEY='bobsport.shop.v1';
const TREE={Vêtements:['T-shirts','Chemises','Sweats','Pulls','Vestes','Doudounes','Jeans','Shorts'],Chaussures:['Sneakers','Baskets','Sandales','Chaussures de sport'],Parfums:['Eaux de parfum','Eaux de toilette'],Accessoires:['Lunettes','Bijoux']};
const SLUG={Vêtements:'vetements',Chaussures:'chaussures',Parfums:'parfums',Accessoires:'accessoires'};
const SIZESET=sub=>{const g=Object.keys(TREE).find(k=>TREE[k].includes(sub));
 if(g==='Chaussures')return ['39','40','41','42','43','44','45'];
 if(g==='Parfums')return sub==='Coffrets'?['Coffret']:['50 ml','100 ml'];
 if(['Pantalons','Jeans','Shorts'].includes(sub))return ['30','32','34','36','38'];
 if(g==='Vêtements')return ['S','M','L','XL','XXL'];
 if(sub==='Ceintures')return ['85','95','105'];
 return ['Unique']};
const BRANDS0=['Nike','Jordan','New Balance','Stüssy','Birkenstock','Litfun','Bob Sport','Yves Saint Laurent','Chanel','Versace','Dior','Adidas','Puma','Lacoste','Hugo Boss','Ralph Lauren','Tommy Hilfiger','Calvin Klein','Armani'];
function rnd(seed){let s=seed;return()=>{s=(s*9301+49297)%233280;return s/233280}}
/* Produits avec vraies photos (dossier « quelque vetement ») : [fichier, sous-catégorie, marque, nom, prix, couleurs, drapeau] */
const PHOTOS=[
 [0,'Baskets','Jordan','Air Jordan 3 Retro',135000,['Blanc','Gris'],'N'],[1,'Sneakers','Nike','Air Max 95 Olive',125000,['Vert'],'B'],[2,'Sneakers','Nike','Air Force 1 \'07 Rouge',82000,['Rouge'],'B'],
 [3,'Sandales','Litfun','Sandales à boucles liège',18500,['Marron'],'N'],[4,'Sneakers','Nike','Air Force 1 \'07 LX',88000,['Noir'],''],[5,'Sneakers','Nike','Shox TL Noir et Rouge',135000,['Noir','Rouge'],'N'],
 [6,'Baskets','Nike','Dunk High Game Royal',98000,['Bleu','Blanc'],'B'],[7,'Sandales','Birkenstock','Arizona Daim Beige',62000,['Beige'],''],[8,'Chaussures de sport','New Balance','Baskets running argent',85000,['Gris'],''],
 [9,'Baskets','New Balance','9060 Bleu Gris',115000,['Bleu'],'N'],[10,'Chaussures de sport','New Balance','530 Blanc Argent',78000,['Blanc'],'B'],[11,'Baskets','Jordan','Air Jordan 1 High Retro',125000,['Rouge','Blanc'],'B'],
 [12,'Sneakers','Nike','Shox TL Noir',132000,['Noir'],''],[13,'Sneakers','Nike','Air Max TL Noir brillant',128000,['Noir'],'N'],[14,'Sneakers','Nike','Air Force 1 \'07 Noir',82000,['Noir'],'B'],
 [15,'Doudounes','Nike','Doudoune sans manches',89000,['Noir'],'B'],[16,'Sandales','Bob Sport','Claquettes à boucles kaki',16500,['Vert'],''],[17,'Sandales','Bob Sport','Claquettes à boucles écru',16500,['Beige'],'N'],
 [18,'Jeans','Bob Sport','Jean baggy délavé',34000,['Bleu'],'N'],[19,'Pulls','Bob Sport','Pull maille jacquard',29000,['Gris','Noir'],''],[20,'Sweats','Stüssy','Sweat Stock Noir',65000,['Noir'],'B'],
 [21,'Shorts','Bob Sport','Short en jean délavé',16500,['Gris'],'N'],[22,'T-shirts','Bob Sport','Top délavé sans manches',9500,['Gris'],''],[23,'T-shirts','Bob Sport','T-shirt oversize délavé',14500,['Beige'],'N'],
 [24,'T-shirts','Bob Sport','Débardeur côtelé noir',7500,['Noir'],''],[25,'Vestes','Bob Sport','Blouson cuir marron',89000,['Marron'],'B'],[26,'Chemises','Bob Sport','Chemise à carreaux manches courtes',19500,['Marron'],''],
 [27,'Vestes','Bob Sport','Veste en jean noire',38000,['Noir'],'N'],[28,'Baskets','Jordan','Air Jordan 1 Mid Noir Rouge',115000,['Noir','Rouge'],'B'],[29,'Sneakers','Nike','Air Max 95 Noir Orange',125000,['Noir'],''],
 [30,'Sneakers','Nike','Air Max 95 Olive Édition',135000,['Vert'],'N'],[31,'Chaussures de sport','Nike','P-6000 Argent',105000,['Gris'],'N'],
 ['r00','Lunettes','Bob Sport','Lunettes acétate noires',45000,['Noir'],'N'],['r01','Lunettes','Bob Sport','Lunettes aviateur écaille',52000,['Marron'],'B'],['r02','Lunettes','Bob Sport','Lunettes sans monture',68000,['Gris'],'N'],
 ['r03','Bijoux','Bob Sport','Boucles d\'oreilles dague acier',18500,['Argent'],'N'],['r04','Bijoux','Bob Sport','Collier croix simple',12500,['Argent'],''],['r05','Bijoux','Bob Sport','Collier croix ornée',24500,['Argent'],'B'],
 ['r06','Bijoux','Bob Sport','Bracelet gourmette acier',9500,['Argent'],''],['r07','Bijoux','Bob Sport','Collier maille cubaine strass',32000,['Argent'],'N'],['r08','Bijoux','Bob Sport','Chaîne gourmette acier',15500,['Argent'],''],
 ['r09','Eaux de parfum','Yves Saint Laurent','Y Eau de Parfum',75000,['Bleu'],'B'],['r10','Eaux de parfum','Chanel','Bleu de Chanel EDP',98000,['Bleu'],'B'],['r11','Eaux de parfum','Versace','Eros Flame',82000,['Rouge'],'N'],
 ['r12','Eaux de parfum','Dior','Sauvage Eau Forte',95000,['Bleu'],'N'],['r13','Eaux de toilette','Chanel','Bleu de Chanel EDT',85000,['Bleu'],''],['r14','Eaux de parfum','Dior','Sauvage EDP',90000,['Bleu'],'']
];
function seedPhotos(start){const R=rnd(11);return PHOTOS.map((r,j)=>{const sub=r[1],sizes=SIZESET(sub),stock={};sizes.forEach(s=>stock[s]=2+Math.floor(R()*8));
 const promo=j%7===3,price=r[4],i=start+j;
 return {id:'P'+String(i+1).padStart(3,'0'),ref:'BS-'+(1000+i*7),name:r[3],brand:r[2],cat:Object.keys(TREE).find(k=>TREE[k].includes(sub)),sub,price:promo?Math.round(price*.8/500)*500:price,oldPrice:promo?price:0,colors:r[5],sizes,stock,isNew:r[6]==='N',best:r[6]==='B',desc:`${r[3]} : une pièce soignée, au style urbain.`,mat:sub==='Eaux de parfum'||sub==='Eaux de toilette'?'Flacon verre — vaporisateur':'Matière et finitions : voir la fiche du fabricant (à compléter).',images:['img/p/'+(typeof r[0]==='number'?'q'+String(r[0]).padStart(2,'0'):r[0])+'.jpg'],created:Date.now()-j*86400000}})}
function seedProducts(){
 const R=rnd(7);
 const L=[
 ['T-shirts','Nike','T-shirt Sportswear Essentiel',14500,['Noir','Blanc','Gris'],'N'],['T-shirts','Lacoste','T-shirt col rond piqué',32000,['Blanc','Marine','Vert'],''],['T-shirts','Calvin Klein','T-shirt logo brodé',22500,['Noir','Blanc','Gris'],'B'],['T-shirts','Puma','T-shirt Graphic Tee',13500,['Rouge','Noir','Blanc'],'P'],
 ['Polos','Ralph Lauren','Polo Custom Slim Fit',58000,['Marine','Blanc','Rouge'],'B'],['Polos','Lacoste','Polo L.12.12 classique',49000,['Blanc','Vert','Marine'],'N'],['Polos','Hugo Boss','Polo Paddy coton',44500,['Noir','Bleu','Blanc'],''],
 ['Chemises','Tommy Hilfiger','Chemise Oxford ajustée',39000,['Blanc','Bleu'],'N'],['Chemises','Armani','Chemise en popeline stretch',72000,['Blanc','Noir'],''],['Chemises','Hugo Boss','Chemise slim easy iron',46000,['Bleu','Blanc','Gris'],'B'],
 ['Sweats','Nike','Sweat à capuche Club Fleece',38000,['Noir','Gris','Beige'],'B'],['Sweats','Adidas','Sweat Essentials Trefoil',36500,['Noir','Blanc','Vert'],'P'],['Sweats','Jordan','Sweat Brooklyn Fleece',44000,['Noir','Rouge','Gris'],'N'],
 ['Pulls','Ralph Lauren','Pull maille torsadée',68000,['Marine','Beige','Vert'],'N'],['Pulls','Tommy Hilfiger','Pull col rond laine',42000,['Gris','Marine'],''],
 ['Vestes','Nike','Veste coupe-vent Windrunner',49500,['Noir','Bleu','Vert'],'B'],['Vestes','Adidas','Veste de survêtement Originals',45000,['Noir','Blanc'],''],['Vestes','Armani','Blouson zippé technique',125000,['Noir','Marine'],'N'],['Vestes','Hugo Boss','Veste bombers légère',98000,['Vert','Noir'],'P'],
 ['Doudounes','Nike','Doudoune sans manches Therma-FIT',89000,['Noir','Marine'],'B'],['Doudounes','Jordan','Doudoune Essentials',96000,['Noir','Rouge'],'N'],['Doudounes','Tommy Hilfiger','Doudoune matelassée',84000,['Marine','Noir','Vert'],''],
 ['Pantalons','Hugo Boss','Pantalon chino slim',52000,['Beige','Marine','Noir'],''],['Pantalons','Nike','Pantalon cargo Club',41000,['Vert','Noir','Beige'],'N'],['Pantalons','Armani','Pantalon tailleur stretch',88000,['Noir','Gris'],''],
 ['Jeans','Calvin Klein','Jean slim délavé',48000,['Bleu','Noir'],'B'],['Jeans','Tommy Hilfiger','Jean Scanton stretch',51000,['Bleu','Gris'],'P'],['Jeans','Ralph Lauren','Jean Sullivan coupe droite',62000,['Bleu','Noir'],'N'],
 ['Shorts','Puma','Short de sport Essentials',16500,['Noir','Marine','Gris'],''],['Shorts','Nike','Short Sportswear Club',22000,['Noir','Beige','Vert'],'N'],['Shorts','Lacoste','Short de bain uni',29000,['Marine','Rouge','Vert'],'P'],
 ['Survêtements','Adidas','Ensemble de survêtement 3 bandes',64000,['Noir','Marine','Rouge'],'B'],['Survêtements','Puma','Survêtement Iconic T7',55000,['Noir','Bleu'],''],['Survêtements','Nike','Ensemble Tech Fleece',92000,['Gris','Noir'],'N'],
 ['Sneakers','Nike','Air Force 1 \'07',78000,['Blanc','Noir'],'B'],['Sneakers','Adidas','Stan Smith cuir',69000,['Blanc','Vert'],'B'],['Sneakers','Lacoste','Court Master cuir',65000,['Blanc','Marine'],''],['Sneakers','Puma','Suede Classic XXI',58000,['Noir','Rouge','Bleu'],'P'],['Sneakers','Armani','Sneakers cuir logo',135000,['Blanc','Noir'],'N'],
 ['Baskets','Jordan','Air Jordan 1 Mid',115000,['Noir','Rouge','Blanc'],'B'],['Baskets','Nike','Dunk High Retro',95000,['Noir','Blanc','Vert'],'N'],['Baskets','Adidas','Forum Mid',74000,['Blanc','Bleu'],''],
 ['Chaussures habillées','Hugo Boss','Derbies cuir lisse',118000,['Noir','Marron'],'N'],['Chaussures habillées','Armani','Richelieus cuir poli',145000,['Noir','Marron'],''],['Chaussures habillées','Ralph Lauren','Derbies Bryson',125000,['Marron','Noir'],''],
 ['Mocassins','Ralph Lauren','Mocassins Alvin cuir',98000,['Marron','Noir'],'B'],['Mocassins','Tommy Hilfiger','Mocassins penny loafer',76000,['Marron','Noir'],'P'],
 ['Sandales','Nike','Claquettes Victori One',16500,['Noir','Blanc'],'B'],['Sandales','Adidas','Sandales Adilette',14500,['Noir','Bleu','Blanc'],'P'],['Sandales','Puma','Sandales Leadcat',13500,['Noir','Rouge'],''],
 ['Chaussures de sport','Nike','Pegasus 41 running',105000,['Noir','Blanc','Bleu'],'N'],['Chaussures de sport','Adidas','Ultraboost Light',128000,['Noir','Blanc'],'B'],['Chaussures de sport','Puma','Deviate Nitro',98000,['Rouge','Noir'],''],
 ['Parfums','Hugo Boss','Boss Bottled',64000,['Noir'],'B'],['Parfums','Armani','Acqua di Giò',78000,['Bleu'],'N'],['Parfums','Calvin Klein','Eternity Men',52000,['Argent'],''],
 ['Eaux de parfum','Ralph Lauren','Polo Blue EDP',72000,['Bleu'],'N'],['Eaux de parfum','Armani','Stronger With You',85000,['Noir'],'B'],
 ['Eaux de toilette','Lacoste','L.12.12 Blanc EDT',48000,['Blanc'],''],['Eaux de toilette','Tommy Hilfiger','Tommy Cologne',42000,['Bleu'],'P'],
 ['Coffrets','Hugo Boss','Coffret Boss Bottled 100 ml',95000,['Noir'],'N'],['Coffrets','Calvin Klein','Coffret Eternity + gel douche',68000,['Argent'],''],
 ['Montres','Armani','Montre chronographe acier',185000,['Argent','Noir'],'N'],['Montres','Tommy Hilfiger','Montre bracelet cuir',98000,['Marron','Noir'],''],['Montres','Hugo Boss','Montre Ocean Edition',210000,['Noir','Argent'],'B'],
 ['Lunettes','Ralph Lauren','Lunettes de soleil aviateur',88000,['Or','Noir'],'N'],['Lunettes','Armani','Lunettes de soleil carrées',112000,['Noir'],''],['Lunettes','Calvin Klein','Lunettes de soleil acétate',68000,['Noir','Marron'],'P'],
 ['Sacs','Nike','Sac à dos Heritage',29000,['Noir','Gris'],'B'],['Sacs','Hugo Boss','Sacoche bandoulière',89000,['Noir'],'N'],['Sacs','Lacoste','Sac banane Neocroc',46000,['Noir','Vert'],''],
 ['Ceintures','Hugo Boss','Ceinture cuir réversible',42000,['Noir','Marron'],''],['Ceintures','Calvin Klein','Ceinture boucle logo',34000,['Noir'],'B'],
 ['Portefeuilles','Tommy Hilfiger','Portefeuille cuir compact',32000,['Noir','Marron'],'B'],['Portefeuilles','Armani','Porte-cartes cuir',49000,['Noir'],'N'],
 ['Casquettes','Nike','Casquette Heritage86',14500,['Noir','Blanc','Beige'],'B'],['Casquettes','Jordan','Casquette Jumpman',19500,['Noir','Rouge'],'N'],['Casquettes','Lacoste','Casquette brodée croco',26000,['Blanc','Marine','Vert'],''],
 ['Bijoux','Calvin Klein','Chaîne acier inoxydable',38000,['Argent','Or'],'N'],['Bijoux','Armani','Bracelet maille acier',52000,['Argent','Noir'],'']
 ];
 const keep=[];
 return seedPhotos(0).concat(L.filter(r=>keep.includes(r[0])).map((r,i0)=>{const i=i0+PHOTOS.length;const sub=r[0];const sizes=SIZESET(sub);const stock={};sizes.forEach(s=>stock[s]=Math.floor(R()*9));
  if(i%17===5)sizes.forEach(s=>stock[s]=0);
  const promo=i%6===2;const price=r[3];
  return {id:'P'+String(i+1).padStart(3,'0'),ref:'BS-'+(1000+i*7),name:r[2],brand:r[1],cat:Object.keys(TREE).find(k=>TREE[k].includes(sub)),sub,price:promo?Math.round(price*.8/500)*500:price,oldPrice:promo?price:0,colors:r[4],sizes,stock,
   isNew:r[5]==='N',best:r[5]==='B',desc:`${r[2]} ${r[1]} : une pièce essentielle à la finition soignée, pensée pour un style masculin moderne et urbain.`,mat:sub==='Parfums'||/parfum|toilette|Coffret/.test(sub)?'Flacon verre — vaporisateur':'Matière principale : coton / cuir / synthétique selon le modèle (à confirmer par fiche fabricant)',images:[],created:Date.now()-i*86400000}}));
}
let DB=null;
function loadDB(){try{const r=localStorage.getItem(KEY);if(r)return JSON.parse(r)}catch(e){}return null}
function saveDB(){try{localStorage.setItem(KEY,JSON.stringify(DB));return true}catch(e){toast('Stockage local plein ou indisponible : modification non enregistrée durablement');return false}}
function initDB(){DB=loadDB();if(DB&&(DB.v||1)<2){DB.v=2;DB.products=seedProducts();DB.tree=JSON.parse(JSON.stringify(TREE));DB.brands=BRANDS0.slice();DB.cart=[];DB.favs=[];saveDB()}
 if(!DB){DB={v:2,products:seedProducts(),brands:BRANDS0.slice(),tree:JSON.parse(JSON.stringify(TREE)),orders:[],users:[],admin:null,session:null,cart:[],favs:[],seq:1000,newsletter:[],settings:{shipFee:2000,freeShip:100000}};saveDB()}}
const fmt=n=>Math.round(n).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,' ')+' FCFA';
const stockOf=p=>Object.values(p.stock).reduce((a,b)=>a+b,0);
async function sha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const uid=()=>Math.random().toString(36).slice(2,10);
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
