'use strict';
const slides=DECK.slides.slice(), chapters=DECK.chapters, films=FILMS, diagrams=MODELS.steps;
let extra=null,detailPage=-1;
const isDetail=()=>extra!==null;
const labels4={
tr:['Biraz daha','Derse dön','Ayrıntı','Dinle','Durdur','Kaynak','Temsili anlatım','Kayıtlar ve kaynaklar','Karşılaştır'],
en:['Explore','Back to lesson','Detail','Listen','Stop','Source','Dramatisation','Credits and sources','Compare'],
es:['Explorar','Volver a clase','Detalle','Escuchar','Parar','Fuente','Dramatización','Créditos y fuentes','Comparar'],
fr:['Explorer','Retour au cours','Détail','Écouter','Arrêter','Source','Récit reconstitué','Crédits et sources','Comparer'],
de:['Vertiefen','Zurück zum Vortrag','Detail','Anhören','Stopp','Quelle','Szenische Erzählung','Quellen und Mitwirkende','Vergleichen']};
const audioLab=new Audio();
function enterPage(p,x=null){
 if(detailPage>=0)slides[detailPage]=DECK.slides[detailPage];
 detailPage=-1;extra=null;
 if(Number.isInteger(x)&&DECK.slides[p]?.more?.rows.length){
   detailPage=p;extra=limit(x,0,steps(DECK.slides[p])-1);slides[p]=DECK.slides[p].more;
 }
}
const linkState=(pair,p,k)=>'#'+pair+'/'+(p+1)+'/'+((extra??k)+1)+(isDetail()?'/more/'+(k+1):'');
function parseState(){
 const [pair,a,b,d,f]=location.hash.slice(1).split('/');
 const p=limit((parseInt(a)||1)-1,0,slides.length-1);
 const step=(parseInt(b)||1)-1;
 enterPage(p,d==='more'?step:null);
 return {pair,p,k:limit(isDetail()?(parseInt(f)||1)-1:step,0,steps(slides[p])-1)};
}
function stopSample(){
 audioLab.pause();
 if(audioLab.readyState>0)audioLab.currentTime=0;
 stage.classList.remove('listening')
}
function prepareSample(sound,lang){
 const btn=$('sample');if(!btn)return;
 btn.hidden=!sound;if(!sound)return;
 const w=labels4[lang];
 const update=()=>{
  const muted=audioLab.paused;
  const label=muted?(sound==='listen'?w[8]:w[3]):w[4];
  btn.innerHTML='<b aria-hidden="true">'+(muted?'♫':'■')+'</b><span>'+label+'</span>';
  btn.title=label;btn.setAttribute('aria-label',label);
  stage.classList.toggle('listening',!muted);
 };
 update();
 audioLab.onplay=audioLab.onpause=audioLab.onended=update;
 btn.onclick=()=>{
  if(!audioLab.paused){stopSample();return}
  audioLab.src='sounds/'+sound+'.m4a';
  audioLab.play().catch(()=>{btn.textContent='↻ '+w[3]});
 };
}
window.addEventListener('pagehide',stopSample);
const $=id=>document.getElementById(id);
const stage=$('stage'), box=stage.parentElement, limit=(n,a,b)=>Math.min(b,Math.max(a,n));
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const count=n=>String(n).padStart(2,'0');
const combos=['en-es','tr-es','tr-en','en-de','en-fr','tr-de','tr-fr','es-de','es-fr','de-fr','en','es','tr','de','fr'];
const langNames={en:'English',es:'Español',tr:'Türkçe',de:'Deutsch',fr:'Français'};
const asPair=p=>p.toUpperCase().replace('-',' + ');
const byID=id=>films.find(f=>f.i===id);

const steps=s=>s.rows.length;
const position=(s,k)=>({n:k,text:s.rows[k],frame:null});
function scale() {
 requestAnimationFrame(fitSlide);
 const w=box.clientWidth,h=box.clientHeight;
 stage.style.transform='translate(-50%, -50%) scale('+Math.min(w/1440,h/810)+')';
}
new ResizeObserver(scale).observe(box);scale();
function fit(el,maxHeight,min) {
 if(!el)return;
 let sz=Number.parseFloat(getComputedStyle(el).fontSize);
 while(sz>min && (el.scrollHeight>maxHeight+1||el.scrollWidth>el.clientWidth+1))el.style.fontSize=(sz-=1)+'px';
}
function fitSlide(){
 if(stage.querySelector('.paper10')){fitPaper10();return}
 for(const el of stage.querySelectorAll('.titles,.lex,.thought p'))el.style.fontSize='';
 if(stage.querySelector('.gallery9')){fitArt9();return}
 if(stage.offsetWidth!==1440&&!stage.querySelector('video[data-track]'))return;
 if(stage.querySelector('.reading-slide')){
  const ar=stage.querySelector('.original');
  if(stage.offsetWidth!==1440)return;
  for(const e of [ar,...stage.querySelectorAll('.translation p')])e.style.fontSize='';
  const vault=!!stage.querySelector('.vaultText');fit(ar,vault?294:238,25);
  const columns=Array.from(stage.querySelectorAll('.translation p'));
  for(const e of columns)fit(e,vault?292:356,19);
  const common=Math.min(...columns.map(z=>parseFloat(getComputedStyle(z).fontSize)));
  for(const e of columns)e.style.fontSize=common+'px';
  return;
 }

 const compact=stage.querySelector('.folio');
 const lex=stage.querySelector('.lex');
 if(lex)fit(lex,84,23);
 const h=stage.querySelector('.nameblock'),a=h?.querySelector('.author,.rubric');
 if(h){
  let cap=h.clientHeight-(lex?lex.offsetHeight+22:0);
  for(const x of h.querySelectorAll('.author,.rubric'))cap-=x.offsetHeight+18;
  fit(h.querySelector('.titles'),cap,32);
 }
 const body=stage.querySelector('.thought');
 if(body){
  const ps=Array.from(body.querySelectorAll('p'));
  for(const p of ps)fit(p,compact?(ps.length===1?310:143):p.closest('section').querySelector('strong')?137:183,23);
  const common=Math.min(...ps.map(p=>parseFloat(getComputedStyle(p).fontSize)));
  for(const p of ps)p.style.fontSize=common+'px'
 }
 for(const p of stage.querySelectorAll('.subtitles p'))fit(p,164,21);
}
document.fonts.ready.then(fitSlide);
const repeated=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const mapSVG=MODELS.svg[25];
function diagram(id,index){
 const list=diagrams[id], row=list[index],gold='#f4c878';
 if(row.x) {
  const path=arr=>arr.map(q=>q.x+','+q.y).join(' ');
  return mapSVG.replace('</svg>', '<polyline points="'+path(list)+'" fill="none" stroke="#a59976" stroke-dasharray="5 7" stroke-width="3"/><polyline points="'+path(list.slice(0,index+1))+'" fill="none" stroke="'+gold+'" stroke-width="4"/>'+list.map((p,i)=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="7" stroke="#071827" stroke-width="2" fill="'+(i<=index?gold:'#c8d3cb')+'"/>').join('')+'<circle cx="'+row.x+'" cy="'+row.y+'" r="16" fill="none" stroke="#ffd783" stroke-width="3"/></svg>');
 }
 if(id===45)return MODELS.svg[id].replace('class="astro-rule"','class="astro-rule" transform="rotate('+[-60,-30,0,30,60,120][index]+' 200 200)"');
 if(id===54) {
  const weights=(left,n)=>repeated(n,i=>'<rect x="'+((left?160:600)+(i%4-1.5)*23-10)+'" y="'+(185-Math.floor(i/4)*22)+'" width="20" height="20" rx="3" fill="'+(index===1&&i>=5?'#8e6053':gold)+'"/>');
  return MODELS.svg[id].replace('x + 3 = 8',['x + 3 = 8','x + 3 − 3 = 8 − 3','x = 5'][index]).replace('</svg>','<rect x="114" y="144" width="46" height="61" rx="5" fill="#77c5ca"/><text x="137" y="185" text-anchor="middle" font-size="38" font-family="serif" fill="#102839">x</text>'+(index===2?'':repeated(3,i=>'<rect x="'+(166+i%2*22)+'" y="'+(185-Math.floor(i/2)*22)+'" width="20" height="20" rx="3" fill="'+(index===1?'#8e6053':gold)+'"/>'))+weights(false,index===2?5:8)+'</svg>');
 }
 if(id===23){
  return '<svg viewBox="0 0 440 440"><circle cx="220" cy="220" r="155" fill="none" stroke="#d9b77666" stroke-width="2" stroke-dasharray="6 7"/><image href="rosette.svg" x="151" y="151" width="138" height="138"/>'+repeated(4,i=>'<g transform="rotate('+i*90+' 220 220)"><path d="M318 87l10 20-23-4" stroke="'+gold+'" stroke-width="3" fill="none"/><circle cx="220" cy="65" r="40" fill="'+(index===i?gold:'#11304a')+'" stroke="'+gold+'" stroke-width="2"/><text transform="rotate('+-i*90+' 220 65)" x="220" y="77" text-anchor="middle" font-size="36" fill="'+(index===i?'#102839':gold)+'">'+(i+1)+'</text></g>')+'</svg>';
 }
 const a=[0,.48,.71,.97,1.11],star=i=>[380-320*Math.cos(a[i]*Math.PI),315-272*Math.sin(a[i]*Math.PI)];
 const [x,y]=star(index);
 return '<svg viewBox="0 0 760 460"><defs><radialGradient id="sun"><stop stop-color="#f7c470" stop-opacity=".6"/><stop offset="1" stop-color="#f9c075" stop-opacity="0"/></radialGradient></defs><path d="M60 315A320 272 0 1 1 679 410" stroke="#eac17b99" fill="none" stroke-width="2" stroke-dasharray="8 8"/><path d="M20 315H740" stroke="#a6bfbb" stroke-width="2"/>'+repeated(5,i=>'<circle cx="'+star(i)[0]+'" cy="'+star(i)[1]+'" r="6" fill="#f7db98"/>')+'<circle cx="'+x+'" cy="'+y+'" r="93" fill="url(#sun)"/><circle cx="'+x+'" cy="'+y+'" r="25" fill="'+gold+'"/></svg>';
}
const arabic={14:'کاروان',15:'الجبر',16:'سكّر',17:'قهوة',18:'الكحل',29:'بيت الحكمة',52:'صفر',78:'الكحل',86:'الجبر',130:'الجبر',151:'شكراً'};
const kindLabels={
 account:{tr:'Râvinin hatırası',en:'The narrator’s recollection',es:'Recuerdo del narrador',de:'Erinnerung des Überlieferers',fr:'Souvenir du narrateur'},
 verse:{de:'Koran',fr:'Coran',en:'Qur’an',tr:'Kur’an-ı Kerim',es:'Corán'},
 hadith:{de:'Hadith',fr:'Hadith',en:'Hadith',tr:'Hadis',es:'Hadiz'},
 weak:{de:'Schwache Überlieferungskette',fr:'Chaîne de transmission faible',en:'Weak chain of transmission',tr:'İsnadı zayıf rivayet',es:'Cadena de transmisión débil'}
};
function drawReading(r,langs,p,k){
 const s=slides[p],labels=kindLabels[r.kind],a=langs[0];
 stage.innerHTML='<article class="reading-slide '+(r.kind==='weak'?'is-weak':'')+'">'+
 '<div class="inscription"><img src="rosette.svg" alt=""><a href="'+safe(r.url)+'" target="_blank" rel="noopener">'+safe(r.ref)+' ↗</a><span>'+count(p+1)+' / '+slides.length+'</span></div>'+
 '<div class="original-area"><div class="original" dir="rtl" lang="ar">'+safe(r.ar)+'</div></div>'+
 '<div class="translation">'+langs.map(l=>'<section lang="'+l+'"><div class="code">'+l.toUpperCase()+' &nbsp; · &nbsp; '+safe(labels[l])+'</div><p>'+safe(r[l])+'</p></section>').join('')+'</div>'+
 '<div class="gems">'+repeated(steps(s),j=>'<i class="'+(j===k?'lit':j<k?'past':'')+'"></i>')+'</div></article>';
 readingArt(s,k,langs,r);fitSlide();document.fonts.ready.then(fitSlide);
}

function drawSlide({p,k,pair}){
 stopSample();
 const s=slides[p],langs=pair.split('-'),i=s.id,chapter=chapters[s.ch],r=s.rows[k],art=s.pics[k],l=langs[0],w=labels4[l];
 if(r.paper||r.figure){paper10(p,k,langs);mountFocus10(l);return}
 if(r.ref){drawReading(r,langs,p,k);return}
 const heading=r.heading||s.title,hero=(i===0||!!r.final)&&!isDetail();
 if(r.panel){renderArt9({p,k,pair});return}
 const custom=diagram6(r,langs,art)||illustration5(r,langs,art),map=r.panel||r.quiz||r.zoom||r.diagram||r.orbit||r.experiment||r.model8||r.triad||r.stele,face=/^p[0-9]/.test(art),photo=art.endsWith('.jpg');
 const style=r.panorama?'vista':hero?'cover':map?'chart':r.museum?'folio piece':photo?'photo':face?'folio':r.word||r.listen||r.tale?'object':([2,22,26,37,39,46,77,104,112,115,117,140,149].includes(i)||r.tale)&&!isDetail()?'vista':'object';
 const chapterName=hero?'Konya · Selçuk University':chapter.roman+' &nbsp; / &nbsp; '+safe(chapter.title[l]);
 const source=r.source?'<a class="story-source" target="_blank" rel="noopener noreferrer" href="'+safe(r.source)+'">'+w[5]+' ↗</a>':'';
 const title=langs.map(a=>'<div lang="'+a+'">'+safe(heading[a])+'</div>').join('');
 const word=r.word?'<div class="lex" dir="ltr">'+safe(r.word).split('→').map(v=>'<bdi dir="ltr">'+v.trim()+'</bdi>').join(' <i>→</i> ')+'</div>':'';
 const author=hero?'Dr. Ali Çetinkaya':face&&byID(+art.slice(1).split('.')[0])?byID(+art.slice(1).split('.')[0]).dates:'';
 const rubric=hero&&i===0?{tr:'Bilim, Edebiyat ve Sanat',de:'Wissenschaft, Literatur und Kunst',fr:'Sciences, littérature et arts',en:'Science, Literature & Art',es:'Ciencia, literatura y arte'}[l]:isDetail()?w[2]+' &nbsp; '+(k+1)+' / '+steps(s):'';
 const model=custom||(r.orbit?tusi():r.diagram?'<div class="model">'+diagram(...r.diagram)+'</div>':photo?'<div class="plate"><img src="art/'+art+'" alt=""></div>':'');
 const left=style==='folio'&&[58,72,93,105].includes(i);
 stage.innerHTML='<article class="slide '+style+(r.panel&&/^(star|branch)/.test(r.panel)?' folio starview8':'')+(r.panorama?' foundation8':'')+(r.pen?' reed8':'')+(r.panel?' withArt8 '+(r.panel==='panel'?'wide8':['mirror','bird','tile'].includes(r.panel)?'narrow8':''):'')+(r.condense?' mist':'')+(left?' left':'')+(langs.length===1?' solo':'')+(isDetail()?' extra':'')+'">'+
 '<div class="landscape" style="background-image:url(art/'+art+')"></div><div class="veil"></div>'+model+
 '<div class="mast"><img src="rosette.svg" alt="">Feel the Islamic Spirit<span>'+chapterName+'</span>'+source+'<small>'+count(p+1)+' / '+slides.length+'</small></div>'+
 '<div class="nameblock">'+(rubric?'<div class="rubric">'+rubric+'</div>':'')+'<div class="titles">'+title+'</div>'+word+
 (author?'<div class="author">'+safe(author)+'</div>':'')+'</div>'+
 '<div class="thought">'+langs.map(a=>'<section lang="'+a+'"><div class="code">'+langNames[a]+'</div>'+(r.at?'<strong>'+safe(r.at[a])+'</strong>':'')+'<p>'+safe(r[a])+'</p></section>').join('')+'</div>'+
 (r.sound?'<div class="wave">'+repeated(23,j=>'<i style="--i:'+j+';--n:'+(9+24*Math.abs(Math.sin(j*74)))+'px"></i>')+'</div>':'')+
 '<div class="gems">'+(steps(s)>1?repeated(steps(s),j=>'<i class="'+(j===k?'lit':j<k?'past':'')+'"></i>'):'')+'</div></article>';
 frame6(r,langs);mountFocus10(l);fitSlide();
 const nextArt=s.pics[k+1]||slides[p+1]?.image;
 if(nextArt){let im=new Image();im.src='art/'+nextArt}
}
function scene(f,voice,t){
 return limit(f.timings[voice].filter(n=>n<=t+.015).length-1,0,f[voice].length-1);
}
function renderCaptions(f,voice,pair,t){
 const sub=$('captions'), j=scene(f,voice,t);
 if(!sub)return;
 sub.hidden=false; $('cast').textContent=name7(f,pair.split('-')[0])+'  ·  '+(f.slide7?reel7[pair.split('-')[0]][2]:labels4[pair.split('-')[0]][6]);
 if(sub.hidden){sub.dataset.key='';return;}
 const key=[pair,j,voice].join();
 if(key===sub.dataset.key)return;
 sub.dataset.key=key;
 sub.innerHTML=pair.split('-').map(l=>'<section lang="'+l+'"><b>'+l.toUpperCase()+'</b><p>'+safe(f[l][j])+'</p></section>').join('');
 fitSlide();
}
let blobURL;
function drawFilm(f,voice,pair,muted) {
 stopSample();
 if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null}
 stage.innerHTML='<video playsinline preload="auto" disablepictureinpicture disableremoteplayback></video><div id="cast"></div><div class="subtitles" id="captions"></div>';
 const video=stage.querySelector('video');
 if(f.slide7)video.poster='art/p'+f.i+'.webp';
 video.muted=muted;video.src='films/'+f.i+'-'+voice+'.mp4';
 video.dataset.track=f.i+'-'+voice;
 // Some static servers return the complete file but no HTTP byte ranges.
 if(location.protocol!=='file:')video.addEventListener('loadeddata',async()=>{
  if(video.seekable.length&&video.seekable.end(0)>0)return;
  try{
   const res=await fetch(video.src);
   if(!res.ok)return;
   const data=await res.blob();
   if(!video.isConnected||!video.hasAttribute('src'))return;
   const resume=!video.paused, time=video.currentTime, rate=video.playbackRate;
   blobURL=URL.createObjectURL(data);video.src=blobURL;
   video.playbackRate=rate;video.currentTime=time;
   if(resume)video.play().catch(()=>{});
  }catch{}
 },{once:true});
 renderCaptions(f,voice,pair,0);
 return video;
}
function curtain(visible){
 stage.classList.toggle('curtain',visible);
}
function full(){
 if(document.fullscreenElement)document.exitFullscreen();
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
 else document.documentElement.webkitRequestFullscreen?.();
}
const targetOrigin=location.protocol==='file:'?'*':location.origin;
const validOrigin=e=>e.origin===(location.protocol==='file:'?'null':location.origin);

function tusi(){
 const turn=matchMedia('(prefers-reduced-motion: reduce)').matches?'': '<animateTransform attributeName="transform" type="rotate" from="34" to="394" dur="11s" repeatCount="indefinite"/>';
 const back=turn.replace('from="34" to="394"','from="-68" to="-788"');
 return '<div class="model"><svg viewBox="-280 -204 560 408" fill="none"><circle r="182" fill="#081c2c" stroke="#f1cd8d" stroke-width="2"/><path d="M-182 0H182" stroke="#efca93" stroke-width="2.5" stroke-dasharray="7 5"/><circle r="91" stroke="#a5d3dc55" stroke-dasharray="3 6"/><g transform="rotate(34)">'+turn+'<path d="M0 0H182" stroke="#99cee1"/><circle cx="91" r="91" stroke="#93d6e3" stroke-width="3" fill="#28527055"/><g transform="translate(91 0)"><g transform="rotate(-68)">'+back+'<path d="M0 0H91" stroke="#fbdfab" stroke-width="2.5"/><circle cx="91" r="10" stroke="#ffdb95" fill="#ef9a57" stroke-width="3"/></g><circle r="5" fill="#a4dcea"/></g></g><circle r="4" fill="#fff2dd"/></svg></div>';
}

function findPoint(i,q,lang){
 const s=DECK.slides[i],simple={at:0,deep:0,title:s.title[lang]};
 if(!q)return simple;
 if(/^[0-9]+$/.test(q))return +q===i+1?simple:null;
 const norm=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replaceAll('ı','i');
 const term=norm(q);
 const has=obj=>Object.values(obj||{}).some(x=>typeof x==='string'&&norm(x).includes(term));
 if(has(s.title))return simple;
 for(const deep of [0,1]){
   const rows=deep?s.more.rows:s.rows;
   const at=rows.findIndex(r=>has(r)||has(r.quiz)||has(r.heading)||has(r.at));
   if(at>=0)return {deep,at,title:(rows[at].heading||s.title)[lang]+(deep?' · '+labels4[lang][2]+' '+(at+1):'')};
 }
 return null;
}

// V10 lookup

// Visual studies for the audience and presentation monitors.
const filmMenu={
tr:['Dört ana film','Diğer altı portre','Ayrıntıya git','Babil · Temsili sahne','İştar · Yıldız','Sîn · Hilal','Şamaş · Güneş diski','Mekke'],
en:['Four featured films','Six more portraits','Jump to detail','Babylonia · Reconstruction','Ishtar · Star','Sîn · Crescent','Shamash · Sun disk','Mecca'],
es:['Cuatro cortos principales','Seis retratos más','Ir al detalle','Babilonia · Recreación','Ishtar · Estrella','Sîn · Luna creciente','Shamash · Disco solar','La Meca'],
de:['Vier Hauptfilme','Sechs weitere Porträts','Zum Detail','Babylonien · Rekonstruktion','Ischtar · Stern','Sîn · Mondsichel','Schamasch · Sonnenscheibe','Mekka'],
fr:['Quatre films à découvrir','Six autres portraits','Aller au détail','Babylonie · Reconstitution','Ishtar · Étoile','Sîn · Croissant','Shamash · Disque solaire','La Mecque']};
function makeMenu(lang,render,cls){
 return gallery7(lang,cls.includes('tiles'))+[true].map((top,index)=>'<h3 class="reelTitle">'+({tr:'On portre',en:'Ten portraits',es:'Diez retratos',de:'Zehn Porträts',fr:'Dix portraits'})[lang]+'</h3><div class="'+cls+(top?' mainFilms':'')+'">'+films.filter(f=>!f.slide7&&!!f.focus===top).map(render).join('')+'</div>').join('');
}
function detailSelect(id,lang,p,k,callback){
 if(!isDetail()||slides[p].rows.length<3)return;
 const b=document.createElement('select');
 const label=(innerWidth<550?'':labels4[lang][2])+' '+(k+1)+'/'+steps(slides[p]);
 b.title=filmMenu[lang][2];b.className='detailPick';b.setAttribute('aria-label',b.title);
 b.add(new Option(label,'',true,true));b.options[0].disabled=true;
 slides[p].rows.forEach((r,j)=>{const name=(r.heading||slides[p].title)[lang];
  const text=r.ref||r[lang]||name;
  b.add(new Option((j+1)+' · '+(r.heading?name+'  /  ':'')+text.slice(0,58)+(text.length>58?'…':''),j))});
 b.onchange=()=>{if(b.value!=='')callback(Number(b.value))};
 $(id).replaceChildren(b);
}
function readingArt(s,k,langs,r){
 const sName=s.pics[k].split('.')[0];
 const ix=['ishtar','sin','shamash'].indexOf(sName);
 const a=stage.firstElementChild;
 if(r.kind==='account')a.classList.add('story8');
 if(s.id===801)a.classList.add('sacred8');
 if(s.id===8)a.classList.add('nightText');
 if(s.id===4)a.classList.add('indigo');
 if(ix<0)return;
 a.classList.add('vaultText','sky'+ix);
 const name=langs.map(l=>'<span lang="'+l+'">'+filmMenu[l][4+ix]+'</span>').join('<i></i>');
 const context=langs.map(l=>'<span lang="'+l+'">'+filmMenu[l][3]+'</span>').join(' &nbsp; / &nbsp; ');
 a.querySelector('.original-area').insertAdjacentHTML('beforeend','<figure class="bas"><img src="art/'+s.pics[k]+'" alt="'+safe(filmMenu[langs[0]][4+ix])+'"><figcaption>'+name+'</figcaption></figure>');
 a.querySelector('.inscription a').insertAdjacentHTML('afterend','<div class="artCredit">'+context+'</div>');
}
function illustration5(r,langs,art){
 const n=langs[0], image=(fn)=>'<image href="art/'+fn+'" width="700" height="392" preserveAspectRatio="xMidYMid slice"/>';
 const svg=(inside)=>'<div class="model study"><svg viewBox="0 0 700 392" role="img" aria-label="'+safe(r[n])+'"><defs><radialGradient id="sun5"><stop stop-color="#fff8af"/><stop offset=".95" stop-color="#ffa247"/><stop offset="1" stop-color="#dd6916"/></radialGradient></defs>'+inside+'</svg></div>';
 if(r.triad)return '<div class="model three">'+['ishtar','sin','shamash'].map((c,i)=>'<div style="background-image:url(art/'+c+'.webp)">'+langs.map(l=>'<b lang="'+l+'">'+filmMenu[l][i+4]+'</b>').join('')+'</div>').join('')+'</div>';
 if(r.model8)return '<div class="model detail8"><img src="art/'+art+'" alt="'+safe(r[langs[0]])+'"></div>';
 if(r.stele)return '<div class="model stele"><img class="stone" src="art/babylon.jpg" alt="Louvre SB 23"><div class="zoomStone"><div class="tablet8">'+(r.reveal8?'<i></i><i></i><i></i>':'')+'</div><small>Meli-Shipak II</small></div></div>';
 if(r.museum)return '<div class="folioPiece"><img alt="'+safe(r[n])+'" src="art/'+art+'"></div>';
 if(r.experiment==='land'){
  let blocks='';
  for(let j=0;j<12;j++){
   const x=j%4,y=Math.floor(j/4);
   const g=x<2?0:y<2?1:2;
   blocks+='<rect class="parcel" x="'+(34+x*158)+'" y="'+(18+y*100)+'" rx="4" width="154" height="96" stroke="#fff5ca" stroke-width="2.3" fill="'+['#208573ad','#d09134bd','#823851d9'][g]+'" style="animation-delay:'+(.1+g*.78)+'s"/>';
  }
  return svg(image(art)+'<rect width="700" height="392" fill="#00231f6b"/>'+blocks+'<path d="M0 334h700v58H0z" fill="#071c22"/>'+['12 × ½ = 6','12 × ⅓ = 4','12 × ⅙ = 2'].map((t,i)=>'<g class="parcel" style="animation-delay:'+(.1+i*.78)+'s"><rect x="'+(49+224*i)+'" y="354" width="18" height="18" fill="'+['#4ec9a4','#edb04f','#db8398'][i]+'"/><text fill="white" x="'+(80+224*i)+'" y="374" font-size="27">'+t+'</text></g>').join(''));
 }
 if(r.experiment==='strings'){
  return svg(image(art)+'<rect width="700" height="392" fill="#051718b8"/>'+[1,2].map((f,i)=>{
   const height=i*147+122;
   let d='';for(let x=0;x<=556;x+=2)d+=(x?' L':'M')+(x+70)+' '+(height-34*Math.sin(x/556*2*Math.PI*f));
   return '<path d="M70 '+height+'h556" stroke="#fff9ed66" stroke-width="1"/><path d="'+d+'" pathLength="1" fill="none" class="traceLine" stroke="'+(i?'#75daca':'#f5c378')+'" stroke-width="4"/><text fill="white" font-size="25" x="70" y="'+(height-54)+'">'+(f*110)+' Hz</text>';
  }).join(''));
 }
 if(r.experiment==='map'){
   const target=langs.map(l=>filmMenu[l][7]).filter((x,i,a)=>a.indexOf(x)===i).join(' · ');
   return '<div class="model direction">'+mapSVG.replace('0 0 1112 470','276 114 462 271').replace('</svg>','<path d="M476 184 Q523 260 553 341" fill="none" stroke="#f4ce81" stroke-width="2.7" pathLength="1" class="traceLine"/><g fill="#f7d388" stroke="#372d21" stroke-width="1.3"><circle cx="476" cy="184" r="4.2"/><circle cx="553" cy="341" r="4.2"/></g><g fill="#fffbee" stroke-linejoin="round" paint-order="stroke" stroke="#001c21" stroke-width="4.5" font-size="16" font-weight="600"><text x="464" y="188" text-anchor="end">Konya</text><text x="563" y="346">'+target+'</text></g></svg>')+'</div>';
 }
 if(r.experiment==='sailing'){
   return svg('<rect width="700" height="392" fill="#103e4c"/>'+repeated(12,i=>'<path d="M0 '+(i*34)+'q44 -17 88 0t88 0t88 0t88 0t88 0t88 0t88 0t88 0" fill="none" stroke="#8fc9d425" stroke-width="1.2"/>')+
   repeated(6,i=>'<g class="wind" stroke="#91c3cd" stroke-width="3" fill="none" style="animation-delay:-'+i*.41+'s" transform="translate('+(73+110*i)+' 32)"><path d="M0 0v50m-8 -10 8 10 8 -10"/></g>')+
   '<path pathLength="1" class="traceLine sail" d="M220 344L487 261L220 178L487 95" fill="none" stroke-width="4" stroke="#ffd279"/>'+repeated(4,i=>'<g transform="translate('+(i%2?487:220)+' '+(344-i*83)+') scale('+(i%2?1:-1)+' 1)"><path d="M-23 6h47l-9 10h-29zM-16 1L7 -30v31z" fill="#fff4d6" stroke="#866e48" stroke-width="1"/></g>'));
 }
 if(r.experiment==='eclipse'){
  return svg('<rect width="700" height="392" fill="#061521"/><g stroke="#f4bf776e" stroke-width="2" fill="none"><path d="M113 100L346 196L624 313M113 292L346 196L624 79"/></g><circle cx="113" cy="196" r="96" fill="url(#sun5)"/><circle cx="83" cy="184" r="96" fill="#061521"/><path d="M346 26V191M346 201V366" stroke="#d7ba7f" stroke-width="7"/><circle cx="346" cy="196" r="4" fill="#ffe4b3"/><g transform="translate(630 196) scale(-.62 -.96)"><circle r="113" fill="#f8d998"/><circle cx="-35" cy="-15" r="113" fill="#061521"/></g><path class="traceLine" d="M195 238L346 196L597 125" pathLength="1" stroke="#ffffcf" stroke-width="3" fill="none"/>');
 }
 return '';
}



// All lesson actions run locally. The public version has no classroom or user identifiers.
const prompts6={
 tr:['Seçiminiz','Doğru yanıt','Birini seçin','Sesleri karşılaştırın','Öğrendiğim ilk kelime','İyiliğe dönüşen bilgi','İrlanda’dan mektup','Yeniden oynat'],
 en:['Your choice','Correct answer','Choose one','Compare the sounds','My first word','Knowledge put to good use','A letter from Ireland','Replay'],
 es:['Tu elección','Respuesta correcta','Elige una opción','Compara los sonidos','Mi primera palabra','Saber para hacer el bien','Una carta de Irlanda','Volver a ver'],
 fr:['Votre choix','Bonne réponse','Faites votre choix','Comparez les sons','Mon premier mot','Le savoir au service des autres','Une lettre d’Irlande','Rejouer'],
 de:['Ihre Wahl','Richtige Antwort','Bitte wählen','Klänge vergleichen','Mein erstes Wort','Mit Wissen Gutes tun','Ein Brief aus Irland','Erneut abspielen']
};
let lastPick=null;
function pickLesson(j) {
 const el=stage.querySelector('[data-vote="'+j+'"]');
 if(!el||el.disabled||document.querySelector('dialog[open]')||document.body.classList.contains('blank'))return;
 lastPick=Number(j);
 if(typeof classroomAdvance==='function') classroomAdvance();
 else if($('next'))$('next').click();
}
stage.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-vote]');
 if(el){ev.preventDefault();pickLesson(el.dataset.vote);return}
 const replay=ev.target.closest('[data-replay]');
 if(replay){const v=replay.querySelector('video');if(v){v.currentTime=0;v.play().catch(()=>{});}}
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.closest('input,select,textarea')||!stage.querySelector('.discovery'))return;
 if(/^[123]$/.test(e.key))pickLesson(+e.key-1);
});
function diagram6(r,langs,art){
 const words=prompts6[langs[0]],label=x=>langs.map(l=>prompts6[l][x]).join(' · ');
 if(r.quiz){
  const done=Number.isInteger(r.answer);
  if(!done)lastPick=null;
  const choices=r.quiz.map((answer,j)=>{
   const right=done&&r.answer===j,miss=done&&!right&&lastPick===j;
   const symbol=right?'✓':miss?'×':String.fromCharCode(65+j);
   return '<button type="button" data-vote="'+j+'" class="'+(right?'correct':miss?'miss':'')+'" '+(done?'disabled':'')+' aria-label="'+safe(answer)+'"><b>'+symbol+'</b><span lang="es">'+safe(answer)+'</span></button>'
  }).join('');
  const artbox=r.blind?(done?'<div class="trio6">'+['v3-hammer','v3-oud','v3-pipes'].map(fn=>'<div style="background-image:url(art/'+fn+'.webp)"></div>').join('')+'</div>':
  '<div class="listen6">'+repeated(3,n=>'<div>'+repeated(22,m=>'<i style="--h:'+(18+64*(.5+.5*Math.sin(m*(.35+n*.08)))*(.51+.49*Math.cos(n*3+m*2.1)))+'%;--t:'+(.055*m)+'s"></i>')+'</div>')+'</div>'):
  art==='maths.webp'?'<img src="art/abacus.webp" alt="105">':'<img alt="" src="art/'+art+'">';
  return '<div class="model discovery"><div class="picture6">'+artbox+'</div><div class="choices6">'+choices+'</div></div>';
 }
 if(r.experiment==='count'){
  return '<div class="model place6"><button type="button" class="rod6" data-replay aria-label="'+words[7]+'"><video class="beads6" aria-hidden="true" poster="art/abacus.webp" src="art/abacus.mp4" muted playsinline preload="none"></video><span aria-hidden="true">↻</span></button><div class="values6"><b>1</b><b>0</b><b>5</b></div></div>'
 }
 if(r.experiment==='name'){
  return '<div class="model lineage6"><b>al-Khwārizmī</b><i>↓</i><b>Algoritmi</b><i>↓</i><b>algorithm</b></div>'
 }
 if(r.experiment==='letter'){
  return '<div class="model gratitude6" lang="en"><small>IRELAND &nbsp; · &nbsp; 1847</small><blockquote>“a worthy example to the other great nations of Europe”</blockquote><div>❖</div></div>'
 }
 if(r.zoom){
  const sets={stars:['0.55 0.435','0.55 0.727'],brass:['0.528 0.575'],clock:['0.47 0.416']};
  return '<div class="model exhibit6 '+r.zoom+'"><img src="art/'+art+'" alt=""><div class="zooms6">'+sets[r.zoom].map((p,j)=>'<div><img src="art/'+art+'" alt="" class="crop6"></div>').join('')+'</div></div>'
 }
 return '';
}
function frame6(r,langs){
 const a=stage.firstElementChild;
 if(r.spirit)a.classList.add(r.final?'entrust6':'dawn6');
 if(r.zoom)a.classList.add('museum6');
 if(r.quiz){
  a.classList.add('quiz6');
  const d=document.createElement('div');d.className='rubric vote6';
  const key=Number.isInteger(r.answer)?1:r.blind?3:2;
  d.textContent=langs.map(l=>prompts6[l][key]).join('  /  ');
  a.querySelector('.nameblock').prepend(d);
 }
 const vid=stage.querySelector('.beads6');
 if(vid&&!window.matchMedia('(prefers-reduced-motion:reduce)').matches){
   vid.muted=true;vid.play().catch(()=>{});
 }
}

// Optional 3D demonstrations. The original reading and slide records are unchanged.
const reel7={
 tr:['Düzenekler nasıl çalışır?', '3B izle', '3B model', 'Slayt', 'Oynat', 'Üç boyutlu filmler'],
 en:['How things work','Watch in 3D','3D model','Slide','Play','3D films'],
 es:['Cómo funcionan los inventos','Ver en 3D','Modelo 3D','Diapositiva','Reproducir','Vídeos 3D'],
 de:['So funktioniert es','3D-Film','3D-Modell','Folie','Abspielen','3D-Filme'],
 fr:['Comment ça marche','Voir en 3D','Modèle 3D','Diapositive','Lire','Films 3D']
};
function mechanism7(p,k){
 const m=films.find(f=>f.slide7===p+1);
 if(!m)return null;
 if(isDetail())return !m.feature8 && k===0 ? m : null;
 return m.step8===k+1 ? m : null;
}
const name7=(f,l)=>f.names?.[l]||f.name;
const voices7=pair=>[...new Set([...pair.split('-'),'tr','en','es','de','fr'])];
function gallery7(lang,desk){
 const w=reel7[lang];
 const titles={
 tr:['Dersin üç filmi','İki ek keşif'],en:['Three films for the lecture','Two further discoveries'],es:['Tres vídeos para la clase','Dos descubrimientos más'],fr:['Trois films pour le cours','Deux découvertes de plus'],de:['Drei Filme zum Vortrag','Zwei weitere Entdeckungen']
 }[lang];
 return [true].map((main,i)=>'<h3 class="reelTitle">'+w[5]+' <span class="length8">'+('02:00')+'</span></h3><div class="machines7 '+(main?'core8':'optional8')+'">'+films.filter(f=>f.slide7&&f.feature8===main).map(f=>
 '<button type="button" '+(desk?'data-do="film/'+f.i+'"':'data-film="'+f.i+'"')+'><span class="still7"><img src="art/p'+f.i+'.webp" alt=""><span aria-hidden="true">▶</span></span><span class="caption7"><small>'+w[3]+' '+f.slide7+' &nbsp; · &nbsp; 0:24</small>'+safe(name7(f,lang))+'</span></button>').join('')+'</div>').join('');
}
function badge7(p,k,l){
 const f=mechanism7(p,k);if(!f)return '';
 const w=reel7[l];
 return '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2 22 7.5v9L12 22 2 16.5v-9zM2 7.5 12 13l10-5.5M12 13v9M7 5l10 5.5"/></svg><span>'+w[1]+'</span>'
}

function renderArt9({p,k,pair}){
 const s=slides[p],r=s.rows[k],langs=pair.split('-'),l=langs[0],panel=r.panel,stars=s.id===806;
 const cap=panel==='tile9'?'Darb-i Imam · Isfahan':stars?
  {tr:'Çağdaş model',en:'Modern model',es:'Modelo actual',fr:'Modèle contemporain',de:'Modernes Modell'}[l]:
  s.id===805?(panel==='bird9'?'The Met · 67.266.7.8r':'The Met · 2024.347'):'';
 const cardTitle=r.heading||s.title;
 const replay={tr:'Tekrar oynat',en:'Replay',es:'Volver a ver',fr:'Revoir',de:'Wiederholen'}[l];
 const chapter=chapters[s.ch],sub=labels4[l];
 const others=isDetail()?sub[2]:chapter.title[l];
 const src=r.source||(s.id===804?'https://islamansiklopedisi.org.tr/sulus':stars&&'https://mathigon.org/course/fractals/introduction');
 stage.innerHTML='<article class="slide gallery9 '+(stars?'stars9 ':'ink9 ')+(langs.length===1?'solo':'')+'">'+
 '<div class="mast"><img src="rosette.svg" alt="">Feel the Islamic Spirit<span>'+chapter.roman+' &nbsp; / &nbsp; '+safe(others)+'</span>'+
 (src?'<a class="story-source" target="_blank" rel="noopener noreferrer" href="'+safe(src)+'">'+sub[5]+' ↗</a>':'')+'<small>'+count(p+1)+' / '+slides.length+'</small></div>'+
 '<div class="nameblock"><div class="titles">'+langs.map(lang=>'<div lang="'+lang+'">'+safe(cardTitle[lang])+'</div>').join('')+'</div></div>'+
 '<div class="artBox9"><div class="work9" data-work="'+panel+'"></div></div>'+
 '<div class="thought">'+langs.map(lang=>'<section lang="'+lang+'"><div class="code">'+langNames[lang]+'</div><p>'+safe(r[lang])+'</p></section>').join('')+'</div>'+
 '<div class="artLine9"><span>'+safe(cap)+'</span>'+(panel==='panel9'||panel==='tile9'?'':'<button class="redo9" data-replay title="'+replay+' (R)" type="button"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>'+replay+'</button>')+'</div>'+
 '<div class="gems">'+(steps(s)>1?repeated(steps(s),j=>'<i class="'+(j===k?'lit':j<k?'past':'')+'"></i>'):'')+'</div></article>';
 replayArt9();
 fitSlide();document.fonts.ready.then(fitSlide);
 if(s.pics[k+1]){const im=new Image();im.src='art/'+s.pics[k+1]}
}
function replayArt9(){
 const el=stage.querySelector('[data-work]');if(!el)return;
 const a=el.dataset.work,y=!!el.closest('.stars9');
 el.innerHTML=y?yildiz9(a):hat9(a);
 if(y)startYildiz9(el,a);
 else if(typeof startHat9==='function')startHat9(el,a);
}
function fitArt9(){
 const box9=stage.querySelector('.artBox9');if(!box9)return;
 const work=box9.firstElementChild;
 work.style.transform='scale('+box9.clientWidth/850+')';
 if(stage.offsetWidth!==1440)return;
 const text=stage.querySelector('.thought'),tt=stage.querySelector('.titles');
 fit(tt,199,34);
 const paras=[...text.querySelectorAll('p')];
 let fs=paras.length===1?39:32;
 while(fs>=21){
   for(const x of paras)x.style.fontSize=fs+'px';
   if(text.scrollHeight<=text.clientHeight+1&&paras.every(e=>e.scrollWidth<=e.offsetWidth+1))break;
   fs--;
 }
}
stage.addEventListener('click',e=>{if(e.target.closest('.redo9'))replayArt9()});
document.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()!=='r'||e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.target.closest('input,select,textarea')||document.querySelector('dialog[open]'))return;
 const target=stage.querySelector('.redo9');if(target){e.preventDefault();target.click()}
});

/* Feel the Islamic Spirit V10 · The qalam and the looking glass.
   The alifs are teaching diagrams. All manuscript enlargements are unaltered
   regions of the local Met open-access files, with separate guide overlays. */
function hat9(panel) {
 const photo=(name,kind='')=>'<img class="'+kind+'" alt="" draggable="false" src="art/hat-'+name+'.webp">';
 const drawing=inner=>'<svg viewBox="0 0 850 550" width="850" height="550" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+inner+'</svg>';
 const frame=(x,y,w,h)=>'<i class="h9-edge" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"></i>';
 let work='';
 if(panel==='pen9') {
   work=photo('kalem','h9-nib')+'<i class="h9-shade"></i>'+frame(9,9,832,532);
 }
 if(panel==='ask9'||panel==='alif9')work=drawing(hat9Alif(panel==='alif9'));
 if(panel==='panel9'||panel==='mirror9'){
   // 3600 × 1444. The vertical axis of the ink falls at x ≈ 1803.
   work='<div class="h9-aperture">'+photo('levha','h9-print')+'</div>';
   if(panel==='mirror9'){
     work+='<i class="h9-rim"></i>'+drawing(`
       <g class="h9-axis">
         <path d="M425 40V510" fill="none" stroke="#342313" opacity=".48" stroke-width="4" stroke-dasharray="10 7"/>
         <path d="M425 40V510" fill="none" stroke="#fff0bc" stroke-width="2" stroke-dasharray="10 7"/>
       </g>
       <g class="h9-axisends" fill="#fff1c3" stroke="#57300e" stroke-width="1.6">
        <path d="M414 18L425 42L436 18L425 22Z M414 532L425 508L436 532L425 528Z"/>
       </g>`);
   } else work+=frame(12,106,826,338);
 }
 if(panel==='bird9'){
   // Bellini Album: the whole leaf on the left. Right-hand detail uses
   // x 250…1010, y 719…1479 of the 1620 × 2238 master. Trace inside the
   // outline, clear of the original ink. No redrawing of the inscription.
   work='<div class="h9-leaf">'+photo('tavus')+'</div><div class="h9-tail">'+
     '<div class="h9-lens">'+photo('tavus')+
     '<svg viewBox="250 719 760 760" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
     '<g fill="none" stroke-linecap="round">'+
     ['M598 872 C456 900 419 1140 597 1326','M626 873 C821 899 858 1181 620 1328'].map(d=>
       '<path class="h9-trail" pathLength="100" d="'+d+'" stroke="#372c15" stroke-width="8"/>'+
       '<path class="h9-trail h9-strand" pathLength="100" d="'+d+'" stroke="#ffda6a" stroke-width="4"/>'
     ).join('')+'</g></svg></div></div>';
 }
 return work?'<div class="h9-stage h9-'+panel+'" aria-hidden="true">'+work+'</div>':'';
}
function hat9Alif(measure) {
 // The reference height is seven 42-unit diagonal spans. Both letters have
 // exactly the same proportions, including the pen width and ink marks.
 const lozenge=(j,delay)=>'<g transform="translate(74 '+(21+42*j)+')"><g class="h9-dot" style="--h9-t:'+(delay+.215*j).toFixed(3)+'s"><path d="M0-20.6L20.6 0L0 20.6L-20.6 0Z" fill="url(#h9-red)"/><path d="M-16 0L0-16" stroke="#edaf6f" stroke-width=".85" opacity=".64"/></g></g>';
 const letter=(x,y,size,delay)=>`
   <g transform="translate(${x} ${y}) scale(${size})" style="--h9-t:${delay}s">
    ${measure?`<g class="h9-align" stroke="#846027" stroke-width="1.25" fill="none">
     <path d="M-38 0H106 M-38 294H106" stroke-dasharray="5 4"/>
     <path d="M-38 0H-22 M90 0H106 M-38 294H-22 M90 294H106" stroke-width="2"/>
    </g>`:''}
    <g class="h9-ink">
     <path fill="url(#h9-black)" d="M-15 0Q-3 4 9 20L9 28Q29 23 34 12Q35 35 8 38C8 126 15 207 13 247Q12 281 1 294C3 258 -5 156 -10 74L-14 25Q-17 11 -15 0Z"/>
     <path d="M-12 5Q-9 11 -10 27L-5 85 M-2 131L5 247" stroke="#625540" opacity=".30" stroke-width=".9" fill="none"/>
    </g>
    ${measure?Array.from({length:7},(_,j)=>lozenge(j,delay)).join(''):`
     <g class="h9-qalam">
       <g transform="rotate(31)">
         <path d="M-8 0L-14 -47 -17 -805H18L14 -42L9 -4Z" fill="url(#h9-wood)" stroke="#412409" stroke-width=".8"/>
         <path d="M-8.2 0L-14 -47Q-4 -64 14 -42L9 -4Z" fill="url(#h9-cut)"/>
         <path d="M-8.5 0L-10 -12L-8 -9L-7 -14L-3 -11L-2 -14L0 -12L4 -17L6 -13L8 -17L10 -13L9 -4Z" fill="#141b21"/>
         <path d="M0 -2L-1 -44 M-11 -51L-14 -790 M-8 -59L-9 -781 M10 -52L11 -800" stroke="#3d1b07" fill="none" opacity=".63" stroke-width=".8"/>
         <path d="M-6 -6L-6 -14 M-8 -20L-10 -46 M-6 -59L-8 -805" stroke="#fff5ce" fill="none" opacity=".75" stroke-width="1.25"/>
       </g>
     </g>`}
   </g>`;
 const corners=[0,1,2,3].map(i=>`
  <g transform="translate(${i%2?827:23} ${i>1?527:23}) scale(${i%2?-1:1} ${i>1?-1:1})">
   <path d="M0 68V0H68L40 10H20L10 20V40Z" fill="#153b48"/>
   <path d="M0 70L10 40L26 26L40 10L70 0M0 26H26V0" stroke="#ab7326" fill="none" stroke-width="1.4"/>
   <path d="M2 10Q14 14 10 2L19 10Q7 6 10 19Z" fill="#f1ce86"/>
  </g>`).join('');
 return `<defs>
  <radialGradient id="h9-vellum" cx="46%" cy="43%" r=".71"><stop stop-color="#fff3d5"/><stop offset=".72" stop-color="#f4dfb3"/><stop offset="1" stop-color="#c79c5f"/></radialGradient>
  <linearGradient id="h9-wood"><stop stop-color="#45230b"/><stop offset=".07" stop-color="#9a5918"/><stop offset=".26" stop-color="#ecb957"/><stop offset=".6" stop-color="#b97828"/><stop offset=".82" stop-color="#894813"/><stop offset="1" stop-color="#4e2707"/></linearGradient>
  <linearGradient id="h9-cut"><stop stop-color="#ae631c"/><stop offset=".25" stop-color="#fddb95"/><stop offset=".74" stop-color="#dfa14b"/><stop offset="1" stop-color="#9c5817"/></linearGradient>
  <linearGradient id="h9-red" x2=".45" y2="1"><stop stop-color="#be3d2c"/><stop offset=".65" stop-color="#9a2315"/><stop offset="1" stop-color="#641309"/></linearGradient>
  <linearGradient id="h9-black" x2=".15" y2="1"><stop stop-color="#272128"/><stop offset=".33" stop-color="#0b1821"/><stop offset="1" stop-color="#080f18"/></linearGradient>
  <filter id="h9-fibre" x="0" y="0" width="100%" height="100%" filterUnits="objectBoundingBox"><feTurbulence baseFrequency=".42 .48" numOctaves="3" seed="33" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/></filter><pattern id="h9-grain" width="122" height="122" patternUnits="userSpaceOnUse"><rect width="122" height="122" filter="url(#h9-fibre)"/></pattern>
 </defs>
 <rect width="850" height="550" fill="url(#h9-vellum)"/>
 <rect width="850" height="550" fill="url(#h9-grain)" opacity=".21" style="mix-blend-mode:multiply"/>
 <g stroke="#926029" fill="none">
   <rect x="11" y="11" width="828" height="528"/>
   <rect x="17" y="17" width="816" height="516" stroke-width="2.5"/>
   <rect x="23" y="23" width="804" height="504"/>
   <path d="M425 69V238 M425 312V481 M413 275L425 251L437 275L425 299Z" opacity=".75"/>
   <path d="M425 259L431 275L425 291L419 275Z" fill="#173749"/>
 </g>${corners}
 ${letter(207,179.45,.65,.18)}
 ${letter(568,83.9,1.30,measure?1.90:1.85)}`;
}

/*
 * V10. Original mathematical illustration. The Darb-i Imam photograph is
 * presented separately. No historical claim is made by this construction.
 * A child is placed at 3R/2 along a tip. Its radius is R/4, so its complete
 * family fits into a radius-R/2 disk tangent to the parent, with no overlaps.
 */
function yildiz9(panel) {
  const site=panel==='tile9';
  return '<div class="s9-illumination'+(site?' s9-mosaic':'')+'">'+
    (site?'<img src="art/hat-isfahan.jpg" alt="Darb-i Imam, Isfahan" decoding="async">':
      '<canvas aria-hidden="true" width="850" height="600"></canvas>')+'</div>';
}
function startYildiz9(element,panel) {
  if(!element)return;
  if(panel==='tile9'){
    // Prepare the procedural plate while the audience studies the original.
    const warm=()=>{if(element.isConnected)gildedStudy9(null,'prepare9')};
    if(window.requestIdleCallback)window.requestIdleCallback(warm,{timeout:1800});
    else setTimeout(warm,500);
    return;
  }
  const canvas=element.tagName==='CANVAS'?element:element.querySelector('.s9-illumination>canvas');
  if(canvas) gildedStudy9(canvas,panel);
}
const gildedStudy9=(()=>{
  'use strict';
  const PI=Math.PI, TAU=PI*2, W=850,H=600,R=136, big=229;
  const clamp=a=>Math.max(0,Math.min(1,a));
  const ease=a=>(a=clamp(a), a*a*(3-2*a));
  const soft=a=>(a=clamp(a),a*a*a*(10+a*(-15+6*a)));
  const rays=Array.from({length:8},(_,i)=>[Math.sin(i*PI/4),-Math.cos(i*PI/4)]);
  function random(seed){let v=seed>>>0;return ()=>((v=Math.imul(1664525,v)+1013904223>>>0)/4294967296)}
  function board(w,h=w){
    const a=document.createElement('canvas');a.width=w;a.height=h;return a;
  }
  const gradient=(g,colors)=>{
    colors.forEach((c,i)=>Array.isArray(c)?g.addColorStop(...c):g.addColorStop(i/(colors.length-1),c));return g;
  };
  const metal=['#af6625','#f5bf5e','#fff2a0','#da9536','#9e5b1d','#fac965','#ffefac','#d59939','#fff1a1','#ba7422'];
  const shaft=(c,x,y,a,b,colors=metal)=>gradient(c.createLinearGradient(x,y,a,b),colors);
  const pool=(c,x,y,r,colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
  function shape(c,d,fill,stroke,width=1){
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function circle(c,x,y,r,fill,stroke,width){
    const p=new Path2D();p.arc(x,y,r,0,TAU);shape(c,p,fill,stroke,width);
  }
  function spin(c,count,draw,start=0){
    c.save();c.rotate(start);
    for(let i=0;i<count;i++){draw(i);c.rotate(TAU/count)}
    c.restore();
  }
  function star(radius,ratio=.635){
    const p=new Path2D();
    for(let j=0;j<16;j++){
      const r=(j%2?ratio:1)*radius;
      p.lineTo(r*Math.sin(j*PI/8),-r*Math.cos(j*PI/8));
    }
    p.closePath();return p;
  }
  // Pigment atop short paper fibres. This only textures procedural artwork.
  function burnish(c,seed,amount){
    const pick=random(seed),w=c.canvas.width,h=c.canvas.height;
    const pixels=c.getImageData(0,0,w,h),buf=pixels.data;
    const stripe=new Float32Array(w);
    for(let x=0;x<w;x++)stripe[x]=(pick()-.5)*.25;
    for(let y=0,i=0;y<h;y++){
      const fibre=(pick()-.5)*.26;
      let wash=0;
      for(let x=0;x<w;x++,i+=4){
        if(buf[i+3]<1)continue;
        const n=pick();
        wash=wash*.91+(n-.5)*.16;
        const light=amount*(wash+fibre+stripe[x]+(n-.5)+(n<.025?-.4:0));
        buf[i]+=light;buf[i+1]+=light*.91;buf[i+2]+=light*.8;
      }
    }
    c.putImageData(pixels,0,0);
  }
  function jewel(c,x,y,r,red){
    circle(c,x,y,r*1.12,'#211622','#ffedab',r*.1);
    circle(c,x,y,r,pool(c,x-r*.37,y-r*.45,1.65*r,red?['#ffeec2','#ff9b67','#d03628','#7b0e1e','#ff6c41']:['#fffcc9','#83fff3','#02bfb8','#066c86','#7eefea']));
    circle(c,x-r*.32,y-r*.46,r*.17,'#fffedd');
  }
  // The eight arabesques are drawn at full resolution once; the camera uses
  // increasingly fine copies of the same eight-pointed geometrical silhouette.
  function gild(size,lod){
    const a=board(size),c=a.getContext('2d',{willReadFrequently:true});
    c.translate(size/2,size/2);c.scale(size/2100,size/2100);
    c.lineJoin='round';c.lineCap='round';
    const gold=shaft(c,-870,-660,820,890);
    const top=shaft(c,-730,-990,750,970,['#ffdb66','#fff9c6','#c48325','#f9bf4e','#fffad4','#f3ab37']);
    const deep=pool(c,-230,-480,1250,['#176587','#0c3790','#08246a','#031632']);
    const aqua=pool(c,-120,-760,1410,['#a3f6de','#08b9b4','#008792','#006485','#18bcc4']);
    shape(c,star(998),gold,'#180e21',10);
    shape(c,star(985),null,top,9);
    shape(c,star(953),deep,'#61320f',11);
    if(lod<1){
      shape(c,star(819,.61),'#49dbd3');
      shape(c,star(440,.64),'#ffdc76');circle(c,0,0,157,'#d75826');
      return a;
    }
    if(lod===1){
      shape(c,star(897),'#29d7cf','#fff7b4',11);
      spin(c,8,()=>{
        shape(c,'M0 -879L201 -502 0 -263Z','#0a7c9b');
        shape(c,'M0 -761L100 -526 0 -345 -100 -526Z','#08215e','#ffe08c',24);
        shape(c,'M0 -680L49 -558 0 -448 -49 -558Z','#a4ffe7');
        c.save();c.rotate(PI/8);
        shape(c,'M0 -579L111 -340 0 -272 -111 -340Z','#ffcf64','#062445',11);
        circle(c,0,-418,23,'#a52721');c.restore();
      });
      circle(c,0,0,439,'#092969');
      for(const off of [0,PI/4]){
        c.save();c.rotate(off);shape(c,'M0 -463L463 0 0 463 -463 0Z',null,'#ffd873',53);
        c.restore();
      }
      shape(c,star(298,.62),'#3cd9cc','#fdfbb9',16);
      jewel(c,0,0,100,true);
      return a;
    }
    shape(c,star(939),null,'#ffda80',5);
    shape(c,star(894),aqua,gold,12);
    spin(c,8,i=>{
      shape(c,'M0 -886 L-217 -523 0 -255 Z',i%3===0?'#9affea70':'#84fff453');
      shape(c,'M0 -886 L217 -523 0 -255 Z','#0643786b');
      shape(c,'M0 -807 L145 -532 0 -343 -145 -532 Z',deep,top,16);
      shape(c,'M0 -780 L128 -532 0 -372 -128 -532 Z',null,'#89e5cf',5);
      {
        for(const side of [1,-1]){
          c.save();c.scale(side,1);
          // Split palmette enclosing an ornamental blossom.
          shape(c,'M1 -722 Q48 -660 31 -620 Q17 -581 56 -566 Q86 -558 91 -593 C124 -536 84 -503 54 -519 Q33 -527 50 -552 Q35 -526 8 -525 Q42 -493 22 -456 Q25 -493 1 -500',gold,'#2c1b27',4);
          shape(c,'M3 -712 Q20 -659 13 -630 Q7 -613 26 -592 Q10 -629 29 -650 L3 -712 Z','#fff1b4');
          shape(c,'M6 -553 C-29 -622 67 -668 75 -595 C76 -582 58 -561 51 -586 Q61 -580 61 -593',null,top,5);
          shape(c,'M96 -557 Q77 -554 74 -522 Q96 -529 96 -557','#88eee5');
          circle(c,73,-622,5.8,'#fff9d6');
          c.restore();
        }
        jewel(c,0,-600,27,true);
        shape(c,'M0 -431 L-219 -525 0 -874 219 -525 Z',null,'#fffcea',3);
        for(let s=0;s<8;s++){
          const t=s/8;
          for(const sign of [-1,1])circle(c,sign*(12+215*t),-910+t*357,3.8,'#ffe893');
        }
      }
      jewel(c,0,-840,12,false);
    });
    spin(c,8,()=>{
      shape(c,'M0 -569 L124 -364 0 -223 -124 -364 Z',gold,'#492610',7);
      shape(c,'M0 -551 L112 -365 0 -238 -112 -365Z',null,'#ffface',4);
      shape(c,'M0 -508 L83 -365 0 -269 -83 -365 Z',deep,'#1d242e',6);
      shape(c,'M0 -487 L69 -365 0 -289 -69 -365 Z',aqua,top,5);
      shape(c,'M0 -473 L58 -365 0 -315Z','#02344490');
      jewel(c,0,-394,24,true);
    },PI/8);
    // Woven double band. The foreground segment alternates at each crossing.
    for(const off of [0,PI/4]){
      c.save();c.rotate(off);shape(c,'M0 -463L463 0 0 463 -463 0Z',null,'#031637',59);
      shape(c,'M0 -463L463 0 0 463 -463 0Z',null,gold,43);
      shape(c,'M0 -463L463 0 0 463 -463 0Z',null,'#fff0ae',6);
      c.restore();
    }
    spin(c,4,()=>{
      c.lineCap='butt';
      shape(c,'M72 -391L208 -255',null,'#031637',59);
      shape(c,'M71 -392L209 -254',null,gold,43);
      shape(c,'M70 -393L210 -253',null,'#fff0ae',6);
    });
    circle(c,0,0,300,deep,top,9);
    shape(c,star(298,.58),gold,'#37171d',5);
    shape(c,star(259,.57),'#09265a',top,6);
    spin(c,8,()=>{
      shape(c,'M0 -222 Q-71 -155 0 -74 Q71 -155 0 -222Z',top,'#13243c',6);
      shape(c,'M0 -205 Q-40 -150 0 -110 Q40 -150 0 -205Z','#28c3b4');
      shape(c,'M0 -197 Q-32 -154 0 -125Z','#94fce0');
      c.save();c.rotate(PI/8);
      circle(c,0,-240,18,'#ffeab1','#9d6427',4);circle(c,0,-212,5,'#ffdc84');
      c.restore();
    });
    circle(c,0,0,82,gold,'#251630',7);
    jewel(c,0,0,58,true);
    if(lod>1)burnish(c,441,32);
    return a;
  }
  function field(){
    const a=board(W*2,H*2),c=a.getContext('2d',{willReadFrequently:true}),pick=random(9465);
    c.scale(2,2);c.lineJoin='round';c.lineCap='round';
    c.fillStyle=pool(c,409,245,486,['#12436c','#0b2c52','#071739','#04112a']);
    c.fillRect(0,0,W,H);
    // The blue ground carries a quiet lattice of intersecting girih bands.
    c.save();
    for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){
      c.save();c.translate(425+i*94,300+j*94);
      const oct=new Path2D();
      for(let k=0;k<8;k++)oct.lineTo(51*Math.sin(k*PI/4+PI/8),51*Math.cos(k*PI/4+PI/8));
      oct.closePath();
      shape(c,oct,null,'#70b5be16',.62);
      c.rotate(PI/8);
      shape(c,star(44,.54),null,'#67bec014',.75);
      shape(c,star(41,.54),null,'#69abb917',.45);
      c.restore();
    }
    c.restore();
    const gold=shaft(c,120,36,735,544);
    c.save();c.translate(425,300);
    circle(c,0,0,277,pool(c,0,0,278,['#0d588698','#0e355f5d','#071532bd']),'#efc872cb',.85);
    circle(c,0,0,281,null,'#65c5c1a6',.56);
    circle(c,0,0,272,null,'#b8986566',.55);
    spin(c,8,()=>{
      // Fine lines remain visibly secondary to the recursive construction.
      c.save();c.rotate(PI/8);
      shape(c,'M0 -273L27 -199 0 -95 -27 -199Z M0 -269V-135',null,'#88bebc65',.58);
      shape(c,'M0 -255Q17 -218 0 -183Q-17 -218 0 -255Z','#38a4a32b','#b594566d',.65);
      shape(c,'M0 -235L3 -217 0 -205 -3 -217Z','#ebd590bb');
      c.restore();
      for(let i=1;i<16;i++){
        let ang=i*PI/64;
        circle(c,279*Math.sin(ang),-279*Math.cos(ang),.73,i%2?'#8cada8':'#d9b875');
      }
    });
    c.restore();
    // Four illuminated corner panels, each with an S-scroll and paired leaves.
    for(const sx of [-1,1])for(const sy of [-1,1]){
      c.save();c.translate(sx<0?W:0,sy<0?H:0);c.scale(sx,sy);
      const leaf=shaft(c,12,22,173,148);
      const blue=shaft(c,36,18,193,242,['#143e77','#102859','#065073','#093653']);
      shape(c,'M11 11H305Q183 37 157 128Q145 153 113 169C68 191 83 255 11 292Z',blue,leaf,.95);
      shape(c,'M11 11H305C210 45 191 84 157 128Q143 151 113 169C68 191 83 255 11 292V279C55 234 43 187 100 152Q125 138 141 112Q170 49 276 11Z','#09334c',leaf,1.55);
      shape(c,'M11 21H216Q154 49 132 102Q119 130 88 148Q40 173 16 250Z','#071b3b','#d0aa61',1.2);
      shape(c,'M220 21 Q164 66 134 127 Q121 143 88 160 Q62 178 49 217',null,'#42968f',1.1);
      shape(c,'M14 242 Q50 191 12 154 Q69 166 80 96 Q158 94 157 36 Q175 42 211 14 L14 14 Z','#0b335e',leaf,1.6);
      shape(c,'M13 123C55 72 115 100 103 43C101 32 85 21 80 35C77 46 88 53 92 44M32 104C76 79 61 50 49 42 M85 89C32 126 51 159 33 184 C22 201 6 179 23 173',null,leaf,1.28);
      // A fine, gold split leaf, repeated along two different stems.
      function frond(x,y,angle,scale){
        c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
        const leafGold=shaft(c,-18,-38,17,-12,['#a36221','#ffe091','#c99135','#fff4b2','#cf8536']);
        shape(c,'M0 0C-29 -10 -29 -36 0 -51 Q1 -32 13 -34Q5 -45 20 -55C18 -28 38 -28 15 -12Q10 -10 7 -16Q7 -6 0 0Z',leafGold,'#102637',1.35);
        shape(c,'M0 -2Q-20 -18 -6 -38Q-11 -19 0 -2M4 -6Q-2 -16 13 -28Q9 -24 4 -6Z','#094b52');
        shape(c,'M-1 -6 Q-11 -13 -8 -25 Q-2 -14 -1 -6Z','#aeebce');
        c.restore();
      }
      function flower(x,y,r){
        c.save();c.translate(x,y);c.scale(r/12,r/12);
        spin(c,6,()=>{
          shape(c,'M0 -12Q7 -8 0 -1Q-7 -8 0 -12','#119994','#f8db8a',.82);
          shape(c,'M0 -10L1.5 -6 0 -5 -1.5 -6Z','#9ce4ba');
        });
        jewel(c,0,0,2.85,true);c.restore();
      }
      frond(54,79,-.77,.9);frond(99,68,.67,.74);frond(42,143,-.48,.67);
      frond(87,139,.98,.64);frond(134,60,1.07,.55);frond(39,221,.55,.56);
      flower(33,36,12);flower(70,87,13);flower(86,42,8);flower(33,165,9);flower(135,82,7);
      // Long tendrils ease the transition from the border into the circular field.
      shape(c,'M25 281 C86 254 61 198 111 184 C155 172 135 239 107 218 C86 199 128 191 120 205 M143 176Q180 143 193 106 Q226 44 301 29',null,'#bb925c',1.05);
      shape(c,'M91 240 Q96 211 122 227 Q100 224 92 259 Q85 284 61 286 Q82 274 91 240 M157 169Q184 144 180 170 Q175 185 146 195Q157 187 157 169Z','#108c8c','#e6c060',.75);
      shape(c,'M219 85Q236 51 278 49Q244 61 246 73Q222 90 219 85Z',shaft(c,228,61,258,69),'#785b47',.64);
      shape(c,'M50 286 C73 267 69 260 84 234 C92 218 101 200 89 190 M148 196Q192 164 236 63 Q243 47 273 49',null,leaf,.78);
      shape(c,'M29 275Q63 234 66 211Q69 251 29 275M22 23Q72 11 65 34Q59 60 90 52Q60 66 55 41Q53 21 22 23',shaft(c,27,13,67,253),'#e5c97b',.61);
      shape(c,'M68 53Q88 74 114 34 Q142 0 169 39Q158 56 140 35 Q129 20 111 51Q90 81 68 53',leaf,null);
      shape(c,'M21 100Q24 81 35 80 Q40 83 36 88 Q27 90 24 102 C34 98 39 93 48 99Q29 100 19 112Z',leaf,null);
      shape(c,'M42 20C93 17 111 32 139 20M28 116C84 104 39 83 80 77 C114 72 152 64 149 32',null,'#f3d072',.75);
      flower(119,205,7.2);flower(144,167,9);flower(195,101,6.8);
      for(let j=0;j<15;j++)circle(c,14+j*8,17,1.05,'#eac47a');
      c.restore();
    }
    // Thin gold leaf, dry-brushed sage and four strips of outlined gilding.
    for(const [d,w,k] of [[3,6,'#020b19'],[5,2,gold],[8,.7,'#fff2ac'],[10,2,'#0e8587'],[12,.92,gold]]){
      c.lineWidth=w;c.strokeStyle=k;c.strokeRect(d,d,W-2*d,H-2*d);
    }
    for(let j=0;j<2900;j++){
      const x=pick()*(W-32)+16,y=pick()*(H-32)+16;
      circle(c,x,y,.1+.65*pick(),pick()>.7?'#ffd16c55':'#bbf2de29');
    }
    burnish(c,886,13);
    return a;
  }
  function atlas(){
    const stamps=[gild(1344,2)];
    for(const sz of [672,336,168,84,42,21,11,6]){
      if(sz===168 || sz===42){stamps.push(gild(sz,sz===168?1:0));continue}
      const a=board(sz);
      a.getContext('2d').drawImage(stamps[stamps.length-1],0,0,sz,sz);
      stamps.push(a);
    }
    return stamps;
  }
  function flare(){
    const a=board(260),c=a.getContext('2d');
    c.translate(130,130);circle(c,0,0,129,pool(c,0,0,129,['#ffffe7','#ffe7a084','#ffb92c24','#ffb92c00']));
    spin(c,4,i=>{shape(c,'M0 -123 L7 -6 0 0 -7 -6Z',shaft(c,0,-119,0,0,['#fff5ae00','#fff5ae9a','#fffef7']))});
    circle(c,0,0,10,'#ffffe1');return a;
  }
  let art;
  function prepare(){if(!art)art={paper:field(),stars:atlas(),shine:flare()};return art}
  const steps={seed9:0,ring9:1,cluster9:2,universe9:3,journey9:4};
  const runTime=[2180,2880,2230,2200,11300];
  return (canvas,panel)=>{
    if(panel==='prepare9'){prepare();return}
    const step=steps[panel];
    if(step==null)return;
    if(canvas._stopY9)canvas._stopY9();
    const prefs=window.matchMedia('(prefers-reduced-motion: reduce)');
    const {paper,stars,shine}=prepare();
    const c=canvas.getContext('2d',{alpha:false});
    const ratio=clamp((canvas.getBoundingClientRect().width*devicePixelRatio/W)-1)+1;
    const density=ratio>1.55?2:1.5;
    canvas.width=Math.round(W*density);canvas.height=Math.round(H*density);
    c.setTransform(density,0,0,density,0,0);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
    const journey=step===4;
    function flash(x,y,r,opacity){
      if(r<.1||opacity<=0)return;
      c.globalAlpha=opacity;c.drawImage(shine,x-r,y-r,r*2,r*2);c.globalAlpha=1;
    }
    function stamp(x,y,r){
      const diam=r*2.1;
      const mip=Math.max(0,Math.min(8,Math.log2(1344/(diam*density))-.14));
      const li=Math.floor(mip),blend=ease((mip-li-.17)/.66);
      const px=x-diam/2,py=y-diam/2;
      if(blend<1)c.drawImage(stars[li],px,py,diam,diam);
      if(blend>0){
        c.globalAlpha*=blend;
        c.drawImage(stars[li+1],px,py,diam,diam);
      }
    }
    function timedFrame(ms){
      c.drawImage(paper,0,0,W,H);
      let z=1;
      if(journey){
        // Continuous optical travel. Every fourfold enlargement centres the
        // next upper child exactly. The top limit point never leaves the frame.
        const over=clamp((ms-700)/9900);
        const travel=3*over;
        const q=travel-Math.floor(travel);
        const curve=travel-Math.sin(TAU*q)/TAU;
        z=Math.pow(4,curve);
      }
      const radius=journey?R*z:step===0?big:step===1?big+(R-big)*soft(ms/940):R;
      const yy=journey?300+2*R*(z-1):300;
      const level=journey?Math.floor(3+Math.log(z)/Math.log(4)+.52):step;
      const revealAt=[0,530,80,80];
      const cascades=[0,120,90,88];
      function branch(x,y,r,g,delay=0){
        if((x-425)**2+(y-300)**2>(275+2*r)**2)return;
        const fresh=!journey&&g===step;
        const age=fresh?ms-revealAt[step]-delay:0;
        if(fresh&&age<0)return;
        const emerge=fresh?ease(age/(step===0?1020:660)):1;
        const transparency=journey&&g>3?ease((r-1.06)/.9):1;
        const shown=r*(.85+.15*emerge);
        if(transparency*emerge>.001&&y-r<577&&y+r>23&&x-r<703&&x+r>147){
          c.globalAlpha=transparency*emerge;
          stamp(x,y,shown);c.globalAlpha=1;
          if(fresh&&g>0&&age<1050){
            flash(x,y-shown*.22,4+1.12*r,.81*Math.sin(PI*clamp(age/1050))**2);
          }
        }
        if(g<level){
          const d=r*1.5,next=r*.25;
          for(let j=0;j<8;j++){
            const ray=rays[j];
            const gap=journey?0:delay+(g===0?j*cascades[step]:g===1?j*48:j*18);
            branch(x+d*ray[0],y+d*ray[1],next,g+1,gap);
          }
        }
      }
      // The quiet illuminated margin stays fixed as a passe-partout.
      c.save();c.beginPath();c.arc(425,300,275,0,TAU);c.clip();
      branch(W/2,yy,radius,0);
      if(step===0&&ms>640&&ms<2050){
        const u=clamp((ms-640)/1410);
        const radians=TAU*u;
        flash(425+radius*Math.sin(radians)*.89,300-radius*Math.cos(radians)*.89,40,.57*Math.sin(PI*u));
      }
      if(journey){
        const u=clamp(ms/1450);
        flash(425,28+68*z,70,.86*Math.sin(PI*u)**2);
        const arrived=clamp((ms-10120)/1180);
        flash(425,300,52,.53*Math.sin(PI*arrived)**2);
      }
      c.restore();
    }
    let handle=0,last=-Infinity;
    const start=performance.now(),end=runTime[step];
    function tick(now){
      if(!canvas.isConnected){cancelAnimationFrame(handle);return}
      const t=prefs.matches?end:Math.min(end,Math.max(0,now-start));
      if(t===end||t-last>=14){timedFrame(t);last=t}
      if(t<end)handle=requestAnimationFrame(tick);
      else canvas._stopY9=null;
    }
    canvas._stopY9=()=>cancelAnimationFrame(handle);
    tick(start);
  };
})();

// Local enlarge/restore state only. The projection receives a boolean.
function mountFocus10(l){
 const source=stage.querySelector('.qr10,.canvas10,.folioPiece,.exhibit6,.stele');
 if(!source)return;
 const large={tr:'Görseli büyüt',en:'Enlarge image',es:'Ampliar imagen',de:'Bild vergrößern',fr:'Agrandir l’image'}[l];
 const close={tr:'Derse dön',en:'Return to slide',es:'Volver a la diapositiva',de:'Zurück zur Folie',fr:'Retour à la diapositive'}[l];
 const b=document.createElement('button');b.className='lens10';b.type='button';b.title=large+' (Z)';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded','false');b.dataset.close=close;
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7 M10 6v8M6 10h8"/></svg>';
 source.appendChild(b);
 b.onclick=()=>toggleFocus10();
}
function setFocus10(on){
 const el=stage.querySelector('.lens10'), layer=stage.querySelector('.zoom10');if(!el)return;
 if(!on){layer?.remove();el.setAttribute('aria-expanded','false');return}
 if(layer)return;
 const src=el.parentElement,frame=document.createElement('div'), img=src.querySelector('img'),isGraph=src.classList.contains('canvas10');
 frame.className='zoom10';frame.setAttribute('role','dialog');frame.setAttribute('aria-label',el.title);
 const box=document.createElement('div');box.className='zoomBox10';
 if(isGraph){
   const child=src.firstElementChild.cloneNode(true);
   child.style.transform='';child.className='zoomGraph10';box.appendChild(child);
 } else{
   const photo=document.createElement('img');
   const bg=src.querySelector('.tablet8');
   if(img){photo.src=img.src;photo.alt=img.alt}
   else if(bg)photo.src=getComputedStyle(bg).backgroundImage.slice(5,-2);
   else return;
   box.appendChild(photo);
 }
 frame.appendChild(box);const back=document.createElement('button');back.type='button';back.title=el.dataset.close+' (Z)';back.textContent='↩  '+el.dataset.close;back.onclick=()=>toggleFocus10();frame.appendChild(back);
 stage.appendChild(frame);el.setAttribute('aria-expanded','true');
 frame.addEventListener('touchend',e=>e.stopPropagation());
 frame.addEventListener('touchstart',e=>e.stopPropagation());
 box.onclick=()=>toggleFocus10();
 if(isGraph)fitZoom10();
}
function fitZoom10(){
 const g=stage.querySelector('.zoomGraph10');if(!g)return;
 const pad=g.parentNode;let z=Math.min((pad.clientWidth-12)/800,(pad.clientHeight-12)/510);
 if(stage.offsetWidth<800)z=Math.max(z,.85);
 g.style.zoom=z;
}
function toggleFocus10(){
 if(!stage.querySelector('.lens10'))return;
 if(typeof send==='function' && typeof room!=='undefined' && room){send('zoom10');return}
 setFocus10(!stage.querySelector('.zoom10'));
 if(typeof share==='function')share();
}
window.addEventListener('keydown',event=>{
 if(!stage.querySelector('.lens10')||event.altKey||event.ctrlKey||event.metaKey||document.querySelector('dialog[open]')||event.target.matches('input,textarea,select'))return;
 if(event.key.toLowerCase()==='z'||(event.key==='Escape'&&stage.querySelector('.zoom10'))){
 event.preventDefault();event.stopImmediatePropagation();toggleFocus10()
 }
},true);
window.addEventListener('resize',()=>requestAnimationFrame(fitZoom10));

function fitPaper10(){
 const e=stage.querySelector('.paper10');if(!e||e.classList.contains('contents10'))return;
 const figure=e.querySelector('.canvas10');
 if(figure){
   const z=figure.clientWidth/800;
   figure.firstElementChild.style.transform='scale('+z+')';
   figure.style.height=510*z+'px';
 }
 if(stage.offsetWidth!==1440)return;
 const copy=e.querySelector('.copy10'), title=copy.querySelector('.heading10'), words=[...copy.querySelectorAll('p')];
 title.style.fontSize='';words.forEach(w=>w.style.fontSize='');
 let size=parseFloat(getComputedStyle(title).fontSize),b=parseFloat(getComputedStyle(words[0]).fontSize);
 for(let i=0;i<80 && copy.scrollHeight>copy.clientHeight+1;i++){
  if((size>42&&size>=b*1.9)||b<=21)title.style.fontSize=(--size)+'px';
  else {b--;words.forEach(w=>w.style.fontSize=b+'px')}
 }
}
function paper10(p,k,langs){
 const s=slides[p],r=s.rows[k],ch=chapters[s.ch],l=langs[0],titles=r.heading||s.title;
 const figure=r.figure==='wordplate'?wordPlate10(r,langs):r.figure==='atlas10'&&r.step>2?regional10(r,langs):r.figure==='atlas10'?atlas10(r,langs):r.figure==='umran'?umran10(r,langs):r.figure==='reason'?reason10(r,langs):r.figure==='tools10'?tools10(r,langs):r.figure==='building'?building10(r,langs):r.figure==='base'?temel10(r,langs):r.figure==='science'?ilm10(r,langs):'';
 const folio=figure?' graph10':(r.gate?' gate10':r.cover10?' cover10':(p%2===0?' invert10':''));
 const header=langs.map(a=>'<div lang="'+a+'">'+safe(titles[a])+'</div>').join('');
 const seal=r.seal?'<span class="seal10" lang="ar" dir="rtl">'+safe(r.seal)+'</span>':'';
 const rail=chapters.map((a,j)=>'<span class="'+(j===s.ch?'selected':j<s.ch?'done':'')+'">'+a.roman+'</span>').join('');
 const src=r.source?'<a target="_blank" rel="noopener noreferrer" href="'+safe(r.source)+'">'+safe(labels4[l][5])+' ↗</a>':'';
 const ribbon='<div class="bottom10"><div class="numbers10">'+rail+'</div>'+src+'<span>'+count(p+1)+' &nbsp;/&nbsp; '+slides.length+'</span></div>';
 const mast='<div class="top10"><img src="rosette.svg" alt=""><b>Feel the Islamic Spirit</b><span>'+(r.gate?safe(slides[0].title[l]):ch.roman+' &nbsp; · &nbsp; '+safe(ch.title[l]))+'</span></div>';
 if(r.toc)return contents10(p,k,langs,mast,ribbon);
 const visual=figure?'<div class="canvas10"><div>'+figure+'</div></div>':'<div class="photo10"><img alt="" src="art/'+safe(s.pics[k])+'">'+seal+(r.caption10?'<small class="label10">'+safe(r.caption10[l])+'</small>':'')+(r.gate?'<div class="phase10">'+ch.roman+'</div>':'')+'</div>';
 const body=langs.map(a=>'<section lang="'+a+'"><b>'+langNames[a]+'</b><p>'+safe(r[a])+'</p></section>').join('');
 const author=r.cover10?'<div class="signature10">Dr. Ali Çetinkaya <i>·</i> Konya</div>':'';
 const title10=r.cover10?'<div class="brand10" lang="en">Feel the Islamic Spirit</div>':'';
 const step=repeated(s.rows.length,n=>'<i class="'+(n===k?'lit':n<k?'past':'')+'"></i>');
 stage.innerHTML='<article class="paper10'+folio+'">'+(r.cover10?join10(langs):mast)+visual+
 '<div class="copy10"><div class="par10">'+title10+'<div class="heading10">'+header+'</div>'+author+'<div class="filigree10"><i></i></div>'+body+'</div></div>'+
 (s.rows.length>1?'<div class="dots10">'+step+'</div>':'')+ribbon+'</article>';
 fitPaper10();document.fonts.ready.then(fitPaper10);
}

function building10(r,langs){
 const t=r.level;
 const series=[
 ['Kur’an ve Sünnet','The Qur’an and Sunnah','Corán y Sunna','Koran und Sunna','Coran et Sunna'],
 ['Arapça','Arabic','Árabe','Arabisch','Arabe'],
 ['Vakıf','Waqf','Waqf','Waqf','Waqf'],
 ['Medrese','Madrasa','Madrasa','Madrasa','Madrasa'],
 ['Rasathane','Observatory','Observatorio','Sternwarte','Observatoire'],
 ['Hastane','Hospital','Hospital','Krankenhaus','Hôpital'],
 ['Öğrenci','Student','Estudiante','Schüler','Élève'],
 ['Gökbilimci','Astronomer','Astrónomo','Astronom','Astronome'],
 ['Hekim','Physician','Médico','Arzt','Médecin']
 ];
 const phrase=(j,l)=>series[j][['tr','en','es','de','fr'].indexOf(l)];
 const text=(j,x,y,sz,a,b)=>langs.map((l,i)=>'<text x="'+x+'" y="'+(y+(langs.length===1?9:i*25))+'" fill="'+(i?b:a)+'" font-family="DM Sans, sans-serif" font-size="'+(i?sz-2:sz)+'" font-weight="'+(i?500:600)+'" lang="'+l+'">'+safe(phrase(j,l))+'</text>').join('');
 const ink='#193853',rust='#9c401b',gold='#b48a49',jade='#14605b';
 const stone='<path stroke="'+gold+'" d="M-112 397V255 C-112 193 -54 163 0 124 C54 163 112 193 112 255V397M-100 397V256 Q-100 210 0 139Q100 210 100 256V397" fill="none" stroke-width="2.3"/>';
 const emblems=['M-42 -8V42Q-18 36 0 48Q16 36 42 42V-8Q20 -14 0 -1Q-19 -14 -42 -8ZM0 -1V48M-35 3L-12 8M-35 15L-12 20M12 8L35 3M12 20L35 15','M-40 46H42M-35 39A35 35 0 0 1 35 39ZM0 38V-17M-42 -6 42 22M-14 -16 1 -11M-21 -4L-20 1M29 -13V0M23 -7H35','M-44 45H44M-41 45V6H-21M21 6H41V45M-21 45V-17H21V45M-24 -17H24M-14 45V24Q-14 13 0 4Q14 13 14 24V45M-8 45V27Q-8 20 0 14Q8 20 8 27V45M-35 32V23Q-35 20-31 17Q-27 20-27 23V32ZM27 32V23Q27 20 31 17Q35 20 35 23V32ZM0 -1Q-8 -6 0 -11Q8 -6 0 -1ZM-12 -9Q-11 -3-7 -2M12 -9Q11 -3 7 -2'];
 return '<svg class="building10" viewBox="0 0 800 510" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+safe(r[langs[0]])+'" text-anchor="middle"><g fill="none" stroke="'+gold+'"><path d="M18 396H782M18 483H782M35 489H765M2 389H798" stroke-width="1.5"/><path d="M26 379V103H774V379" opacity=".4" stroke-dasharray="3 6"/></g>'+
 [0,1,2].map(j=>{
 const x=154+j*246;
 return '<g transform="translate('+x+' 0)"><rect x="-120" y="400" width="240" height="78" fill="'+[ink,jade,'#96401e'][j]+'"/>'+text(j,0,431,19,'#fff8e8','#ffdfad')+
 '<g opacity="'+(t>0?1:.22)+'"><path d="M-109 388V250Q-109 201 0 129Q109 201 109 250V388" fill="#fffaf0"/>'+stone+
 (t>0?'<path d="'+emblems[j]+'" fill="none" stroke="'+jade+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.5" transform="translate(0 218)"/>'+text(j+3,0,311,23,ink,rust):'<text y="308" font-family="Cormorant Garamond" font-size="90" fill="'+ink+'">'+['I','II','III'][j]+'</text>')+
 '</g>'+(t>1?text(j+6,0,52,24,ink,rust)+'<path d="M-96 97H96M-75 102H75M0 88L9 97L0 106L-9 97Z" stroke="'+gold+'" fill="#fcebc8"/>':'')+'</g>';
 }).join('')+'</svg>';
}

// The figure is completely local. Step changes redraw a single, bilingual plate.
function temel10(row, langs) {
  if (row.figure !== 'base') return '';
  const navy='#192f4c', red='#9d4124', gold='#b68637', cream='#fffaec', jade='#225956';
  const step=row.step||0, names=['tr','en','es','de','fr'];
  const uid='t10-'+row.study+'-'+step;
  const at=(x,y,body,scale=1)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+body+'</g>';
  const rep=(n,callback)=>Array.from({length:n},(_,i)=>callback(i)).join('');
  const rot=(a,body)=>'<g transform="rotate('+a+')">'+body+'</g>';
  const reveal=(j,body)=>'<g class="t10-reveal" style="--delay:'+j*150+'ms">'+body+'</g>';
  const disk=(r,fill='none',stroke='none',w=1)=>'<circle r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const line=(d,stroke=gold,w=1.5,fill='none',props='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+props+'/>';
  const trace=(d,col=red,w=3)=>line(d,col,w,'none','pathLength="1" class="t10-ink"');
  const star=(r,inner=r*.711)=>'M'+rep(16,i=>{let a=i*Math.PI/8,s=i%2?inner:r;return (i?' L':'')+(s*Math.cos(a)).toFixed(2)+' '+(s*Math.sin(a)).toFixed(2)})+'Z';
  const gem=(x,y,r,col=gold)=>at(x,y,line('M0 -8Q1 -1 8 0Q1 1 0 8Q-1 1 -8 0Q-1 -1 0 -8Z','none',0,col),r/8);
  const text=(x,y,value,size=28,col=navy,style='',lang='')=>'<text x="'+x+'" y="'+y+'" fill="'+col+'" font-size="'+size+'" class="'+style+'" lang="'+lang+'">'+value.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>';
  const labels=(x,y,pair,size=28,spacing=28,color=navy)=>{
    const all=pair.split('|'), used=new Set();
    return langs.slice(0,2).map(l=>{
      let label=all[names.indexOf(l)]||all[1], n=used.size;
      if (used.has(label)) return '';
      used.add(label);
      return text(x,y+n*spacing,label,n?size-2:size,n?red:color,'',l)
    }).join('');
  };
  const bg='<defs><linearGradient id="'+uid+'-paper" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#fffaf0"/><stop offset=".58" stop-color="#f7eedb"/><stop offset="1" stop-color="#efe3cb"/></linearGradient>'+
    '<pattern id="'+uid+'-motif" patternUnits="userSpaceOnUse" width="204" height="204">'+
    at(102,102,line(star(101,55),navy,1.7)+line(star(88,49),navy,1.2)+line('M-102 -102 0 -31 102 -102 31 0 102 102 0 31 -102 102 -31 0Z',navy,1.2)+disk(19,'none',navy,1.5))+'</pattern></defs>'+
    '<rect width="800" height="510" fill="url(#'+uid+'-paper)"/><rect width="800" height="510" fill="url(#'+uid+'-motif)" opacity=".052"/>'+
    '<rect x="12" y="12" width="776" height="486" fill="none" stroke="'+gold+'" opacity=".46"/>'+
    [[0,0,1,1],[800,0,-1,1],[800,510,-1,-1],[0,510,1,-1]].map(([x,y,s,t])=>'<g transform="translate('+x+' '+y+') scale('+s+' '+t+')">'+
      line('M12 69V40Q40 40 40 12H69M20 51V20H51',gold,1.4)+gem(27,27,5,red)+'</g>').join('');
  const art={
    mosque:'M-34 26H34M-30 25V-20L-26-32L-22-20V25M-32-10H-20M-32-7H-20M-17 25V-2H29V25M-16-2Q-15-16 6-25Q27-16 28-2M6-25V-32M-1 25V13Q-1 9 6 6Q13 9 13 13V25M-10 11V16M22 11V16',
    books:'M-28 26H2V-26H-28ZM-13 25V-26M-28-18H2M-28 16H2M-21-9V6M-6-9V6M3-22L16-26L30 22L17 26ZM6-14L18-18M15 18L28 14M13-6L17 8M-33 27H34',
    school:'M-32 26H32M-29 25V-11H-15M15-11H29V25M-15 25V-26H15V25M-9 25V-1Q-9-8 0-15Q9-8 9-1V25M-23 0V5M-23 13V18M23 0V5M23 13V18M-19-26H19',
    sky:'M-29 27H29M-11 27L-3 16M11 27L3 16M-19-28L20 21M-28 11L22-23M-28 11C-7 23 32 7 22-23M-27 10C-26-20-6-30 15-18C34-7 22 16 3 16C-16 16-27 2-16-12C-5-26 14-13 14-2C14 10-5 16-15 9',
    hospital:'M-20-1H20Q19 15 4 19V25H14M4 19H-4V25H-14M-4 19Q-19 15-20-1M0-1V-17C0-29 14-31 22-31C22-20 18-10 0-10M0-5C-17-5-22-14-22-25C-8-24 0-17 0-5',
    shop:'M-27 26V0M27 26V0M-32 26H32M-31-6L-23-24H23L31-6C31 4 16 4 16-6C16 4 0 4 0-6C0 4-16 4-16-6C-16 4-31 4-31-6ZM-16-6L-11-24M0-6V-24M16-6L11-24M-19 26V9H-4V26M5 9H18V18H5Z',
    coins:'M-26 0V19C-26 26 8 26 8 19V0C8-8-26-8-26 0C-26 7 8 7 8 0M-26 6C-26 13 8 13 8 6M-26 12C-26 19 8 19 8 12M-5-6A17 17 0 1 1 9 8M12-21L15-14L22-11L15-8L12-1L9-8L2-11L9-14Z',
    book:'M0-14Q-11-26-30-22V17Q-11 14 0 25Q11 14 30 17V-22Q11-26 0-14V25M-22-11Q-12-11-7-7M-22-2Q-12-2-7 2M-22 7Q-12 7-7 11M22-11Q12-11 7-7M22-2Q12-2 7 2M22 7Q12 7 7 11',
    pen:'M-30 25H-5M5 25H30M-25 16L-10-13L22-30L27-25L11 6L-18 21ZM-20 17L9-12M-10-13L11 6M4-20L18-6',
    algebra:'M-27 25V-26H26V25ZM-27-8H26M-27 8H26M-8 25V-26M8 25V-26M-27-8L-8-26M8 25L26 8M-8 8L8-8',
    stars:'M-28 13L-18-12L1-10L13-23L26-1L8 20L-4 13L1-10M-18-12L-4 13M-28 13H-4',
    optic:'M-32 0Q0-37 32 0Q0 37-32 0ZM-12 0A12 12 0 1 0 12 0A12 12 0 1 0-12 0M-18-25L-15-21M0-30V-24M18-25L15-21M-3 0A3 3 0 1 0 3 0A3 3 0 1 0-3 0',
    globe:'M-26 0A26 26 0 1 0 26 0A26 26 0 1 0-26 0M-26 0H26M-21-15H21M-21 15H21M0-26C-18-15-18 15 0 26C18 15 18-15 0-26Z',
    wheel:'M-24 0A24 24 0 1 0 24 0A24 24 0 1 0-24 0M-6 0A6 6 0 1 0 6 0A6 6 0 1 0-6 0'+rep(8,j=>{let x=Math.cos(j*Math.PI/4),y=Math.sin(j*Math.PI/4);return 'M'+x*6+' '+y*6+'L'+x*29+' '+y*29}),
    travel:'M-30 10H30L17 23H-15ZM-3 10V-30L22 3H-3M-10-17L-27 3H-10ZM4-18Q18-14 21-24',
    history:'M-8 -16a8 8 0 1 0 16 0a8 8 0 1 0-16 0M-15 21V13a15 15 0 0 1 30 0V21ZM-26 -6a6 6 0 1 0 12 0a6 6 0 1 0-12 0M14 -6a6 6 0 1 0 12 0a6 6 0 1 0-12 0M-19 5Q-32 5 -31 20H-21M19 5Q32 5 31 20H21'
  };
  const token=(x,y,icon,active=false,scale=1)=>{
    const c=active?cream:navy;
    return at(x,y,line(star(65,55),gold,1.6,cream)+disk(53,active?jade:cream,gold,1.5)+disk(46,'none',active?'#eac585':'#ddc9a4',1)+
      rep(8,i=>rot(45*i,gem(0,-57,3.5,red)))+line(art[icon],c,2.8)+(icon==='stars'?[[ -28,13],[-18,-12],[1,-10],[13,-23],[26,-1],[8,20],[-4,13]].map(([a,b])=>at(a,b,disk(3.8,'#f0bb65'))).join(''):''),scale);
  };
  function clock(){
    const rim=disk(146,cream,gold,1.7)+disk(138,'none',gold)+rep(60,i=>rot(i*6,line('M0-135V-'+(i%5?'127':'117'),i%5?gold:navy,i%5?1.5:3)))+disk(114,'none',gold);
    const dial=at(215,192,rim+disk(77,'none','#decda8')+line(star(71),'#decda8',1)+
      rep(12,i=>text(94*Math.sin(i*Math.PI/6),8-94*Math.cos(i*Math.PI/6),String(i||12),24,navy,'t10-num'))+
      rot(-62,line('M0 12L-5 -46L0-75L5-46Z',navy,1,navy))+
      '<g class="t10-hand">'+line('M0 18L-3-56L0-78L3-56Z',red,1,red)+'</g>'+disk(9,gold,cream,2)+disk(4,navy));
    const facade=at(585,192,rim+disk(112,navy)+
      '<defs><clipPath id="'+uid+'-sky"><circle r="111"/></clipPath></defs><g clip-path="url(#'+uid+'-sky)">'+
      rep(34,i=>gem((i*79%207)-102,(i*53%111)-108,1.3+i%4*.6,cream))+
      at(-25,-61,disk(25,'#f2cc82')+at(9,-8,disk(23,navy)))+
      line('M-122 75Q9-34 130 53V130H-120Z','none',0,'#36566c')+
      line('M-120 60Q-61 24 55 46T125 38V130H-120Z','none',0,'#bf8054')+
      line('M-120 80Q-20 50 120 72V120H-130Z','none',0,'#826147')+
      at(0,18,line(art.mosque,'#ffdfa3',1.4,navy),2)+
      line('M-115 83Q-8 58 115 76V125H-115Z','#efcf8b',1.5,'#12243b')+'</g>');
    return line('M400 62V160M400 224V322')+gem(400,192,13,red)+
      [dial,facade].map((s,i)=>reveal(i,s+text(i?585:215,391,i?'Waqt':'Chronos',49,step===i?red:navy,'t10-title')+
        labels(i?585:215,432,i?'Bu an ne istiyor?|What does this moment ask?|¿Qué pide este instante?|Was fordert dieser Moment?|Qu’exige cet instant ?':'Ne kadar sürdü?|How long did it last?|¿Cuánto duró?|Wie lange dauerte es?|Combien de temps ?',27,33)
      )).join('');
  }
  function network(){
    const nodes=[
      [128,121,'mosque','Cami|Mosque|Mezquita|Moschee|Mosquée'],
      [400,85,'books','Kütüphane|Library|Biblioteca|Bibliothek|Bibliothèque'],
      [672,121,'school','Medrese|Madrasa|Madrasa|Madrasa|Madrasa'],
      [196,347,'hospital','Hastane|Hospital|Hospital|Krankenhaus|Hôpital'],
      [604,347,'sky','Rasathane|Observatory|Observatorio|Sternwarte|Observatoire']
    ];
    let links='M128 121Q231 60 400 85Q569 60 672 121M128 121Q277 148 400 284Q523 148 672 121M196 347L400 284L604 347M196 347Q400 420 604 347';
    return line(links,gold,2)+trace(step?'M604 347L400 284L196 347':'M128 121Q231 60 400 85Q569 60 672 121',red,3)+
      token(400,284,'book',true,.82)+
      nodes.map(([x,y,ic,lab],j)=>reveal(j*.68,token(x,y,ic,step?j>=3:j<3)+labels(x,y+93,lab,28,34))).join('');
  }
  function waqf(){
    const nodes=[
      [400,81,'shop','Dükkân|Shop|Tienda|Laden|Boutique'],
      [625,211,'coins','Kira geliri|Rent|Alquiler|Mieteinnahmen|Loyer'],
      [400,359,'pen','Hoca ücreti|Teacher’s pay|Sueldo docente|Lehrergehalt|Salaire du maître'],
      [175,211,'book','Talebeye destek|Student aid|Ayuda al alumno|Schülerhilfe|Aide aux élèves']
    ];
    const arcs=[
      ['M470 85Q558 93 592 148',592,148,56],
      ['M575 353Q540 377 469 377',469,377,180],
      ['M331 377Q260 377 225 353',225,353,214],
      ['M208 148Q242 93 330 85',330,85,-6]
    ];
    return arcs.map(([d,x,y,a],i)=>line(d,gold,2)+((step?i>0:i===0)?trace(d,red,3):'')+
      at(x,y,rot(a,line('M-14-7L0 0L-14 7L-10 0Z',red,1,red)))).join('')+
      text(400,262,'Waqf',52,navy,'t10-title')+gem(318,249,7,red)+gem(482,249,7,red)+
      nodes.map(([x,y,ic,lab],j)=>reveal(j*.8,token(x,y,ic,step?j>1:j<2,.88)+labels(x,y+85,lab,28,34))).join('');
  }
  function timeline(){
    const era=[
      [['Hârizmî','al-Khwarizmi','algebra','Cebir|Algebra|Álgebra|Algebra|Algèbre'],
      ['Kindî','al-Kindi','book','Felsefe|Philosophy|Filosofía|Philosophie|Philosophie'],
      ['Râzî','al-Razi','hospital','Tıp|Medicine|Medicina|Medizin|Médecine'],
      ['Sûfî','al-Sufi','stars','Yıldızlar|Stars|Estrellas|Sterne|Étoiles']],
      [['İbn Sînâ','Ibn Sina','hospital','Tıp|Medicine|Medicina|Medizin|Médecine'],
      ['İbnü’l-Heysem','Ibn al-Haytham','optic','Optik|Optics|Óptica|Optik|Optique'],
      ['Bîrûnî','al-Biruni','globe','Yer ölçümü|Geodesy|Geodesia|Geodäsie|Géodésie'],
      ['Cezerî','al-Jazari','wheel','Mekanik|Mechanics|Mecánica|Mechanik|Mécanique']],
      [['Tûsî','al-Tusi','sky','Gözlem|Observation|Observación|Beobachtung|Observation'],
      ['İbn Battûta','Ibn Battuta','travel','Seyahat|Travel|Viajes|Reisen|Voyages'],
      ['İbn Haldun','Ibn Khaldun','history','Sosyoloji|Sociology|Sociología|Soziologie|Sociologie'],
      ['Uluğ Bey','Ulugh Beg','stars','Yıldızlar|Stars|Estrellas|Sterne|Étoiles']]
    ];
    return line('M55 102H745',gold,1.5)+trace('M55 102H'+(170+230*step),red,3)+
      ['800–1000','1000–1250','1250–1500'].map((years,i)=>{
        const x=170+230*i;
        return text(x,73,years,i===step?33:23,i===step?red:navy,'t10-num')+
          at(x,102,i===step?line(star(18),gold,1.5,cream)+disk(8,red):disk(6,cream,gold,2))
      }).join('')+
      line('M115 226H685',gold,2)+
      era[step].map(([tr,en,icon,lab],i)=>{
        const x=115+190*i, name=langs[0]==='tr'?tr:en;
        return reveal(i,token(x,226,icon,true,1.1)+
          text(x,346,name,name.length>12?25:29,navy,'t10-title')+
          line('M'+(x-32)+' 370h64',gold,1)+gem(x,370,6,red)+labels(x,412,lab,26,33));
      }).join('');
  }
  let draw={waqt:clock,waqf,network,timeline}[row.study];
  if(!draw) return '';
  return '<div class="temel10"><svg viewBox="0 0 800 510" xmlns="http://www.w3.org/2000/svg">'+bg+draw()+'</svg></div>';
}

// Short bilingual classroom experiments. All coordinates are in the 800 × 510 plate.
function ilm10(row, langs) {
  if (row.figure !== 'science') return '';
  const lang = ['tr','en','es','de','fr'], s = row.study;
  const selected = (langs || ['en']).slice(0,2).map(l => lang.includes(l) ? l : 'en');
  const color = {ink:'#192f4c', red:'#9f4126', gold:'#b38942', jade:'#22645d', sky:'#e6efe7', paper:'#faf2de', white:'#fffaf0', blue:'#275379'};
  const {ink,red,gold,jade,sky,paper,white,blue} = color;
  const rep = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
  const at = (x,y,v,k=1) => '<g transform="translate('+x+' '+y+') scale('+k+')">'+v+'</g>';
  const delay = (t,v) => '<g class="il10-in" style="animation-delay:'+t+'ms">'+v+'</g>';
  const path = (d,c=gold,w=2,f='none',extra='') => '<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'" '+extra+'/>';
  const line = (d,c=red,w=4,t=0) => path(d,c,w,'none','pathLength="1" class="il10-trace" style="animation-delay:'+t+'ms"');
  const dot = (x,y,r,c=ink,edge='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const txt = (x,y,v,n=30,c=ink,k='',l='') => '<text x="'+x+'" y="'+y+'" font-size="'+n+'" fill="'+c+'" class="'+k+'" lang="'+l+'">'+v+'</text>';
  const labels = (x,y,v,n=27,step=n+1) => {
    let prev='';
    return selected.map((l,i)=>{
      let val=v.split('|')[lang.indexOf(l)];
      if(prev===val)return '';
      prev=val;
      return txt(x,y+i*step,val,n-i*2,i?red:ink,'',l);
    }).join('');
  };
  const diamond = (x,y,r,c=gold) => at(x,y,path('M-5 0Q-1 -1 0 -5Q1 -1 5 0Q1 1 0 5Q-1 1 -5 0Z','none',0,c),r/5);
  const guide = (d,c=gold) => path(d,c,1.8,'none','stroke-dasharray="6 7"');
  let v='';
  if(s==='dip'||s==='radius'){
    // Eye P = (280,78), Earth centre O = (280,420), dip = 34 degrees.
    // Radius OP cos(dip).  Q is the tangent contact. PQ ⟂ OQ.
    const d=34*Math.PI/180, sn=Math.sin(d), cs=Math.cos(d), R=342*cs;
    const x=280+R*sn, y=420-R*cs, H=420-R, q=x+' '+y;
    v+=dot(280,420,R,sky,jade,3);
    v+=rep(6,i=>dot(280,420,R-10-i*5,'none','#bfceb9',.9));
    v+=path('M168 160 L212 125 L229 130 L251 116 L280 78 L336 141 Q235 122 168 160Z',gold,2,'#d2ae69');
    v+=path('M280 78 L294 115 L336 141 L269 136 L247 126Z','none',0,'#b37842');
    v+=guide('M280 78H745',ink)+path('M280 78 L358 78 A78 78 0 0 1 '+(280+78*cs)+' '+(78+78*sn)+'Z',gold,1,'#edcf90');
    v+=line('M280 78L'+q,red,4)+delay(800,dot(x,y,7,red,white,2));
    v+=dot(280,78,6,ink)+txt(381,118,'δ',35,red,'formula');
    v+=path('M259 78V'+H+' M253 78H265 M253 '+H+'H265',ink,1.8)+txt(240,109,'h',27,ink,'formula');
    v+=labels(617,45,'Yatay|Horizontal|Horizontal|Waagerechte|Horizontale',23,23);
    v+=delay(650,labels(595,183,'Ufuk|Horizon|Horizonte|Horizont|Horizon',28,27)+path('M'+(x+10)+' '+y+'H530',gold,1.6));
    v+=line('M280 78V420',blue,3,30)+dot(280,420,6,ink)+txt(253,308,'R',33,ink,'formula');
    if(s==='radius'){
      v+=line('M280 420L'+q,jade,4,260);
      v+=delay(920,'<g transform="translate('+q+') rotate(34)">'+path('M-19 0V19H0',ink,2.8)+'</g>'+txt(403,331,'R',33,ink,'formula'));
      v+=delay(1350,txt(714,335,'R',31,ink,'formula')+txt(714,385,'R + h',31,ink,'formula')+path('M663 349H765',ink,1.6)+txt(610,361,'cos δ =',28,red,'formula'));
    }else{
      v+=delay(1080,labels(671,321,'Ufuk alçalması|Horizon dip|Ángulo de depresión|Horizontsenkung|Angle de dépression',24,27));
      v+=delay(1080,txt(665,427,'δ',63,red,'formula'));
    }
    v+=labels(279,461,'Merkez|Centre|Centro|Mittelpunkt|Centre',24,23);
  }else if(s==='conics'||s==='conicsAnswer'){
    // An illustrative cubic x^3+4x=16. An isotropic scale places (2,2) at (440,178).
    v+=rep(17,i=>path('M'+(200+30*i)+' 43V418','#e5d9bc',1));
    v+=rep(13,i=>path('M200 '+(418-30*i)+'H680','#e5d9bc',1));
    v+=path('M117 418H740M200 427V37M191 50L200 37L209 50M727 409L740 418L727 427',ink,2.2);
    v+=rep(5,i=>at(200+i*120,418,path('M0 -6V7',ink,2)+txt(0,42,i,25,ink,'num')));
    v+=rep(3,i=>at(200,418-(i+1)*120,path('M-6 0H7',ink,2)+txt(-28,8,i+1,25,ink,'num')));
    v+=txt(739,452,'x',30,ink,'formula')+txt(224,51,'y',30,ink,'formula');
    v+=line('M200 418A240 240 0 0 1 680 418',jade,5)+line('M200 418Q350 418 500 43',red,5,330);
    v+=dot(200,418,7,ink,white,2)+dot(440,418,4,jade);
    v+=delay(850,txt(340,105,'y = x² / 2',28,red,'formula')+path('M412 98H457',red,1.5));
    v+=delay(950,txt(612,162,'(x − 2)² + y² = 4',25,jade,'formula')+path('M592 175L568 210',jade,1.5));
    if(s==='conicsAnswer'){
      v+=delay(860,dot(440,178,19,'none',gold,2)+dot(440,178,7,ink,white,2));
      v+=line('M440 178V418',gold,4,1100);
      v+=delay(1700,dot(440,418,6,red)+dot(440,451,25,red)+txt(440,460,2,26,white,'num'));
    }
  }else if(s==='septum'||s==='lungs'){
    // Schematic circulation. Right and left refer to the patient. No opening in the septum.
    const tree=path('M400 47V110Q347 79 315 116T218 187M400 110Q453 79 485 116T582 187','#9a6943',10)+
      path('M349 96L300 75L274 87M315 116L254 115L211 148M273 156L274 216M451 96L500 75L526 87M485 116L546 115L589 148M527 156L526 216','#9a6943',4)+
      rep(6,i=>path('M393 '+(53+9*i)+'h14',paper,2));
    const lung=path('M376 102 C388 40 308 18 252 66 C195 114 158 221 201 239 C266 260 355 231 363 189Q370 150 376 102Z','#b16b58',3,'#f0cbb3');
    v+='<g opacity="'+(s==='septum'?'.20':'.96')+'">'+lung+'<g transform="translate(800 0) scale(-1 1)">'+lung+'</g>'+tree+'</g>';
    v+=path('M401 301 C347 235 268 291 295 363 Q318 417 398 454 Q509 396 514 340 C518 273 454 237 401 301Z','#9c5545',4,'#dd9878');
    v+=path('M389 315 C347 263 289 306 315 360 Q336 403 394 430 L389 315Z',blue,3,'#bdd2de');
    v+=path('M411 315 C456 254 508 310 490 353 Q473 388 411 425 L411 315Z',red,3,'#f2c7aa');
    v+=labels(157,335,'Sağ karıncık|Right ventricle|Ventrículo derecho|Rechte Herzkammer|Ventricule droit',25,27)+labels(647,335,'Sol kalp|Left heart|Corazón izquierdo|Linke Herzhälfte|Cœur gauche',25,27);
    v+=path('M242 376H306M497 376H557',gold,2);
    if(s==='septum'){
      v+=line('M360 364H381',blue,5)+line('M440 364H419',red,5);
      v+=delay(480,path('M400 420V305',ink,4)+path('M400 302V225M392 235L400 225L408 235',ink,2));
      v+=delay(650,at(400,172,dot(0,0,54,white,gold,2)+txt(0,20,'?',67,ink)));
    }else{
      // The two pulmonary branches are parallel. Both return towards the left heart.
      const inbound=['M350 350C353 289 251 273 241 188Q238 150 273 144','M350 350Q353 232 404 170Q438 127 499 133'];
      const outbound=['M314 144Q420 137 448 350','M537 160C579 226 460 271 448 350'];
      inbound.forEach((d,i)=>{v+=line(d,white,15)+line(d,blue,9)});
      v+=delay(840,path('M259 133L280 143L263 158ZM487 121L506 134L484 146Z','none',0,blue));
      outbound.forEach(d=>{v+=line(d,white,15,1030)+line(d,red,9,1030)});
      v+=delay(1920,path('M433 336L448 357L464 336Z','none',0,red));
      v+=delay(520,labels(107,140,'Akciğerler|Lungs|Pulmones|Lunge|Poumons',26,26)+path('M166 172H209',gold,2));
      v+=dot(350,350,7,blue,white,1.5)+delay(840,path('M285 143H310 M509 139L534 157',gold,3,'none','stroke-dasharray="4 6"'));
    }
  }else if(s==='army'||s==='armyAnswer'){
    const answer=s==='armyAnswer';
    // Each dot is one person. Four sample rows of exactly 100 marks, in blocks of ten.
    v+=rep(4,r=>delay(135*r,rep(100,i=>dot(77+i*6.38+Math.floor(i/10)*1.75,63+r*18,2.46,r===0?red:ink))));
    v+=delay(530,path('M77 135V147H384L400 161L416 147H724V135',gold,2.2)+txt(400,203,'100',38,red,'num'));
    v+=txt(400,276,'600 000 ÷ 100 = '+(answer?'6 000':'?'),51,ink,'num');
    if(answer){
      v+=delay(390,txt(400,347,'6 000 × 1 m = 6 km',36,red,'num'));
      v+=line('M85 402H715',jade,5,610);
      v+=rep(7,i=>delay(720+i*139,at(85+105*i,402,path('M0 -12V12',ink,2.3)+txt(0,49,i+(i===6?' km':''),25,ink,'num'))));
    }else{
      v+=delay(660,labels(400,373,'Kaç sıra?|How many rows?|¿Cuántas filas?|Wie viele Reihen?|Combien de rangs ?',39,43));
    }
  }else if(s==='mint'){
    // Modern common names, presented as a language exercise, not a botanical key.
    const side='L-39 27 L-35 18 L-63 50 L-58 39 L-81 80 L-77 67 L-95 110 L-88 101 L-99 140 L-91 132 L-91 166 L-84 157 L-75 190 L-71 181 Q-57 223 0 231';
    const vein=rep(6,i=>path('M0 '+(82+i*28)+' Q-'+(20+4*i)+' '+(64+i*28)+' -'+[33,51,67,80,78,65][i]+' '+(36+i*27),'#a9b471',2));
    const half=path('M0 0 '+side+'Z',jade,1.4,'#377b61')+vein;
    const leaf=half+'<g transform="scale(-1 1)">'+half+'</g>'+path('M0 8V232Q0 251 -8 266','#d3cc83',4);
    v+=dot(400,254,158,'none',gold,1.5)+dot(400,254,147,'#f4eacf','#c9ab71',.9);
    v+=at(400,138,'<g transform="rotate(16 0 115)">'+leaf+'</g>');
    const terms=[[400,61,'نَعْنَاع','ar'],[647,144,'menta','es'],[647,379,'Minze','de'],[400,469,'menthe','fr'],[146,379,'mint','en'],[146,144,'nane','tr']];
    v+=terms.map(([x,y,t,l],i)=>delay(150*i,txt(x,y,t,l==='ar'?36:39,selected.includes(l)?red:ink,'',l))).join('');
    v+=rep(6,i=>'<g transform="rotate('+i*60+' 400 254)">'+diamond(400,96,10,red)+'</g>');
  }else if(s==='witness'){
    const phrase={tr:['Odaya','ışık','giriyor.'],en:['Light','enters','the room.'],es:['La luz','entra','en la sala.'],de:['Licht','fällt','ins Zimmer.'],fr:['La lumière','entre','dans la pièce.']};
    v+=rep(3,i=>at(0,94+i*112,
      dot(73,0,25,ink)+txt(73,9,'ABC'[i],25,white)+
      path('M117 47H751','#d9c79e',1.3)+
      rep(3,j=>at(213+213*j,0,(i===2-j)?
        path('M-75 -21H75V24H-75Z',gold,1.5,'#f0e1c3','stroke-dasharray="4 6"')+txt(0,10,'?',30,red):
        labels(0,selected.length===1?10:-4,lang.map(l=>phrase[l][j]).join('|'),28,30)))
    ));
    v+=rep(3,j=>delay(2400+j*460,at(213+213*j,430,labels(0,selected.length===1?10:-4,lang.map(l=>phrase[l][j]).join('|'),29,31))));
    v+=diamond(73,433,14,red);
  }
  return '<div class="ilm10"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 510" role="img">'+
    '<rect x="0" y="0" width="800" height="510" fill="'+paper+'"/>'+v+'</svg></div>';
}


// Natural Earth II (geographic TMS tiles). Geographic positions, schematic links.
function atlas10(r,langs){
 const l=langs[0], k=r.step, lang=['tr','en','es','de','fr'];
 const loc=(s,a=l)=>s.includes('|')?s.split('|')[lang.indexOf(a)]:s;
 const names=['Çin ve Orta Asya|China and Central Asia|China y Asia Central|China und Zentralasien|Chine et Asie centrale','Semerkant’tan Nil’e|From Samarkand to the Nile|De Samarcanda al Nilo|Von Samarkand zum Nil|De Samarcande au Nil','Akdeniz kıyılarında|Around the Mediterranean|En torno al Mediterráneo|Rund ums Mittelmeer|Autour de la Méditerranée'];
 const caption='Tarihler eldeki kayıtlara aittir. İlk varış yılı çoğu yerde bilinmiyor.|Dates refer to evidence. The year paper first arrived is often unknown.|Las fechas indican testimonios. A menudo se desconoce cuándo llegó el papel.|Die Daten beziehen sich auf Belege. Die erste Ankunft ist meist unbekannt.|Ces dates se rapportent aux sources. La première arrivée reste souvent inconnue.';
 const cities=[
 // region, lon, lat, label midpoint and vertical position, toponym, year, evidence
 [0,112.45,34.62,685,314,'Luoyang','105','Saraya sunuş|Court report|Informe a la corte|Hofbericht|Rapport à la cour'],
 [0,94.66,40.14,714,62,'Dunhuang','≈ 313–314','Mektuplar|Letters|Cartas|Briefe|Lettres'],
 [0,81.073,37.775,557,62,'Dandan Öylük|Dandan Oilik|Dandan Oilik|Dandan Oilik|Dandan Oilik','≈ 718','Yazı parçası|Fragment|Fragmento|Fragment|Fragment'],
 [1,66.96,39.65,482,314,'Semerkant|Samarkand|Samarcanda|Samarkand|Samarcande','982–983','İhracat kaydı|Export account|Exportación|Exportbericht|Exportations'],
 [1,44.36,33.32,400,62,'Bağdat|Baghdad|Bagdad|Bagdad|Bagdad','794–795 *','Atölye|Workshop|Taller|Werkstatt|Atelier'],
 [1,31.24,30.04,285,314,'Kahire|Cairo|El Cairo|Kairo|Le Caire','1047–1050','Çarşıda kullanım|Market use|Uso en el zoco|Auf dem Markt|Usage au souk'],
 [2,-0.52,38.99,86,62,'Şâtıbe · Xàtiva|Xàtiva|Xàtiva|Xàtiva|Xàtiva','1154','İdrisî’nin kaydı|Al-Idrisi’s account|Relato de al-Idrisi|Bericht al-Idrisis|Récit d’al-Idrîsî'],
 [2,-4.99,34.03,98,314,'Fes|Fez|Fez|Fès|Fès','1221–1240','Değirmenler|Paper mills|Molinos|Papiermühlen|Moulins'],
 [2,12.90,43.34,243,62,'Fabriano','1276','Üretim|Papermaking|Producción|Herstellung|Production']
 ];
 const project=(lon,lat)=>[+((lon+20)*16/3).toFixed(2),+(432-lat*16/3).toFixed(2)];
 const points=cities.map(c=>project(c[1],c[2]));
 const tx=(x,y,size,color,s,bold=550)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="'+bold+'" text-anchor="middle">'+safe(s)+'</text>';
 let relief='',paths='',leaders='',pins='',labels='';
 for(let n=3;n<=6;n++)for(let m=2;m<=3;m++){
  const [x,y]=project(n*45-180,(m-1)*45);
  relief+='<image x="'+x+'" y="'+y+'" width="240.12" height="240.12" preserveAspectRatio="none" href="art/atlas10-'+n+'-'+m+'.jpg"/>';
 }
 const navy='#102f42',ivory='#fff9e9',gold='#ffdb88',ink='#0b504f',red='#9c391e';
 const star='M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z';
 const title=langs.map(a=>loc(names[k],a)).join('   ·   ');
 for (const [j,d] of [[0,'M'+points[0]+'Q657 196 '+points[1]+'Q575 208 '+points[2]],[1,'M'+points[2]+'Q504 201 '+points[3]+'Q409 199 '+points[4]+'Q305 238 '+points[5]],[2,'M'+points[5]+'Q203 249 166 241Q131 218 '+points[6]+'M166 241Q129 258 '+points[7]+'M166 241Q179 209 '+points[8]]]){
  const a=j===k;paths+='<g stroke-linecap="round" fill="none"><path stroke="#fff5c9" stroke-width="'+(a?7:5)+'" d="'+d+'"/><path class="'+(a?'at10path':'')+'" stroke="'+(a?'#a02d0c':navy)+'" stroke-width="'+(a?4:3)+'" stroke-dasharray="6 6" d="'+d+'"/></g>';
 }
 cities.forEach(([j,lon,lat,cx,top,city,year,kind],i)=>{
  const [x,y]=points[i],active=k===j,bg=active?ink:ivory,fg=active?ivory:navy,em=active?gold:red;
  const width=top<100?149:172, h=84, yy=top<100?top+h:top;
  const line='M'+cx+' '+yy+' L'+x+' '+y;
  leaders+='<path d="'+line+'" stroke="#fff8e4" stroke-width="4"/><path d="'+line+'" stroke="'+navy+'" stroke-width="1.75"/>';
  pins+='<g transform="translate('+x+' '+y+')">'+(active?'<circle r="13" fill="#7a1a12" opacity=".34"/>':'')+'<circle r="'+(active?8.6:6.5)+'" stroke="#fff7cc" stroke-width="2.8" fill="'+(active?'#ae360c':navy)+'"/><circle r="2.1" fill="white"/></g>';
  const name=loc(city),type=loc(kind);
  labels+='<g class="pin10" data-pos="'+i+'" transform="translate('+cx+' '+top+')"><title>'+safe(langs.map(a=>[loc(city,a),year,loc(kind,a)].join(' · ')).join(' / '))+'</title><rect x="'+(-width/2)+'" y="0" rx="6" width="'+width+'" height="'+h+'" fill="'+bg+'" stroke="'+(active?gold:'#ac8748')+'" stroke-width="1.7"/>'+tx(0,25,name.length>11?18:21,fg,name,730)+tx(0,51,22,em,year,750)+tx(0,73,type.length>15?15:16,fg,type,590)+'</g>';
 });
 const foot=langs.map((a,i)=>tx(400,langs.length===1?480:469+25*i,18,i?gold:ivory,loc(caption,a),540)).join('');
 const key='* Geleneksel tarihlendirme|* Traditional date|* Fecha tradicional|* Überliefertes Datum|* Datation traditionnelle';
 const keyText=langs.map(a=>loc(key,a)).join('   ·   ');
 const alt=cities.map(c=>[loc(c[5]),c[6],loc(c[7])].join(' ')).join(', ');
 return '<svg class="paperMap10" style="display:block;width:800px;height:510px;font-family:var(--body);background:'+navy+'" role="img" aria-label="'+safe(alt)+'" viewBox="0 0 800 510" xmlns="http://www.w3.org/2000/svg">'+relief+'<rect width="800" height="510" fill="#081925" opacity=".15"/><rect width="800" height="50" fill="'+navy+'"/><rect y="408" width="800" height="102" fill="'+navy+'"/><path d="M0 50H800M0 408H800" stroke="#eac47c" stroke-width="2"/><path d="'+star+'" transform="translate(29 25)" fill="'+gold+'"/><path d="'+star+'" transform="translate(771 25)" fill="'+gold+'"/>'+tx(400,33,title.length>54?20:23,ivory,title,675)+paths+leaders+pins+labels+tx(400,433,17,gold,keyText,600)+'<path d="M36 444H764" stroke="#a48954"/>'+foot+'</svg>';
}

// Two bilingual plates for the discussion of social organisation.
function umran10(r,langs){
 const water=r.step===2;
 const ink='#183852',jade='#14605b',rust='#993e21',gold='#b38642',wheat='#efbf67',ivory='#fffbef',aqua='#79c7c4';
 const path=(d,c=ink,w=3,f='none')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'"/>';
 const circ=(x,y,n,f='none',c='none',w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+n+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'"/>';
 const group=(transform,s)=>'<g transform="'+transform+'">'+s+'</g>';
 const repeat=(n,fun)=>Array.from({length:n},(_,i)=>fun(i)).join('');
 const captions=water?[
  'Mahallenin çeşmesi bozuldu|The neighbourhood fountain broke|Se averió la fuente del barrio|Der Brunnen im Viertel ist kaputt|La fontaine du quartier est en panne',
  'Kim haber verir?|Who alerts the others?|¿Quién avisa?|Wer sagt Bescheid?|Qui donne l’alerte ?',
  'Kim onarır?|Who repairs it?|¿Quién la repara?|Wer repariert ihn?|Qui la répare ?',
  'Kim su paylaşır?|Who shares water?|¿Quién comparte agua?|Wer teilt Wasser?|Qui partage son eau ?'
 ]:[
  'Bir ekmekte kaç kişinin emeği var?|How many people work to make one loaf?|¿Cuántas personas hacen falta para un pan?|Wie viele Menschen arbeiten an einem Brot?|Combien de personnes faut-il pour faire un pain ?',
  'Çiftçi|Farmer|Agricultor|Bauer|Agriculteur',
  'Değirmenci|Miller|Molinero|Müller|Meunier',
  'Fırıncı|Baker|Panadero|Bäcker|Boulanger'
 ];
 const label=(j,x,y)=>langs.map((l,i)=>{
  const val=captions[j].split('|')[['tr','en','es','de','fr'].indexOf(l)];
  const sz=j?(val.length>17?20:24)-(i?1:0):(val.length>40?31:35)-(i?3:0);
  return '<text lang="'+l+'" x="'+x+'" y="'+(y+(langs.length===1?16:i*(j?30:38)))+'" font-size="'+sz+'" font-family="'+(j?'DM Sans, sans-serif':'Cormorant Garamond, Georgia, serif')+'" font-weight="600" fill="'+(i?rust:ink)+'">'+safe(val)+'</text>';
 }).join('');
 const skyline=path('M6 300V206H44V179H78V148Q78 134 98 121Q118 134 118 148V180H152V221H201V198H229V185H248V146H245L254 122L263 146H260V185H278V213H301V195H332V172H369V151Q369 124 400 111Q431 124 431 151V172H468V195H505V221H525V174H546V163Q546 147 562 137Q578 147 578 163V174H599V201H624V226H680V179H701V195H741V153H738L749 126L760 153H757V208H794V300Z',gold,2,'#e1c89a')
  +repeat(24,j=>group('translate('+(21+33*j)+' 252)',path('M-6 0V-14Q-6-20 0-24Q6-20 6-14V0Z',gold,1,ivory)));
 // A sheaf of grain, a waterwheel with flour sack, and a scored loaf.
 const ear=path('M0 57V-47',jade,3.2)
  +repeat(4,j=>group('translate(0 '+(-38+j*15)+')',path('M0 9Q-14 6-14-9Q0-6 0 9ZM0 9Q14 6 14-9Q0-6 0 9Z','#875321',1.7,wheat)))
  +path('M0-43Q-11-54 0-66Q11-54 0-43Z','#875321',1.8,wheat);
 const sheaf=group('rotate(-29 0 33) translate(0 16)',ear)+group('rotate(29 0 33) translate(0 16)',ear)+ear
  +path('M0 38Q-40 32-57-1Q-31 1 0 38Q30 2 57-1Q40 32 0 38Z',jade,2,'#8cba8b')
  +path('M-12 34L12 31V42L-12 45Z',rust,2.5,'#df8760');
 const mill=group('translate(-15 -13)',circ(0,0,48,'#f6e5bc',jade,4)
  +circ(0,0,40,'none',jade,2)+repeat(12,j=>group('rotate('+(15+j*30)+')',path('M0 0V-39M-7-48L-7-55H7V-48Z',jade,3,wheat)))
  +circ(0,0,10,ivory,jade,4)+circ(0,0,4,rust))
  +path('M-61 39Q-51 33-41 39T-21 39T-1 39M-49 50Q-39 44-29 50T-9 50',jade,3)
  +path('M17-3L10-17Q20-26 31-21Q44-27 54-16L46-3Q69 26 61 50Q33 63 3 51Q-7 23 17-3Z',ink,3,ivory)
  +path('M13-4L49-4M19-4L24-12M39-5L36-14',rust,3)
  +path('M9 43Q19 41 26 33Q31 25 38 33L54 43Z',gold,2,'#f8e0af');
 const loaf=group('rotate(-15)',path('M-65 10Q-61-37 2-38Q66-38 70 10Q64 41-9 39Q-67 38-65 10Z',rust,3.5,wheat)
  +path('M-64 15Q-11 34 69 10Q56 42-12 39Q-56 37-64 15Z',rust,2,'#d98944')
  +repeat(3,j=>group('translate('+(-32+j*30)+' '+(j===1?-5:0)+')',path('M-11-24Q4-24 13 10Q-5 5-11-24Z',rust,2,ivory))))
  +path('M-25-41Q-35-47-25-56M1-48Q-6-56 3-64M25-50Q18-57 27-62',jade,3);
 // The neighbour calls out, a worker restores the spout, water passes to others.
 const alert=path('M-60 43Q-56 10-34 7L-32-6Q-49-14-47-37Q-44-58-21-59Q7-59 7-31L16-17L6-15Q10 3-12 0V14Q-3 24 0 54Z',ink,3.2,'#f7d0a0')
  +path('M-47-23Q-65-58-32-65Q2-73 12-44Q-27-38-37-22Z',jade,3,'#8cc3b1')
  +path('M-49-37Q-31-49 7-54M-42-29Q-28-41 7-46',jade,2)
  +circ(-4,-28,2.7,ink)+path('M-59 44Q-57 14-33 5L-13 16L2 57Q-36 66-59 44Z',jade,3,'#95c5b8')
  +path('M-24 50L15 18L18 3L39-9Q43-9 42-3L29 8L38 8L46 5Q54 7 46 15L25 27L-4 63',ink,3,'#f7d0a0')
  +path('M-33 52L-4 27L14 48L-5 64',jade,3,'#95c5b8')
  +path('M24-29L48-46M32-20L60-27M17-8L22-9',rust,4);
 const repair=path('M-55 56V-22Q-55-47-14-67Q26-47 26-22V56Z',jade,3.5,'#dbece2')
  +path('M-44 51V-22Q-44-42-14-54Q14-39 14-22V51M-60 56H32',jade,2.6)
  +circ(-15,-18,11,ivory,gold,3)+path('M-15-18H6Q10-18 10-10V-3',rust,6)
  +path('M-27 25Q-30 9-21 3Q-10 21-19 26Q-23 29-27 25Z',jade,2,aqua)
  +path('M-44 33H18L12 49H-38Z',jade,3,aqua)
  +group('translate(37 17) rotate(32)',path('M-6 39V-9Q-27-24-10-42V-27L0-21L10-27V-42Q27-24 6-9V39Q0 46-6 39Z',ink,3,wheat)+circ(0,34,2.6,ink));
 const share=group('translate(-26 -10) rotate(29)',path('M-13-25Q-53-22-35 4Q-29 10-19 11',rust,6)
  +path('M-16-43H27L14-32V-17Q42-1 24 33H-21Q-35-1-14-17Z',rust,3,wheat)
  +path('M-13-26H14M-23-1L-9 11L2-1L15 11L26-1M-23 17H26',rust,2.7))
  +path('M22-35Q42-30 42 12M26-30Q35-25 35-5',jade,4)
  +path('M12 19H61L55 55H17Z',jade,3,'#cde8db')+path('M15 34Q25 28 36 34T58 34L55 55H17Z',jade,2,aqua);
 const scenes=water?[alert,repair,share]:[sheaf,mill,loaf];
 return '<svg xmlns="http://www.w3.org/2000/svg" class="umran10" role="img" aria-label="'+safe(r[langs[0]])+'" viewBox="0 0 800 510" width="800" height="510" text-anchor="middle" stroke-linejoin="round" stroke-linecap="round">'+
  label(0,400,45)+'<g opacity=".36">'+skyline+'</g>'+
  path('M6 300H794M18 306H782',gold,1.6)+
  [272,528].map(x=>group('translate('+x+' 231)',path('M-28 0H26M15-9L26 0L15 9'+(water?'M-16-9L-27 0L-16 9':''),rust,3.6))).join('')+
  scenes.map((v,j)=>group('translate('+(144+j*256)+' 231)',
   circ(0,0,94,ivory,gold,2)+circ(0,0,88,'none',gold,1)+v+
   path('M-8 94L0 86L8 94L0 102Z',gold,2,ivory)+label(j+1,0,145))).join('')+
  path('M56 447H744M144 428V447M400 428V447M656 428V447',gold,1.6)+
  [144,400,656].map(x=>circ(x,447,5.5,jade,ivory,2)).join('')+
  path('M348 472H379L400 459L421 472H452M387 472L400 480L413 472L400 464Z',gold,1.6,wheat)+'</svg>';
}

function reason10(r,langs){
 const a=r.step===0, loc=(s,l)=>s.split('|')[['tr','en','es','de','fr'].indexOf(l)];
 const rows=a?[
  ['Gözlem|Observation|Observación|Beobachtung|Observation','Pamuk yandı.|The cotton burned.|El algodón ardió.|Die Baumwolle brannte.|Le coton a brûlé.'],
  ['Beklenti|Expectation|Expectativa|Erwartung|Attente','Tekrar yanmasını beklerim.|I expect it to burn again.|Espero que vuelva a arder.|Ich erwarte, dass es wieder brennt.|Je m’attends à le voir brûler encore.'],
  ['Zorunluluk|Necessity|Necesidad|Notwendigkeit|Nécessité','Başka türlü olması imkânsız mı?|Could it have happened otherwise?|¿Podía haber ocurrido de otra forma?|Konnte es auch anders kommen?|Était-il possible qu’il en soit autrement ?']
 ]:[
  ['Etki|Effect|Efecto|Wirkung|Effet','Ateş pamuğu nasıl etkiler?|How does fire affect cotton?|¿Cómo actúa el fuego sobre el algodón?|Wie wirkt Feuer auf Baumwolle?|Comment le feu agit-il sur le coton ?'],
  ['Şartlar|Conditions|Condiciones|Bedingungen|Conditions','Pamuk kuru mu, ıslak mı?|Is the cotton dry or wet?|¿Está seco o mojado el algodón?|Ist die Baumwolle trocken oder nass?|Le coton est-il sec ou mouillé ?'],
  ['Engel|Obstacle|Obstáculo|Hindernis|Obstacle','Isının ulaşmasını ne engelleyebilir?|What could block the heat?|¿Qué podría impedir el paso del calor?|Was könnte die Hitze abhalten?|Qu’est-ce qui pourrait bloquer la chaleur ?']
 ];
 const line=(s,y,i,n)=>'<text x="136" y="'+y+'" font-size="'+(n?18:s.length>38?26:29)+'" font-weight="'+(n?700:530)+'" fill="'+(n?'#f4c479':i?'#b6e4db':'#fff8e7')+'">'+safe(s)+'</text>';
 const content=rows.map(([t,u],i)=>{
   const b=langs.map(l=>loc(t,l)),title=[...new Set(b)].join('   ·   ');
   return '<g transform="translate(0 '+(i*153+103)+')"><circle cx="75" r="30" stroke="#c39a50" fill="#163d42" stroke-width="2"/><text x="75" y="9" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="#ffe5aa">'+['I','II','III'][i]+'</text>'+line(title,-38,0,true)+langs.map((l,j)=>line(loc(u,l),langs.length===1?15:3+37*j,j,false)).join('')+(i!==2?'<path d="M136 75H754" stroke="#b69865" opacity=".55"/>':'')+'</g>';
 }).join('');
 return '<svg class="reason10" viewBox="0 0 800 510" width="800" height="510" role="img" aria-label="'+safe(r[langs[0]])+'" style="font-family:var(--body)"><rect width="800" height="510" rx="8" fill="#102f38"/><rect x="11" y="11" width="778" height="488" rx="4" fill="none" stroke="#bc9c65"/><path d="M75 72V439" stroke="#bc9c65" stroke-width="2"/>'+content+'</svg>';
}

// Schematic instrument plates. These are not facsimiles or to-scale reconstructions.
function tools10(r,langs){
 const dental=r.step===1, prefix='zs10-'+r.step+'-', loc=(s,l)=>s.split('|')[['tr','en','es','de','fr'].indexOf(l)];
 const ink='#102f39',gold='#e3b86f',ivory='#fff4db',aqua='#88b9b2',line='#74928a';
 const g=(tr,body)=>'<g transform="'+tr+'">'+body+'</g>';
 const path=(d,s='none',w=1,f='none')=>'<path d="'+d+'" stroke="'+s+'" stroke-width="'+w+'" fill="'+f+'"/>';
 const disk=(x,y,r,f,s='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const text=(x,y,s,z,c=ivory,b=550)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+z+'" font-weight="'+b+'" text-anchor="middle">'+safe(s)+'</text>';
 const fill=id=>'url(#'+prefix+id+')', repeat=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('');
 const grad=(id,colors)=>'<linearGradient id="'+prefix+id+'" x2="0%" y2="100%">'+colors.map((s,j)=>'<stop offset="'+(j/(colors.length-1))+'" stop-color="'+s+'"/>').join('')+'</linearGradient>';
 const metal=fill('steel'),bronze=fill('bronze');
 const defs='<defs>'+grad('steel',['#587681','#ebf2ee','#e2e4d5','#a3bab7','#60777b','#a3b8ba'])+grad('bronze',['#8a562b','#ffdd9a','#dab477','#996438','#bf8a49'])+grad('panel',['#163e44','#0e3037','#102930'])+'</defs>';
 const labels=dental?['Diş taşı kazıyıcıları|Dental scalers|Raspadores dentales|Zahnsteinschaber|Détartreurs','Diş kerpeteni|Dental forceps|Fórceps dentales|Zahnzange|Davier']:['Taş kırma pensi|Crushing forceps|Pinzas trituradoras|Steinbrechzange|Pince à broyer','İnce taş delgisi|Fine stone drill|Broca fina|Feiner Steinbohrer|Foret fin'];
 const title='Temsili çizimler|Schematic drawings|Dibujos esquemáticos|Schematische Skizzen|Dessins schématiques';
 const cap=langs.map(l=>loc(title,l)).join('   ·   ');
 const label=(i,y)=>g('translate(144 '+y+')',text(0,-40,i?'II':'I',23,gold,700)+path('M-57-29H-8L0-34L8-29H57',line,1.5)+
  langs.map((l,j)=>{const value=loc(labels[i],l);return text(0,(langs.length===1?19:6)+j*30,value,value.length>18?20:22,j?gold:ivory,600)}).join('')+
  (dental?'':text(0,69,i?'Al-Mishaab':'Al-Kalaleeb',19,aqua,500)));
 const handle=(x,y,len,h=10)=>g('translate('+x+' '+y+')',
   '<rect x="0" y="'+(-h)+'" width="'+len+'" height="'+(2*h)+'" rx="'+h+'" stroke="#0c2029" stroke-width="1.4" fill="'+metal+'"/>'+
   repeat(Math.floor((len-42)/10),j=>path('M'+(j*10+17)+' '+(h-2)+'l8 -'+(2*h-4),'#53686c',1.6))+
   [8,len-18].map(x0=>'<rect x="'+x0+'" y="'+(-h-1)+'" width="10" height="'+(h*2+2)+'" rx="2" fill="'+bronze+'"/>').join(''));
 const scraper=(n,tip)=>g('translate(318 '+(105+n*58)+')',path('M160 -5L349 -3V3L160 5Z','#b6c8c7',.8,metal)+handle(1,0,213,9)+path(tip,'#e5ebdb',1.2,metal));
 const scalers=scraper(0,'M337-3Q369-3 375-16Q382-29 398-25L414-18Q392-21 383-10Q377 4 337 3Z')+
   scraper(1,'M337-3H388L411-13L426-6L399 3H337Z')+
   scraper(2,'M337-3Q381-5 394 5Q406 17 427 8L417 22Q405 30 389 13Q376 3 337 3Z');
 const forceps=(y,wide)=>{
   const jaw=wide?'M257-9Q279-17 304-32Q342-55 374-38Q394-29 418-30L416-10L401-6L395-14L387-8L378-18L369-13Q341-28 319-16L285 5L263 8Z':'M257-8Q318-17 343-27Q372-39 387-24L413-7L405-3L392-7Q364-20 350-14L270 9Z';
   const lever=path('M9 58Q97 55 195 18Q235 1 260-9L276 4Q238 27 198 39Q113 67 45 70Q-5 74 9 58Z','#b5c8c8',1.1,metal)+path('M23 61Q123 54 231 14','#eef5e6',1.7)+path(jaw,'#d7e5db',1,metal)+
     path(wide?'M288-17Q347-57 388-27':'M300-11L356-26Q373-31 384-21','#f5f1d9',2)+path('M37 56L39 70M47 55L49 69M186 21L193 40M196 17L203 37',gold,4);
   return g('translate(318 '+y+')',lever+g('scale(1 -1)',lever)+disk(266,0,19,bronze,'#394849',1.5)+disk(266,0,12,metal,'#81512e',1.8)+disk(266,0,5,bronze)+path('M262 2L270-2','#4c4237',1.8));
 };
 const drill=g('translate(315 365)',path('M110-9L375-5L430 0L375 5L110 9Z','#c1cece',1.4,metal)+handle(0,0,148,16)+path('M144-11L179-8V8L144 11Z',gold,1,bronze)+path('M189-4L371-2','#e5edeb',1.7)+
    path('M352-3L402-1L420 0L380 3Z','#465c60',1.2,'#748986'));
 const exhibits=dental?scalers+forceps(370,false):forceps(161,true)+drill;
 return '<svg xmlns="http://www.w3.org/2000/svg" class="tools10" viewBox="0 0 800 510" width="800" height="510" role="img" aria-label="'+safe(r[langs[0]])+'" font-family="DM Sans, sans-serif" stroke-linejoin="round" stroke-linecap="round">'+defs+
  '<rect x="5" y="5" width="790" height="500" rx="13" fill="'+fill('panel')+'"/><rect x="15" y="15" width="770" height="480" rx="7" fill="none" stroke="#ae965f" stroke-width="1.6"/>'+
  text(400,48,cap,19,gold,600)+path('M39 67H761M39 262H761M284 85V241M284 282V454',line,1.3)+
  [67,262].map(y=>g('translate(284 '+y+')',path('M0-7L7 0L0 7L-7 0Z',gold,1,ink))).join('')+
  label(0,161)+label(1,358)+exhibits+path('M55 475H745',line,1)+repeat(53,j=>path('M'+(62+j*13)+' 475v-'+(j%4?5:11),j%4?line:gold,1.5))+'</svg>';
}

function join10(langs){
 const words={tr:'Telefonunuzda açın',es:'Abrir en el móvil',en:'Open on your phone',de:'Am Handy öffnen',fr:'Ouvrir sur mobile'};
 const pair=langs.join('-'), link='https://alicetinkaya76.github.io/islamic-civilizations-v10/#'+pair+'/1/1';
 return '<aside class="qr10"><a href="'+link+'" rel="noopener noreferrer" target="_blank"><img width="196" height="196" src="art/join-'+pair+'.png" alt="QR · '+pair.toUpperCase()+'">'+langs.map(l=>'<span lang="'+l+'">'+words[l]+'</span>').join('')+'</a></aside>';
}

// Natural Earth 1:10m public domain land polygons, two regional views.
const euroCoast10=["M649,371.6 649.6,370.3 648.8,367.8 648.6,366.1 647.7,364.3 645.3,362.4 643.8,362.4 643.5,361.2 643.3,360.2 642.4,358.5 640.6,357.1 639.7,358.2 638.5,358.3 637.1,359.1 636,358.6 635.7,357.2 635.9,356.2 635.6,355.2 634,356.1 633.4,357.7 632.3,359.3 630.6,361.3 628.4,365.4 630,367.1 629.6,368.8 629.9,370.1 629.5,371.4 629.8,372.7 630.9,372.3 633.5,373.4 633.4,374.5 633.2,376.3 633.5,377.5 633,378.5 631.1,378.5 632.2,379.7 632.1,380.7 631.1,381.7 630.5,382.6 630.7,384.3 631.8,384.7 632.3,385.8 631.5,387.3 631.3,389 631.1,390.9 631.6,392 631.3,393.1 631.9,391.3 632.4,392.6 631.1,394.2 630.8,392.8 630.6,394.3 630.5,395.3 629.8,397.8 628.9,399 630.2,401.3 631.1,400.8 631.1,402.2 630.2,401.5 630.7,402.6 631.7,403.4 631.6,405.7 630.6,406.1 630.3,404.9 629.6,403.9 628.6,404.2 629.5,405.2 630.1,406.9 631.6,408.7 633.1,409.4 634.4,410.5 635.7,411 636.3,412 637.8,412.4 638.8,414.4 638.5,415.5 640.2,416.3 639.7,418.7 639.8,420.3 641.4,420.4 642.9,421.4 643.9,420.8 644.7,419.6 644.6,418.2 646,418.2 646.3,417 645.6,415.7 644.8,413.7 646,413.5 646.4,412.4 647.5,412.1 649.2,411.9 650.4,411.3 650.6,409.5 651.2,407.3 652.3,405.4 652.3,404.1 653.4,403 654.6,403.3 655.3,402.1 656.2,401.3 656.6,399.3 656.3,398.2 655.4,397.2 655.5,395.8 655.3,393.7 653.4,393.1 652.3,393.7 650.5,389.8 649.2,389.3 649,388.2 648,386.2 647.6,384.4 648.4,383.5 648.4,382 647.7,381.2 647.1,379.3 648.1,379 648.1,376.8 648,375.3 648.8,373.9 648.7,372.4ZM452.9,515 453.4,511.6 453.2,509.1 451.9,505.2 453.7,491.9 450.7,490.6 454.9,486.8 455.4,485.3 454.6,484.2 458.3,483 457.6,480.7 455.4,481.6 451.7,480.3 446.5,482.7 444.4,481.8 444.8,479.5 443.4,480.2 441.4,479.7 439.8,478.2 438.5,478.3 435.6,477.4 436.1,479.1 435.7,480.1 434.5,481.3 431.2,481.8 429.2,480.4 425.6,480 424.7,478.1 422.7,477.4 420.3,479 420.1,480.6 419.2,481.6 413.9,483.3 411.7,483.1 409.5,484.4 408.8,485.8 407.4,486.8 404.9,487.3 401.4,485.6 401.7,484.2 396.6,481.7 388.2,481.3 385.7,482 382,481.2 375.7,484.3 371.6,483.5 371.4,484.7 370.2,485.1 368.2,483.5 366.9,483.6 364.7,486.2 361.6,488.3 359.2,488.4 357.6,487.4 351.6,489 341.6,489.4 336.7,490.7 335.1,491.5 333.8,493.1 330.3,494.2 327.2,496.5 325.5,496.9 325.1,497.9 322,500.3 320.6,504.4 318.7,505.9 315.4,505.2 314.4,503.4 312.3,503.8 311.6,506.2 310,507.5 308.9,507.6 307.2,506.4 305.8,507.6 303.5,508.4 301.1,510.7 299.5,515ZM347.6,357.3 347.6,356 345.7,355.8 344.7,355.1 343.5,355.3 342.9,356.3 342.5,357.8 343,359.4 344.1,360 346.2,359.1 347.3,358.3ZM590.6,223.5 590.4,222.1 588.8,221.8 586.8,221.3 586.3,220.3 584.3,219.7 583,219.9 581.7,221.4 577.4,221.1 574.9,219.7 574,219.1 573.1,218.2 570.9,218.5 567.2,216.6 564.4,215.7 563.8,216.5 562.3,216.8 562.2,215.6 559.7,215.2 559.5,217.9 559,219.7 556.8,220.3 556.4,221.5 555.3,222.6 555.1,224.4 553.7,224.2 552.5,224 551.3,223.3 550.5,224.5 549.2,225.1 545.2,224.4 544.2,223.8 543.7,221.9 541.1,220.5 540.5,221.7 540.8,223.9 540.4,224.9 539.5,225.9 538,225 536.3,224.5 535.3,224.8 535.3,226 534.5,229.1 532.4,230.6 528.5,231.6 526.9,232.8 525.8,233.1 523.9,234.7 524,235.8 525.3,237.1 525.8,238.2 526.9,239.1 527.9,240.8 526.3,243.5 527.4,243.9 529.2,244.9 528.6,246.6 528.6,248.6 526.9,249 524.5,247.2 524.6,246.1 524,245.1 522.4,244.6 520,245.6 519.1,245 515.8,244.5 515.9,243.3 514.8,243.9 515.3,245.2 514.8,246.1 511,246 509.6,246.2 505.9,246.4 504.8,248.1 502.6,248.3 501.8,249.1 500.9,249.8 499.8,250.7 497.3,250.8 495.7,250.8 493.7,248.7 492.2,248.1 489.3,247 487.7,247.7 487.3,246.7 486.7,248.6 487.2,249.7 486.8,250.7 486,251.3 484.9,252.8 482.6,253.4 483.3,251.2 481.3,251.5 480.8,250.5 480.4,248.7 479.1,247.5 477,247.5 476.5,246.5 474.8,247.9 472.8,247.6 473.4,248.8 474.4,249.5 472.3,253.6 473,255 473.3,256 473.9,257 473.3,258.1 474.7,258.2 477.7,259.1 478,261 481.8,262.8 483.2,262.3 483.8,261.1 485,260.2 486,259.5 487.3,260.8 487.3,262.4 490.4,262.4 491.8,263.1 491.6,264.1 493.3,264.2 496,264.5 496.8,263.5 497.5,261.3 498.8,260.2 501,259.7 502.6,260.1 503.6,259.2 505.5,259.4 506.9,259.6 510.4,258.8 512.2,258.5 514.9,257.5 513.8,259.6 514.3,261 516.3,262.3 516.3,264 517.5,264.6 517.9,265.8 520.8,267.1 523.8,267.3 525.3,268 530.3,268.5 531.7,269.3 535.6,269 538.7,270 541.8,270.1 543.7,270.8 544.8,270.8 546.4,271.7 550.3,271.7 551.2,272.3 552.6,273.1 553.4,271.9 554.9,271.3 556.6,270.2 557.6,268.2 558.9,267.7 560.1,267.4 566.2,267.2 567.4,267.9 568.7,266.6 570,266.4 571.7,265.9 573.6,265.5 575.8,266.2 575.5,265.1 575.7,263.2 577.8,262.3 579.6,260.7 580.4,259.3 582.7,259.6 583.8,259.4 582.8,258.9 583.9,258.3 584.2,256.4 582.9,256.2 582.7,254.1 583.6,253.3 582.8,251.8 582.9,250.7 586.3,249.4 586.8,248.2 586.4,246.9 586.1,245.7 582.5,244.9 584.2,243.9 585.1,242.8 587,243.3 587.7,244.3 588.8,244.6 589.6,243.7 590.4,244.4 593.2,243.8 592.7,241.8 592.1,240.4 593.1,240 593.2,238.9 594.4,237.3 593.1,236.6 593.3,235.2 591.7,233.9 591.3,231.4 590.4,229.9 589.5,229.3 589.8,227.3 591.2,225.5 591.1,224.1ZM698.1,159.7 697.5,158.1 700,157.2 703.7,158.5 707.9,155.6 709,153.2 710.3,152 715.6,152 720,151.4 722.2,150.5 725.6,151.1 732.3,151 737.3,151.6 738.8,152.5 742.5,152.7 743.1,153.7 746.7,153.8 749.7,154.9 754.4,154.7 755,156.8 756.4,157.1 756.3,158.5 758.5,158.4 759.6,157.7 763.1,158.4 762.6,160.6 764.7,160 764.8,158.5 767.3,159.1 769.1,159.1 771.4,157.1 773.3,159.8 775.4,158.8 777.7,159.2 778.2,161.5 779.3,161.7 780,160.8 780.8,159.7 783.7,158.9 785,157.5 786.6,158.1 787.6,160 787.6,161.4 789.1,163.3 790.4,162.7 791.5,162.9 792.1,161.8 794.2,160.6 795.2,160.8 795.8,161.7 797.3,161.9 798.2,161.2 802.4,160.8 805,162.5 805,65.4 803.2,64.5 801.7,65.3 798.5,64.9 796.9,66.4 794.9,66.4 791.7,68.4 789.5,66.1 790.1,64 791.1,63.4 790.3,62.5 784.5,60.9 781.8,61.9 781.3,62.8 779.7,62.6 777.8,59.5 774.2,59.4 773,60.5 769.8,57.9 766.8,59 764.5,61 763.9,62.3 762.3,63.1 761.5,65.9 759,65.8 757.6,65.1 756.2,66.1 754.4,65.1 751.7,65.2 749.2,67.9 745.9,68.3 745.5,70.9 744.5,72 744.7,73.3 743.2,76.2 748.3,76.8 746.5,78.7 745.6,80.7 743.6,80.2 740.2,80.3 739.6,82.2 738.2,84.1 733.9,84.7 732.5,86.3 732.4,87.7 731.5,88.5 731.3,90.8 731.8,92.9 730.1,94.2 729.8,96.1 728.5,98.3 731.1,98.3 732.6,100.2 732.2,102 730.5,102.6 728.3,102.2 728.5,101.1 727.3,98.8 725.9,99.9 723.3,99.7 722.5,101.5 721.2,102.5 717.2,102.4 716.5,103.4 717.1,105 716.9,106 715.3,106.2 710,107.9 708.1,107.7 706.7,106.3 704.7,106.9 702.7,106.5 698,107.6 695.8,106.7 697.5,114 700.8,122.1 702.3,124.1 701.7,125.9 702.6,127.3 702.8,133.1 701.9,134.7 694.3,138.2 690.7,143 691,144.1 694.3,145 695.8,145.4 696.2,146.7 697.3,146.7 698.2,147.6 698.8,149.5 698.1,150.6 697.5,152.9 697,154.8 697,156.6 697,159.2 697.7,160ZM360.9,171.4 361.7,172.3 361.2,173.3 361.6,174.3 361.9,175.4 363.1,175.6 364.6,177.5 366.2,178.1 366.9,177.2 369.6,176.2 371,177.7 371.9,178.6 372.2,180.9 372.8,182.2 373.8,182.6 375.6,182 377.7,182.9 378.6,186.4 379.7,186 381.4,185.8 384,185.8 385.6,186.9 386.3,187.9 386.4,188.9 386,190.6 387.4,192.1 386.2,192.9 386.2,194 387.2,194.4 388.4,194.3 391,194.9 394.5,193.6 394.9,191.6 396.6,190 397.8,190.1 397.8,191.6 397.2,192.6 396.5,194.3 397.5,194.9 397.4,196.6 397.6,197.9 399.5,197.9 400.4,198.5 402.7,200.3 404.1,200.2 404.9,201.1 406.4,202.2 407.2,203.4 407.3,204.4 408.8,203.9 409.9,203.6 411.4,203.7 412.7,203.6 413.6,202.7 414.2,201.2 413.7,200 412.8,199.1 411.6,197.8 411.7,196.5 412.2,194.6 413,193.9 413.4,192.4 414,191.3 415.1,190.6 416,189.6 417.3,189.9 417.9,190.8 418,189.8 418.6,188.9 420.4,187.5 421.8,186.6 421.4,185.3 421.6,183.9 421.4,182.8 420.1,182.5 418.9,182.2 419.7,180.5 418.5,179.7 417.6,178 416.2,177.8 412.7,176.9 411.6,176.8 410.3,175.5 411.1,173.5 412.2,172.3 412.4,170.9 413,169.6 413.5,168.3 412.5,168.1 411.7,167.4 410.5,167.5 409.1,166.8 408.6,165.6 407.6,165.1 406.2,165.7 403.4,165.7 403.2,164.6 402,164.5 401.1,163.2 401.3,161.7 400.4,160.9 399.3,162.4 396.2,162.3 397.2,160.9 395.7,160.7 394.5,162 392.7,162.2 392.5,161.1 390.9,161.2 390,161.7 390.7,163.2 389.5,163.7 388.2,163.3 388.6,164.6 387.9,163.5 386.7,164.9 382.8,166.9 380.9,166.9 380.4,165.8 377.8,165 376.2,165.2 375.3,166.2 374.3,166 373.6,165 373.7,164 370,164.1 360.4,169.5ZM603.2,349.2 604.6,349.6 605.2,350.6 606.5,351.7 607.9,353.1 611.6,355.6 613.4,356.1 614.2,356.9 615.9,357 616.6,355.8 616.8,354.7 615.5,352.5 615.1,351.4 615.6,350.4 614.9,348.8 615.2,347.6 616.6,346.9 618.2,347 617.9,344.7 618.3,343.4 619,342.5 621.3,340.3 622.8,339.8 623.3,340.7 623.9,341.5 625.1,340.6 624.2,338.4 623.5,337.5 622.5,336.6 623.6,335.4 624.9,336.2 626,335.6 627.5,335.7 628,334.4 629.6,334 630.6,335.5 631.8,335 631.6,333.8 632.1,332.6 631.4,330.6 629.7,328.9 628.4,326.9 627.9,325.4 629.8,326 632.5,325.9 633.8,325 633.6,324 632.4,323.5 631.6,322.6 630.1,321.5 629.5,320 628,319.4 626.5,318.9 625.9,317.8 626.3,315.9 626.1,314 627,312.7 628.4,310.3 629.8,306.6 629,305.3 627.2,305.4 625.1,306.2 622.2,306.5 621.1,305.9 620.4,304.7 620.7,303.4 618.8,301.5 616.8,301.3 616.3,302.2 614.6,300.9 613.2,300.7 611.8,299.9 611.1,301 609.4,301 608,300.1 606.6,301.6 605.4,302 603,299.8 601.2,300.8 599.7,300.9 599.1,299.8 598.1,300.3 596.3,299.2 595,300.1 592.9,299 592.1,298 590.8,297.1 589.3,298.6 584.5,298.5 583,300.5 581.5,303.3 579.4,302.7 578,301.3 577.1,299.7 576.3,298.7 574.1,298.6 572.7,299.2 572.5,301.2 572.1,302.5 572.2,303.9 571.7,305 572.4,306.8 571.5,307.7 572.9,310.1 574.2,309.5 575.2,310.5 576.4,311.7 576.1,313.5 577.3,313.6 578.6,316.2 579.2,317.5 579,319.2 579.5,320.8 580.4,321.9 581.2,323.6 582.6,324.2 584,325.6 586.9,328.9 587.4,330.4 589.2,331.8 592.5,335.3 594.3,336.6 595.8,336.9 596.6,337.8 596.3,339.6 596.6,340.7 597.3,341.7 598.4,342.6 599.1,344.1 601.4,345.6 602.6,348.1 601.3,348.7 602.4,349.8ZM741.1,375 741.3,374 744.4,373.3 744.9,371.6 745.7,370.1 747.8,370.3 749.1,370.1 751,369.5 752.8,367.6 754.8,368.1 755.5,367.3 758.4,369.6 760.7,371.6 761.7,370.4 763,370.1 765,370.6 765,369.5 768.3,370 767.8,367.8 766.5,366.8 765.6,365.7 764.1,363.7 764.6,362.6 763.4,361.7 763.2,360.6 762.1,359.3 760.7,359.3 759.6,359.2 760.2,357.2 762.4,357.1 762,355.6 763.8,354.9 763.7,353.7 766.3,353.8 766.1,350.7 766.5,348.7 766.1,346.7 767.1,343.7 768.3,342.3 769.9,338.8 773.2,338 774.3,338.3 775.6,339.3 777,337.4 777.7,335.6 777.2,334.1 777.2,331.1 775,331.2 771.5,330.6 767.7,328.7 766.6,325.6 763.6,326.5 762.1,324.7 758.1,325.1 756.6,323.8 756,322.7 753.6,322.2 752.4,321.5 750.1,321.9 748.1,323 741,324.2 738.4,325.1 736.9,326.9 734.9,328.3 732.5,331.3 730.7,331.6 728.9,332.7 726.4,333.1 724,331.9 721.3,331.6 719.4,330.9 715.3,331 711.5,329.8 709.7,330.7 706.5,330.8 699.9,328.9 697.5,329 695.8,328 693.2,327.9 690.1,328.7 686.2,328.9 685.6,327.7 686.2,325.5 688.4,324.7 688.5,323.4 686.5,322.7 683.1,320.4 681.7,321.6 681.5,324 680.5,324.1 678.4,325.6 677.6,329.6 678.2,330.7 678.5,332.3 679.5,333.1 679.6,335.1 680.3,337 681.5,338 682.6,338.7 683.7,339 684.9,340.2 685.2,341.2 686.4,342.6 687.7,343 687.3,345 685.3,347.5 683.6,349.9 681,350 678.8,351.5 679.7,353.3 679.1,354.4 678.8,356.8 680.4,358.2 680.5,359.3 680.1,360.5 678.8,362.2 677.5,362.5 680.5,366.6 683.5,368.4 685.4,369 686.1,372.2 687.1,374.5 688.1,375.1 688,376.2 687,377.6 687.3,381.9 687.1,383.7 690.5,384.4 691.6,383.1 692.6,382.6 694.6,382.6 696.2,382.6 697.8,383.2 698.8,382.5 700.1,382.6 702.3,381.2 703.2,381.8 704.6,381.5 704.8,379.8 706.7,380.1 708,379 708.7,380.1 711,379.8 712.2,379 713.3,381.7 715.2,382.4 716.4,383.7 718.2,382.6 721.6,384 723.8,386.1 728.1,385.2 728.8,384.4 730.9,384.9 733,383.9 734.1,384.7 737.9,383.5 738.8,381.9 738.3,380.9 738.5,379.5 737.8,377.8 736.9,377.1 736.9,376 739.4,374.9 740.4,375.7ZM582.5,269.5 581.5,269.4 579.8,270.6 580,272.5 579.1,273.3 578.3,272.7 576.9,273.1 577,274.1 574.1,275.7 573.1,275.8 572,276.8 570.2,276.8 569.7,277.7 569.4,278.9 570.1,279.8 571.2,280.6 570.8,281.6 570.8,283.1 570.8,284.9 568.4,285.2 567.2,285.5 564.1,287.5 564.9,288.6 566,289.3 564.8,289.6 564.8,291.9 565.8,292.8 562.9,294 560.9,292.8 558.8,292.1 558.1,293.1 556.8,293.2 554.7,291.7 553.6,290.1 553.5,288.8 552,290.3 551.5,291.8 550,292.9 547.5,292.5 545.5,293 543.6,292.1 542.2,294.1 541.1,293.9 540.1,293.2 538,293.2 536.1,292.1 536.3,293.3 536.9,295.3 537.8,296.4 537.2,297.6 537.3,299.1 537.5,300.2 539.6,300.4 537.8,300.8 538,301.8 540.4,304.2 540.9,305.3 541.1,306.3 541.6,307.2 542.4,308.4 542.5,307.4 544,307.5 543.9,306 544.4,305.1 545.2,303.8 544.6,302.5 545.3,303.7 546.4,303.9 546.3,302.1 547.1,301.1 547.7,300.1 548.4,297 549,295.8 550.4,295.9 552.5,297.2 554.5,299.1 557.6,301.3 558.8,304.3 558.1,306.5 558.3,309.2 560.1,312.9 561.3,313.6 564.9,317.6 566.5,318.3 567.2,319.1 568.5,319.4 566.8,319.5 564.2,318.1 564.5,319.1 563.2,318.8 562.8,319.9 561.8,319.6 562.6,320.7 563.4,322.1 565.1,324.4 567.3,327 569.2,328.5 570.9,329.4 569.9,329.2 570.9,329.9 572.7,330.8 574.9,332.5 575.5,333.3 574.7,334.4 575.3,335.6 576.2,336.3 577.8,336.9 578.8,336.6 577.9,335.9 579.8,335.8 581.4,335.3 582.9,335.3 582.3,336.2 584.4,336.2 586,337.5 590.1,338.5 590.9,339.2 593.8,342.7 597.1,344.6 598.5,346.3 600,346.7 600.3,348.3 601.3,348.7 602.6,348.1 602,346.4 599.1,344.1 598.4,342.6 597.3,341.7 596.6,340.7 596.3,339.6 596.6,337.8 595.8,336.9 594.3,336.6 592.5,335.3 589.2,331.8 587.4,330.4 586.9,328.9 584,325.6 583,325.1 581.9,324.1 580.4,321.9 579.5,320.8 579,319.2 579.2,317.5 578.2,317.1 577.9,313.9 576.4,313.9 576.7,312.4 575.5,311.3 574.5,310.2 572.9,310.1 571.6,308.5 572.3,307.2 571.7,305.6 572.2,303.9 572.1,302.5 572.5,301.2 572.5,299.9 573.2,298.8 576.3,298.7 577.1,299.7 578,301.3 579.4,302.7 581.1,303.4 582.2,300.8 583.7,299 589,299.4 590.8,297.1 591.2,298.2 592.6,298.3 595,300.1 596.3,299.2 598.1,300.3 599.1,299.8 599.7,300.9 601.2,300.8 602.1,299.9 605.4,302 606.6,301.6 608,300.1 609.4,301 610.5,301.2 611.2,300.2 613.2,300.7 614.6,300.9 616.3,302.2 616.8,301.3 617.9,301.2 618.9,301.5 619.8,303 620.9,304 620.5,305.3 622.2,306.5 624.3,306.3 623.9,305.3 625.1,305.5 626.1,304.4 625.5,302.9 625.3,301.5 624.7,300.4 626.2,300.2 626,299.1 627,299.7 628.6,299.4 630.3,299.7 630,298.3 628.6,298.2 626.5,297.3 625.3,295.9 623.6,295.2 624.5,294.2 624.2,292.4 625.2,292.6 624.3,290.9 623.1,291.5 622.6,289.8 623.5,288.7 622.7,287.8 622.4,286.6 621.5,285.4 622.5,284.3 622.5,283.2 621.2,283.5 618.5,283.4 617.2,285.4 615.7,286 614.5,287.1 613.1,287 611.4,286.1 610.1,286.1 607.6,286 606.2,286 604.9,285.5 602.5,284.8 602.3,283.8 601.5,282.8 600.2,282.4 598.8,282.3 597.5,282.4 596.6,281.7 596,279.6 595.3,278.8 593.9,278.7 592.8,278 590.2,275 590,273.9 589.4,273 588.3,272.7 586.5,271.2 585.5,270.8 584.2,270.4ZM614.2,356.9 613.4,356.1 611.6,355.6 607.9,353.1 606.5,351.7 605.2,350.6 605,349.4 603.2,349.2 602.4,349.8 603.9,350.9 600.9,349.3 599.4,349.1 598.2,347.9 595.8,346.9 593.2,346.9 592,346.3 592.7,347.5 595.4,347.8 597.6,349.1 598.7,349.4 603.7,351.8 604.9,351.5 606.3,352 608.4,354.2 609.2,355.1 611.5,355.8 611.8,357.1 614.6,358.9 615.6,359.7 615,358.6 615,357.1ZM551.6,309.8 551.6,308.6 551.2,306.7 551.2,305.1 551.6,304 550.7,303.4 550.2,302.5 549.8,301.3 549.7,299.7 548.6,300.1 549.5,302.2 550,303.7 550.4,305 548.8,304.7 549,305.7 549.3,307.1 549.9,308.7 550.3,309.8 550.8,310.9 551.6,311.8 552.4,311.1ZM556.1,304.5 557,303.9 555.8,302.4 554.6,301.5 554.6,299.8 553.6,299.7 553.3,298.3 552.6,299.7 551.6,300.6 550.8,301.5 551.4,302.3 553.9,302.9 554.1,303.9 555.6,304.7ZM586,341.6 589,341.5 590,341.1 589.3,339.8 587,339.1 582.8,338.7 583,339.8 584,341.2ZM595.1,344.6 590.4,344 587.6,343.8 586.6,342.6 585.3,342.6 584.3,342.4 585.3,343.2 583.9,342.6 582,343.1 585,344.3 587.1,344.6ZM592.5,347.8 589.2,348.2 587.5,347.6 586.1,347.8 587.3,348.1 586.2,348.8 589.6,349.6 591.6,349 593.7,349.3 595.2,349.1 594.1,348.1ZM558.7,314.3 560.3,315.9 561.3,316.6 561.8,317.6 562.8,318.8 563.6,318.2 562.6,317.3 563.8,318 561.3,315.2 561.6,316.3 560.8,315.7 559.5,313.9 558.6,313.3 559.6,313.6 561.2,314.8 560.7,313.8 558.5,312 557.5,312.2 555.7,309.9 556.2,310.9 558,313.1ZM561.8,325.8 560.7,324.8 560.4,323.8 559.3,323.1 557.6,321.5 560,324.3 561.7,327.1 563.1,328.2 562.1,327.1 563.1,327.7 562.3,326.5ZM601.5,353.1 599.8,352.2 598,352 604,354.1 602.5,353.1ZM578.1,345.5 576.8,346 577,347 579.4,346.7 580,345.7ZM557.6,309.9 557.2,308.4 555.8,307.3 554.5,307.8 555.2,308.6ZM550.5,312 550.2,310.8 549.4,309.6 549.6,311 550.1,312.1 551.5,313.5 552.2,314.8 551.1,312.9ZM581.3,338.8 580.4,338.3 579.2,338.4 581.6,339.9ZM565.7,326.8 567.1,327.9 566.3,326.7 564.2,325.2 564.8,326.1ZM563.6,323.9 561,321.8 562,323.4 563,324.3 564.1,325ZM589,352.4 590.5,353.3 590.7,352.3 589.7,352.2ZM563.9,328 564.9,329.7 566.3,330.4 564.2,328.3ZM556.6,175.4 553.8,174.8 554.1,173.1 552.8,173.3 553.2,172 552,171.2 550.4,171.1 548.6,170.6 547.8,171.8 548.9,172.1 550.1,173.1 549.6,174 547.7,174.1 544.6,175.7 543.4,175.8 542.3,176.2 541.4,177.5 536.9,177.8 536.4,178.8 535.2,180.3 533.9,179.6 532.9,180.7 531.7,180.6 531.2,181.9 528.2,182.6 528,183.9 525.1,183.7 523.8,183.9 523.1,184.7 520.2,184.8 519.5,185.9 518.4,186.5 517.4,187.7 516.9,188.6 517,189.7 516.1,188.6 514.8,187.5 514.4,186.5 513.2,186.5 513.3,188.1 514.8,189.4 514.9,190.8 515.7,191.6 519.2,193.8 519.4,194.9 520.4,195.5 519.7,197.2 519.2,198.2 518.1,199.1 518.7,200 519.9,200.7 520,201.8 521.3,203.9 522.3,206 523.7,206.8 524.4,208.1 525.7,208.3 528,208.9 530.9,212.8 532.8,213.3 534,214.5 534.1,215.6 535.7,216.8 537.7,216.6 538.2,217.8 539.6,218.3 541.1,220.5 543.9,222 544.1,223.3 544.7,224.2 549.1,225.1 550.5,224.5 551.3,223.3 552.5,224 553.5,223.7 554.8,224.7 555.3,222.6 556.4,221.5 556.8,220.3 559,220.6 559.5,217.9 559.4,216 560.1,215.2 562.2,215.6 562.3,216.8 563.8,216.5 564.4,215.7 567.2,216.6 570.9,218.5 573.1,218.2 574.2,218.9 574.9,219.7 577.4,221.1 581.7,221.4 583,219.9 584.3,219.7 586.3,220.3 586.8,221.3 588.8,221.8 590,221.6 590.6,223.5 592.4,221 593.8,219.1 594.7,218.5 596.2,218.5 598,219.4 599.2,218.9 600.6,219.5 603.6,218.4 604.7,217.1 606.1,216.9 606.6,215.2 608.2,215 609.2,214.4 609.6,213.4 609.9,210.9 610.6,209.7 614.2,207.9 614.2,206.8 616.2,205.7 618.2,204.5 619.7,204.8 621.3,204.2 620.6,200.7 617.9,199.7 617.1,197.7 617.5,196.7 616.9,195.4 615.7,195.7 613.9,194.9 612.7,195.4 612.1,194.6 609.6,193.6 608,192.4 608.5,193.3 606,194.1 604.2,192.9 603.5,191.6 602.1,191.1 601.3,190.2 602.8,189.6 604,188.6 603.7,187 602.1,187.6 599.5,187.5 598.2,187.4 597.1,186.6 595.4,186 594.1,185.1 590.3,183.9 590.8,186.4 591.8,187.1 592.2,188.6 590.7,188.6 589.1,189.3 587.2,191.3 585.1,190.3 584.6,188.8 583,186.8 581.9,186.4 581.5,185.3 580.2,185.4 579.7,184.5 579.4,183.5 580.6,182.6 582.3,181.9 582.8,180.9 581.3,179.2 579.7,178.9 578.8,179.7 577.4,179.2 576.4,180 575.5,178.5 573.6,178.6 572.7,177.1 570.9,177.3 567.1,175.8 565.7,176.4 565.5,175.1 564.6,174.6 564.1,173.6 564.3,172.4 562.7,171.9 561.7,171.8 560.1,170.9 560,172.3 559.7,174.5 557,174.5ZM459.7,85.8 461.2,85.5 462.5,85.6 467.1,86.7 467.6,87.7 469.1,87.8 470.2,87.4 471.3,86.8 472.4,86.1 473.4,85 474.2,86.1 475.2,86.5 476.2,85.6 475.7,83.5 474.6,83.2 473.3,82.3 471.3,82.9 472.3,82.1 472.3,80.8 471.3,80.6 473.1,79.2 474.9,79 475.4,77.9 474.2,76.4 473.6,75.3 473.4,74 474.4,73.7 473.6,72.5 472.5,72.8 473.1,72 475.3,71.6 476.1,70.8 477.7,69.6 475.8,69.5 474.5,68.2 473.2,68.1 475,67.8 476.7,68.6 479.7,67.8 481,66.9 480.7,65.5 478.3,65 480.1,64 481.6,64 482.4,65 483.9,63.3 484,61.7 484.3,59.8 483.5,58.1 484.1,57.2 485,56.7 485.8,55.5 487.1,54.8 488.1,55.3 487.9,56.6 486.9,56.5 485.7,57 486.5,57.8 487.5,57.5 488.4,58 488.3,59.1 488.8,57.5 490.1,56.2 491,57.1 491.3,58.1 492.1,56.4 493.1,55.7 494.6,54.1 494.8,52.5 495.4,51.5 493.7,49.9 488.8,50 487.5,49.9 485.8,49.1 485.3,48.1 483.8,49.2 483.6,50.9 483.4,49.1 485.4,47.8 485.6,46.4 483.9,46.3 482.8,46.1 481.6,46.4 480,46.9 477.6,47.4 479.1,46.9 482.3,45.5 483.3,46 485.1,45.8 484.7,44.3 484.3,41.4 484.5,40.4 483.1,39.5 480,37.6 478.8,38.1 479.9,37.4 481.5,38.1 483.8,39.6 485.1,39.4 486.6,36.2 487.2,35.3 488.6,34.2 488.3,30.8 488.8,29.8 487.3,27.9 486.9,26.8 487.4,25.5 488.7,24 489.5,23.4 485.6,25.1 483.2,26.2 479.5,26.4 476.6,29.3 473.2,34.1 472,35.1 470.6,35.8 467.7,36.3 463.7,35.9 462.6,36.6 460.5,37.1 457.9,36.7 455.2,39.3 452,43.5 451.9,45.9 451.9,44.3 453.1,45.5 455.1,46.8 456.2,48 457.3,48 457.4,47 456,46.6 454.5,46.2 456,46.2 455.7,44.2 457.1,43.4 457.9,41.7 458.9,40.4 460.2,40.4 461.6,39.7 464,38.8 465.8,38.5 467.9,39.4 471.9,38.3 473.3,38.3 474.8,37.7 476.7,37.1 478.7,38.1 476.2,38.1 475,38.5 473.7,40.1 471,38.9 468.6,39.5 467.2,40.7 466.6,41.7 467.4,42.4 466.8,43.7 467.9,45 466.7,46.2 468.3,46 469.2,46.7 468.7,49.1 470,49 469.2,49.7 468,48.7 468.4,47.5 466.4,47.3 465.5,48.7 464.9,47.5 465.5,46.6 466.8,45.8 465.9,44.6 465,43.5 463.3,43.7 462,44.6 461.5,45.5 462.7,45.8 460.9,46.1 459.9,47.4 458.9,47.6 460.2,49 459.9,50.4 458.2,50.8 457.5,49.7 457.1,48.7 456.2,49.4 455,48.6 453,48.7 452.1,48.1 451.2,47.3 451.7,46.3 450,49.3 450.1,56.9 449.7,58.8 449.7,60.9 450.3,59.1 452.5,59.7 453.1,61.7 454,62.7 454.2,63.8 451.1,65.5 451.1,64.2 450.4,61.9 450.9,66.5 450.4,69.1 449.5,71 451.1,71.8 453,73.1 451.9,72 452.3,70.6 453.3,70.8 455.1,73.2 457.5,73.5 458.6,76.2 458.4,77.2 459,80.3 456.9,80.1 456.5,79 455.5,79.5 455.3,81.1 456,81.9 456.9,81.3 457,80.3 458.9,80.5 458.3,82.2 458.8,84.5 458.6,85.7ZM511.7,85.2 510.8,84.7 510.4,83.5 512.5,84.1 514.4,83.5 513.9,81.8 514.8,81.1 512.8,80.3 512.9,79.3 513.6,80.3 513.9,79.2 514.9,78.4 518.3,77.8 519.4,77 519,75.4 517.9,74.6 516.4,74.4 515.2,72.7 516,71.4 517.3,70.3 518.5,69.8 519.8,70 520.7,69.1 521.6,67.8 521.6,65.9 520.9,64 520.2,63 522,60.4 519.8,59.2 518.6,59.2 517.2,58.6 515.9,58.6 509.9,62 511.9,62.3 513.5,67.4 513,69 512.1,68.4 510.6,68.9 511.6,67.5 512.8,67.2 512.5,65.4 511.9,64.2 511,62.9 511.3,64.6 509.9,65.7 509.5,66.8 509,68.5 507.9,67.3 506.9,67.5 508.2,66.9 507.8,65.9 505.7,66.2 506.5,65.6 507.7,65.1 506.6,63.4 507.9,63.5 508.5,62.2 505.6,62.7 502.4,62.2 500.4,61.5 503.6,62.7 504.1,64.3 503.1,64.8 501.6,65 501.8,66.6 500,67.4 499,67.2 496.5,67.4 494,67.1 495.4,67.5 497.1,68.5 494.9,68.7 497.4,69.6 498.3,70.7 497.4,71.7 498.6,72.4 499.4,74.5 497.4,75.5 499,75.8 499.9,77.3 500.2,79 501.9,78.8 506.4,79.4 507.5,78.8 507.7,80 508.9,80.2 507.5,80.6 509.2,82.3 505.9,81.4 507.7,82 509.5,82.7 510.1,83.8 508.9,84.5 507.4,84.7 508,86.2 508.9,87.7 510.1,88.8 509.9,90.4 511.2,92.9 511.4,90.1 512.4,89.2 513.1,88.1 514.7,87 513.5,85.6ZM491.7,81.8 492.5,80.7 493,78.7 492.4,77.1 492.8,75.5 491.2,73.7 489.5,73.3 491.9,72.7 491.3,71.8 490,69.9 489.8,71 489.6,72 487.9,73.2 487,73.7 487.3,72.6 488.3,71.7 487.1,71.2 484.9,69.8 483.8,70.1 478.2,72.2 477.2,71.3 476.1,71.4 474.8,72.5 477,73.7 475.2,73.1 476.7,73.9 477.3,74.8 478.2,75.7 478.3,77.2 478.6,78.4 479.7,78.7 479.8,80.1 480.1,79.1 481.8,79.4 482.5,80.3 481.1,81.4 482.3,81.4 483.2,82 485,82 488.6,82.7 489.7,82ZM509.7,89 508.6,87.6 507.6,86.2 506.4,85.3 506.5,86.3 505.2,86.7 501.9,86 499.7,84.3 497.2,84.5 496.3,85.9 497.7,87.1 496.1,87.7 496.5,88.7 499,89.3 501.7,90.9 503.6,91.6 505.8,90.7 508.3,91.2 509.5,90.5 509.5,89.3ZM560,79.3 558.8,78.6 557.6,77.9 556.2,76.6 555.3,78.2 555.2,80.7 556.5,82.3 559.7,83.4 561.2,83.6 561.7,82.4 562.3,81.5 562.4,80.5ZM461.9,44 461.4,42 462.4,42.2 462.8,41.1 462.9,39.9 461.9,40.2 461,41.4 458.4,41.7 457.9,43.1 456.7,44 456.2,45.2 457.4,45.2 458.5,46.5 460.3,46 461.2,45ZM479.4,83.1 477.6,82.5 476.7,81.6 475.5,81.6 474,82.1 475.2,82.3 476.8,83 477.5,84.1 476.1,83.8 476.5,85.2 478.4,85.3 479.9,86.1 478.4,85.6 479.3,86.4 481,86 480.2,83.9ZM491.2,84.9 491.6,85.9 490.3,86.9 491.1,89.2 493.4,84.8 494.5,82.7 495.3,80 494.3,80.7 493.7,82.4ZM517.4,82.7 516.5,82 516.5,83.2 515.7,83.9 514.6,84 514.1,84.9 515.3,85.9 516.5,84.8 517.6,84.3 520,84.5 520.6,83.4 518.7,82.7ZM495.2,32.7 493.7,33.6 495.2,34.3 496,35 497.5,33.8 498.3,32.8ZM488.3,64.8 488.3,66 489.3,66.7 490,64.8 490.7,64 490,63.1 489,62.4 488.7,61.4 488.2,62.5 489.3,63.3 488.9,64.3ZM487.4,86.2 486.2,85.2 484.6,84.7 483,83.9 486.1,87.1 488.3,86.7 487.2,85.6ZM521.7,68 520.3,69.8 520.6,70.9 522.8,70.2 521.9,68.3ZM455.2,74.8 454.6,73.7 454.4,75 455.2,75.9ZM504.7,46.5 506.4,45.3 504.3,45.7ZM280.3,155.1 281.9,154.4 280.6,155.4 279.1,156.9 276.9,160.1 275.2,160.8 273.3,162.7 272.1,164.3 272,166.3 265.8,167.3 259.7,165.9 252.3,167.2 252.7,169.7 250.6,171.5 247.6,171.1 247.1,173.6 247.2,175.6 245.5,177.8 244,178.7 243.3,180.3 241.3,180.4 242.5,182.1 241.1,182 240.8,181 239.7,181.6 239.2,184 237.5,184.6 237.6,185.7 235,187.8 233.8,188.1 233,189.1 231.8,188.6 229,189.8 228.7,192.3 231,192.1 231.3,190.9 232.4,190.5 235.1,191.6 236,192.8 236.9,194.3 237.7,193.2 239.1,192.1 238,191.3 239.3,190.2 239.2,189.1 240,190.2 240.8,189 242.4,188.2 243.9,186.8 244.9,185.9 248.1,186.2 250.6,185.2 252,185.6 252.9,186.3 252.3,185.2 251.4,184.7 252.5,184.2 253.4,183.3 252.9,184.2 254.3,185.2 255.1,186.8 256.6,186.3 259.4,188.7 261.4,188.5 261.9,186.5 262.9,185.6 264.2,184.5 263.1,183.9 264.2,183.3 263.9,181.9 265.1,180 264.6,178.5 265.3,179.6 267.3,179.4 274.2,177.3 276.9,178.2 280.3,180.4 280.8,181.8 280.5,180.5 281,179.4 287,180.3 288.6,180.2 289.1,179.2 288,178.4 286.7,178 287.4,177.1 288.8,177.7 290.3,177.4 291.6,177.6 292.9,177.1 295,177.6 295.6,176.7 298.9,175.8 296.5,173.2 301.6,176.2 301.4,174.8 302.9,174.8 302.4,175.9 303.7,174.8 305,174.9 306.2,175.6 305.5,176.4 307.4,177.3 307.9,176.3 313.6,175.8 315.7,175.1 324.3,177 325.8,175.4 330,174.5 332.2,172.9 335.7,173.2 335.5,171.8 337.1,170 339.1,169.6 342.1,168.1 342.6,166.5 342,164.2 343.2,163 337.6,163.2 335.6,163.7 332.2,163.4 331.6,162.2 329.4,162.8 330.3,161.6 331.6,161.6 328.6,160.6 326.2,161.4 327.3,160.3 329.1,160.2 330.4,159.6 332.3,159.8 334.8,158.5 335.2,156.5 334.9,155 332.2,156.2 331.2,155.6 334,155 335.4,153.5 337,154.4 338.7,154 340.4,152.8 339.2,152.1 340.5,150.6 337.1,150.4 340.4,150.3 338.5,148.8 340.2,149.5 341.3,150.7 343.6,148.2 345.3,147.6 346.1,145 346.1,143.5 346.9,142.2 348.3,138.7 348,137.7 348,135.7 347.2,133.3 346.3,132.3 340.4,129 335.5,128 331,127.7 329.1,128.1 327.8,128.9 327,130.9 326.1,132 324,131.9 322.7,130.4 321.7,129.8 320.2,129.9 322.6,127.2 325.3,125.5 325.7,124.2 325.5,122.4 323.5,118.2 322.4,116.9 317,113.8 315.5,111.8 311.5,112.5 310.1,111.7 308.9,112.3 309.8,111.3 311.3,111.8 315.8,111.2 318.5,113.5 320.6,113.2 321.9,113.8 321.8,115 322.4,114 317.6,107.6 316.5,104.9 317.4,103.6 318.8,102.9 316.3,101.9 315.6,100.6 314.1,99.9 312.8,97.2 311.7,96.2 311,94.9 307.4,93.1 302.3,91.7 300.8,91.7 300.9,90.2 299.6,88.9 298.3,85.5 298.2,84.2 297.4,83.4 295.7,79.9 294.9,77.2 294.6,75.1 294.6,72.8 293.9,71.6 293.9,70.5 292.8,69.9 291.7,69.9 287.6,65.7 286.5,66.7 285.3,67.6 284.1,69.1 282.8,69.4 285.1,73.1 282.8,74.6 280.8,75.4 279.2,76.5 278,77.5 276.5,79.7 274.8,80.4 272.7,82.5 271.6,82.3 271.2,83.8 270,84.9 268.6,84.4 266.9,85.2 267.9,85.6 266.2,85.6 265,87.9 263.9,89.5 261.9,94.1 265.4,97.9 265.5,99.3 267.1,101.2 268.3,100.9 268.7,99.6 268.6,101.4 268.1,102.9 269.7,104 271,101.8 271.2,100.5 272,101.9 273,102 275.3,99.9 274.3,101.1 275.3,102.7 273.3,104.7 274.7,105 274.1,105.9 271.7,106.9 271.2,110.5 272.2,111.2 273.6,111.2 271.6,113 270.4,115.1 272.3,118.8 273.2,119.7 275.2,120.3 276.8,119.7 276,120.6 273.9,121.1 272.8,120.3 271.4,117.9 269,118.8 270.6,121.7 271.7,122 273.3,123.2 272.7,124.2 273.6,125.2 274.9,127.6 276.4,128.1 275.5,129.6 274.4,128.7 272.1,128.4 270,129.9 269.6,131.1 272.6,133.3 271.4,135.1 270,136.6 270.2,137.8 271.8,136.9 271.6,138.4 269,139.1 268.8,140.3 270.9,141.8 272.7,141.9 272,142.9 271.2,144.3 270.3,145.6 270,146.6 270,147.8 272.6,151.4 274,151 276.2,152.9 277.6,153.3 277.1,154.4 277.4,156.6 277.4,157.8ZM298.9,176.4 297.6,177.5 295.9,177.8 294.9,178.9 296.2,178.7 299.5,180.6 301.3,180.1 301.5,179.1 303,178.3ZM332.3,161.5 331.7,162.3 332.7,163.2 335,163.2ZM710,20.5 711.1,19.4 712.5,18.6 715,18.5 715.7,17.6 717.1,17.9 718,17.4 719.2,17.3 721.5,15.9 722.7,16.1 723.2,17.6 724.5,17.2 724,16.3 725.2,16.6 726.4,16.9 727.3,17.8 728.7,18.2 729.6,19.3 731.7,19.1 732.3,20.3 736.2,20.9 736.4,22.4 738.7,23.9 740.8,26.2 742.9,27 744,28 745.4,28 746.7,27 748.7,26.8 750,25.6 751.7,26 753.4,27.3 754.7,27.4 757.1,28 757.2,26.6 758.1,26.1 758,24.9 760.1,23.7 760,22.4 760.9,21.9 763.2,21.2 764.2,20.9 764.4,19.8 762.6,19.2 762.8,18.1 762.1,17.3 762.1,15.5 761.3,14.6 759.9,12.5 759.7,11.5 759.9,10.4 760.9,8.7 758.6,0.8 759.6,-1.8 763.4,-4.4 763.7,-5 695.2,-5 695.4,-4.4 696.8,-4 697.8,-4.8 697.6,-5 697.9,-5 698,-4.9 697.3,-3.6 695.1,-3.4 695.4,-1.6 696.4,-0.6 694.9,0.6 696.7,0.4 697.6,-0.1 699.8,-0.2 701.1,-0.2 702,0.4 700.6,0.3 700.8,1.3 699.2,0.9 697.3,1.2 696,2.1 696.3,4.1 696.3,5.2 697.3,5.4 698.6,5.6 698.8,7.8 699.5,8.6 699.9,9.9 701.3,9.6 703.7,10.4 705.8,12.1 706.5,11.3 707.9,11.2 708.6,10.4 709.1,9 711.1,8.9 712.8,10.1 711.5,11.9 711.3,13.1 711.4,15.8 710.4,16.9 708.9,20.3ZM690.4,5.9 689.5,4.8 686.8,3.8 685.5,3.9 683.8,4.5 682.4,4.5 681.3,3.4 679.4,4.4 677.2,4.5 676.4,6.4 675.4,5.4 673.7,6.7 673.6,8 672.3,6.4 670.8,6 669.3,6.2 671.1,7.9 672.2,9.6 671.4,10.2 670.3,9.8 670.5,10.8 669.5,10.9 670.3,11.9 672.3,12.3 673.2,13.5 674.3,13.7 674.6,14.8 673.4,15.6 672,17.8 671.8,18.8 672.8,19.3 675.2,17.5 676.1,15.4 676.4,13.6 679.6,12 680.6,11.8 681.9,11.8 682.7,12.5 684.1,12.1 685,11.4 686.4,10.5 687.5,9.5 688.7,9.2 689.3,7.9 690.5,6.9 691.8,7.7 693.2,7.7 692.6,6.7ZM677.7,-2.2 678.9,-1.3 679.2,0.1 680,1.2 680.9,2.3 682.5,1.9 683.8,-0.3 685.1,-0.9 684.4,-0 685.5,0.3 686.2,-0.5 687.3,-1.2 688.3,-0.8 688.2,-2.2 687.2,-3.2 686.9,-4.2 685.4,-4.8 683.8,-4.7 683.5,-5 679.8,-5 679.8,-5 679.4,-4 674.7,-3.5 673.5,-3.6 675.1,-2.1 676.7,-2.3ZM693.6,4 693.3,3 691.2,2.4 690.2,2.8 689.2,3.5 691.8,5.6 693.8,5.7 694.1,4.6ZM703.5,15.2 704.4,14.5 703.3,14.1ZM350.7,171.5 345.3,174.3 345.7,176 345,178.5 345.8,181.3 344.9,184.5 345.8,185.2 344.8,185.7 344.7,187.3 346.8,189.2 344.3,188.7 343.3,190.7 339.5,193.9 329.6,196.5 323.8,199.4 322.7,200.2 321.2,203.6 321.7,204.5 324.1,205.2 326.8,205.2 327.9,204.5 326.6,205.5 322.6,206.3 320.2,208 316.5,209.2 313.4,207.9 305,206.8 302.8,206.7 302,207.8 301.2,206.3 299.1,203.1 300.4,201.7 299.8,200.1 297.5,199.7 294.3,201.1 289,199.5 288.9,200.5 290.1,200.8 290.6,201.8 289.8,203.7 290.9,205.5 290.9,207 292.6,207.9 294,210.6 295.2,210.5 294.2,210.6 294.9,212.2 294.3,213.1 294.5,214.8 295.9,214.7 295.3,216.8 294.4,218.7 295.1,221 296.9,222.8 298.3,223.3 291.3,223.8 290.2,223.3 290.5,221.7 288.9,222 287.5,223.3 288.8,224.8 288.3,226.1 287.2,223.1 285.7,223.4 285.2,224.6 284,223.1 282.7,223.5 283.5,222.6 281.8,223.1 280.2,223.1 277.2,225.5 272.8,221.3 271.3,220.1 270,220.7 270.8,219.2 270.5,218.2 268.5,219.9 268.7,218.6 265.6,219.6 263.8,218.9 262.7,220 263.6,221.1 262.6,222.4 259,221.3 258.6,222.6 256.7,222.9 256.4,221.3 255.1,221.7 253.2,222.2 251.1,223.3 250.5,222.5 249.2,222.9 247,223.5 246.8,224.9 244.4,224.9 243.8,226 243.7,229.8 246.4,229.7 251.4,227.9 248.7,230 251.7,229.4 250.8,230.3 253,230.6 247.7,230.9 247.2,229.8 246.8,231 247.1,233.5 248.2,232.1 249.9,232.3 251.2,233.1 251.4,234.9 244.8,235.8 246.8,237.3 249,237.9 250.4,240.4 250,241.6 253,241.5 253,240.2 254.2,240.3 253.9,239.1 255.4,240.6 256.6,239.6 258.4,241.8 260.4,241.5 263.6,242.2 264.9,243.9 266.2,243.6 267.5,242.1 266.3,243.8 267.5,244.2 266.3,244.1 268.4,245 269.5,243.8 268.9,243 270.1,243.3 269,244.4 269.7,246.2 269.9,248.9 270,246.2 271.7,246.6 273,247.1 272.4,244.8 273.3,246.3 275.4,245.3 276.7,246.2 276.1,247.3 273.5,247.1 274.9,248.4 277.1,248.3 278.8,247.2 277.9,248 282.2,248.3 280.1,248.6 280.8,249.9 279.1,251 280,252.3 281,252.6 279.3,252.8 280.8,253.5 282.1,253.1 283.6,254 285.6,252.5 287.8,252.4 292.4,254.8 287.8,252.8 285.4,253.4 285.4,255.7 284.1,256.3 287.5,257.4 288.1,258.6 285.9,261.8 286.1,263.4 289.4,266.2 290.8,268.3 291.3,270.5 294,271.9 296.3,272.4 296.8,273.9 298.1,273.6 300.2,275.2 301.2,274.2 302.2,274.7 301.1,276.4 300.6,277.6 302.1,278.6 303.2,280.5 302.2,281 302.9,282.2 302.8,283.5 301.6,284.3 302,285.6 304.2,287.6 301.4,285.6 300.3,286 300,287.8 302.7,288.9 307.3,292.9 308.5,295.5 309.5,301.2 312.1,303.4 310.5,302.9 311.4,303.9 311.4,305.7 310.9,303.4 308.5,300.4 307.7,296.2 305.4,293.5 303.4,292.2 303.1,290.9 301.8,292.6 299.8,311.6 301.2,308.3 303,309.6 303.3,310.7 301,310.8 299.9,313.2 299.5,318.8 296.4,334.6 293.4,338.6 291.3,339.2 292,341 293.5,340.8 294,342 295.1,341.2 297.5,342.1 297.2,344.4 296.2,345.6 298.1,346.7 298.4,345.4 299.4,345 299.3,346.2 301.6,347.3 304.9,348.5 307.8,348.6 308.2,349.9 309.6,350.7 310.9,352.4 313.2,352 314.8,350.9 316.2,352.1 317.4,351.9 318.1,353.6 319.4,354.3 322.7,353.4 324.4,354.7 325.7,353.6 326.5,354.4 330.3,354.4 330.1,353 330.5,351 333,351.1 334.7,352.2 337.4,352.4 338.4,353.8 341.5,353.8 342.9,356.3 343.5,355.3 344.7,355.1 347.6,356 348.2,357 347.4,358.5 350.8,359.8 351.9,361.7 354.2,360.2 356.4,360 360.2,362.2 362.6,361.9 363,360.5 366.9,359.1 370.9,359.9 370.2,357.9 368.8,357.2 368.7,355.6 368.6,348.7 369.8,345.1 373.1,341.6 376.2,341.2 378,339.2 383.2,335.5 385.7,335.3 386.1,336.7 392.2,337.4 393.3,337.9 393.1,339.2 397.1,339.8 395.9,338.1 395.1,334.7 395.9,335.9 396.1,338.1 397.7,339.9 397.9,338.1 400.8,338 400.1,336 401.7,335.7 402.2,336.7 403.6,336.3 402.8,338 400.4,338.4 400.5,340 403.8,340.2 404.7,339.6 405.9,341.5 405.6,342.6 408.4,342.7 409.8,343.9 410.8,343.4 413,345 413.7,346.4 415.2,345.6 414.1,344.8 415.1,344.5 416.4,345.7 418.1,345.8 417.4,346.6 418.9,346.6 419.1,345 422,345.4 422.4,344.2 426.9,343 427.1,341.4 425.5,341.5 427.5,339.7 427.7,338.4 430.3,338 431.4,335.5 434.2,335.2 434.4,333 437.3,332.3 438.2,330.7 439.6,330.6 439.6,328.3 443,323.9 442.3,322.2 437.3,322.7 431.7,320.1 429.9,317.2 430.7,315.8 429.4,313.7 431.1,311.7 431.4,310.4 432.9,310.3 432.1,307.3 427.9,305.4 427.6,303.1 426.4,302.6 425.6,301.1 427.8,299.9 429.5,300.5 431.3,298.8 432.9,298.7 433.7,297.7 433.5,296.3 434.6,294.4 431.7,292.2 431.4,289.3 428.7,287.6 428.8,285.2 431.2,284.5 432.4,283.1 430.6,280.3 429.9,278.9 428.3,278.1 429.2,275.5 428,273.8 428.6,272.3 425.8,271.4 423.7,271.5 420.3,273.2 419.4,274.5 420.5,276.1 418.2,278.1 415.3,278.5 415.3,277 417.5,275.8 418.2,273.3 416.9,272.2 417,271 418.3,269.3 422.9,264.7 423.1,260.6 426.6,258.9 427,257.7 431.3,254 432.6,252.1 429.9,251.6 431.9,249.5 434.9,248.7 435.8,250.2 438.1,249.9 438.6,248.6 439.7,248.6 439.7,247.5 441.4,246.5 440.2,243.8 440.9,240 441.9,238 441.2,236.2 441.4,234.5 444,229.9 443.8,228.4 445,226 445,223.9 447.5,220.7 449.4,219.6 451.2,216.3 446.9,214.6 442.2,214.6 438.6,211.7 436.4,213.1 433.3,212.3 432.1,211.4 430.6,210.8 429.3,210.8 429.2,212.1 427.4,211.9 427.2,210.7 424.9,208.2 424.2,206.1 422.4,205.2 421.2,205.3 419.1,204.4 415.4,205.7 414.8,204.8 411.9,203.3 407.3,204.4 406.4,202.2 404.8,201.9 404.8,200.8 402.7,200.3 399.5,197.9 397.6,197.9 397.8,195.3 396.5,194.3 398,190.3 394.9,191.6 394.3,193.8 391,194.9 386.1,194 386.2,192.9 387.4,192.1 386.9,190.6 387.2,187.7 386,187.7 384,185.8 380.1,185.8 379.2,186.8 378.3,183.6 376,182.7 373.8,182.6 372.3,181.8 371.7,178.1 370.1,176.3 367.5,176.7 366.2,178.1 364.6,177.5 363.1,175.6 361.4,174.8 361.2,173.3 361.7,172.3 360.4,169.5ZM457.5,365.7 459.2,367 459.9,368.1 458.6,369.1 457.4,370.1 457.8,371.6 460.2,370.9 460.7,372.5 459.3,373.7 458.5,374.9 462.8,376.1 460.8,377.3 460.7,379.1 463,380.6 464.6,381.2 465.9,381.8 467.6,383.2 468,382 468.2,379.7 469.6,378.6 468.5,378.2 469.6,377.8 470.4,375.9 470.4,370.4 473,366.2 472.4,357 471.8,355.9 472.2,357 471.1,355.3 471.7,351.8 471.4,347.6 469.6,347.3 469.8,349 468.9,350.9 469.5,352.9 468.7,354.6 467.8,353.5 465.9,353.3 464.8,354.8 460.9,356.1 459.3,356.7 459.5,357.7 458.6,359.9 456.8,361.1 457.8,361.7 459,363.4 456.8,364.1ZM300,281.4 297.5,280.2 298,281.9 300.7,285.5 301.2,283.6 300.5,282.6ZM299.9,277.8 299.1,276.8 297.2,276.5 296.1,276.5 295.1,275.9 295.9,276.8 299.5,278ZM284.8,258.9 283.3,258.7 284,260.2 285.7,261.4 285.7,260.3 284.8,259.7ZM267.8,251 268.4,252.5 270.9,252.8ZM539.6,218.3 538.2,217.8 537.7,216.6 536.3,216.1 535.3,216.6 532.8,213.3 530.9,212.8 528,208.9 526.2,207.9 524.4,208.1 522.3,206 522,204.2 520,201.8 519.9,200.7 518.1,199.1 519.2,198.2 520.4,195.5 519.4,194.9 519.2,193.8 516,192.4 514.9,190.8 514.8,189.4 513.3,188.1 513.2,186.5 514.4,186.5 514.8,187.5 515.8,187.7 516.8,189.9 517.4,187.7 520.2,184.8 523.1,184.7 525.1,183.7 527.2,184.5 528.2,182.6 530.6,182.5 531.7,180.6 532.9,180.7 533.9,179.6 535.2,180.3 536.9,177.8 541.4,177.5 543.4,175.8 544.6,175.7 547.7,174.1 549.6,174 550.1,173.1 547.8,171.8 548.6,170.6 550.4,171.1 551.7,170.6 553.2,172 552.8,173.3 554.1,173.1 553.8,174.8 556.1,175.6 559.3,170 560.4,166.2 559.4,164 559.3,161.8 555.4,159.7 555.9,158 555.7,156.9 553.4,153.7 555,151.3 555.2,149.6 556.2,147.7 555,146.7 555.4,144.2 553.3,143 552.7,141 554.1,138.5 554.3,136.7 550.1,133.2 546,130.7 546.6,129.7 546.3,128.3 549.5,126.3 550.2,124.5 550.1,123.2 551.1,121.9 549.8,117.6 548.9,116.2 548.2,112 548.2,110.9 544.6,110.8 541.1,108.6 542.5,106.7 539.9,104.6 540.9,103.1 539.2,102 535.7,102.7 534.1,102 532.6,100.3 529.8,99.2 529.2,97.6 528.1,95.8 525.7,97.5 523.3,96.6 519.7,98.1 518.6,99.5 517.8,98.6 519,96.9 520.4,97.2 522,96.1 526.7,95.9 521.5,95.5 520.5,94.7 517.5,98.7 513.7,101.4 513.8,103.2 513.4,101.1 507,102 505.2,104.5 503.3,107.5 501.3,106.3 499.9,106.6 498.8,105 494.4,106.3 492.5,105.2 492,104.3 492.9,103.3 494.3,103.1 497.1,101.4 497.5,99.2 497.1,97.5 498.2,96.9 495,97 491.7,98.6 485.1,95.7 483.6,96.3 482.3,98.3 483.3,95.3 482.3,94.6 477.4,95 479.5,94.3 480.4,93.1 480.6,90.7 478.9,90.6 480.3,90 479.2,88.2 477.2,88.7 475.8,87.6 473.3,87.1 471.2,87.6 467.9,87.8 467.1,86.7 462.5,85.6 458.6,85.7 458.3,86.8 459,89.2 460.9,90.3 461.6,91.8 464.2,94.3 462.2,96.2 458.4,96.5 459.1,97.5 457.6,98 458,99 463.4,98.4 462.8,99.4 461.4,99.8 461,101.4 461.8,102.7 463.2,102.1 464.3,103.2 464,104.7 461.3,104.6 462.7,106.8 463.8,107.7 468.1,107.9 470.3,109.1 471,110.9 472.5,111.8 473.3,113.9 477.3,115.4 473.3,114.4 468.5,108.4 467.4,108.2 461.8,109.1 458.8,107.8 457.4,108.3 455.8,112 457.1,115.4 456,117 456.1,119.5 455.8,116.7 456.8,115.4 452.3,113.9 451.7,115.9 452.7,115.8 453,117 452.1,118.3 449.2,117.1 450.7,115.2 448.8,113.4 448.5,111.8 435.6,112.7 433.4,114.5 434.3,115.6 432.8,116.1 432.4,119.1 433.2,120 436.8,120.1 437.9,120.7 436.1,120.4 435.1,122 434.8,124.4 435.1,127.4 433,131.3 432.3,135.6 427.8,135.4 427.3,136.6 426.8,137.5 427.4,139.2 430.4,139.9 431.6,139.5 432.8,141.4 432.2,143.1 432.4,144.3 426.9,148.1 428.9,149.8 427.9,151.4 423.4,152.7 422,152.5 418,151.7 418.5,152.9 414.9,153.4 415.4,154.3 415,155.3 416.2,155.6 417.6,157.2 417.4,158.3 419.1,160.2 419.3,162.9 416.9,166.7 418.5,167.5 415,170.7 413.6,170.5 414,172.2 416.1,172 416,173 417,173.4 416.9,174.6 415.6,176.2 416.2,177.8 417.3,177.7 418.5,179.7 420,179.9 418.6,181.4 419.3,182.7 421.4,182.8 421.4,185.3 422,186.5 420.6,186.7 418.4,188.7 417.9,189.8 417.5,192.3 418.6,194.7 420.8,197 424,197.9 424,199.7 422.4,201 421.6,202.9 421.5,205.4 424.2,206.1 425.2,207.6 427.2,210.7 427.6,212 429.2,212.1 429.3,210.8 430.6,210.8 432.1,211.4 432.7,213 436.4,213.1 438.6,211.7 442.2,214.6 446.9,214.6 451.2,216.3 449.4,219.6 447.5,220.7 445,223.9 445,226 443.8,228.4 444,229.9 443.2,230.6 441.3,234.9 441.2,236.2 441.9,238 440.9,240 440.2,243.8 441.4,246.5 442.6,246.3 441.8,247 444.3,247.2 445.1,246.3 446.4,246.5 448.7,247.1 451.7,245.7 453.7,246.6 456.4,245.7 457.2,246.4 457.7,245 455.3,245.3 454.3,244.8 455.4,242.6 456.9,241.8 457.9,242.7 459.4,242.7 459.5,244.1 460.8,243.6 462.1,245 466.9,244.7 473.8,247.9 475.3,247.7 476.5,246.5 477.3,247.6 479.1,247.5 479.7,248.8 481.2,249.7 481.3,251.5 483.3,251.2 482.6,253.4 484.9,252.8 486.8,250.7 487.2,249.7 486.7,248.6 486.9,246.7 487.7,247.7 489.3,247 492.2,248.1 493.7,247.7 495.4,249.9 499.1,250 502.1,249.6 502.6,248.3 504.8,248.1 505.9,246.4 514.8,246.1 515.3,245.2 514.8,243.9 515.9,243.3 515.8,244.5 518.8,244.2 520,245.6 522.4,244.6 524.2,244.7 525,245.9 524.5,247.2 528,249.1 529.2,244.9 528.3,243.7 526.3,243.5 527.9,240.8 523.8,234.9 525.8,233.1 528.5,231.6 532.4,230.6 534.5,229.1 535.3,224.8 538,225 539.5,225.9 540.8,223.9 541.1,222.1 541.1,220.5ZM537.8,96.3 537.2,95 538.8,93.5 534.8,92.5 534.1,91.4 535.1,90.4 531.7,91 532.7,91.3 532,93 533.9,91.9 535.1,93.1 536.3,92.8 536.1,94.7 534.9,94.6 534,93 532.8,93.3 530.3,93.5 532.4,94.8 530.5,96 532.3,96.9 530.4,97.1 529.8,98 530.8,98.6 532.3,99.8 533.4,99.2 534.5,100.4 533.8,99.4 536,97.8 539.1,97.7 537.9,98.4 539.4,98.1 538.4,98.9 539.4,98.7 540.3,97.8 539.2,96.8ZM544.3,104.1 542.1,103.2 541,101.6 540,102 541,103.2 540.4,104.9 541.8,104.3 541.7,105.4 543.1,103.9 544.8,105.3 544.8,106.7 543.8,106.3 542.5,105.5 542.9,107.6 541.2,108.4 547.2,108.1 547.4,106.8ZM497.9,93.6 496.5,94.2 497.6,95.5 501,96.3 500.1,94.9ZM453.8,83.7 454.9,82.7 452.8,85.3 452.5,89.1 452.9,86.4 458.5,85.7 454.2,85.7 453.8,84.5ZM454.3,89.7 456.8,90.3 457.5,89.5 456,88.8ZM461.5,94 462.2,95.1 463.4,93.9ZM502.8,106.1 504,104.9 502.8,104.9 502,105.8ZM453.8,89.7 452.7,90.7 453.7,91.8 453.3,90.1ZM457.5,94.1 458.7,94.4 459.2,93.3 458.2,93.5ZM530.4,92.7 529,95.1 530.3,92.2ZM655.5,395.8 656.6,398.9 656.3,401.1 655.3,402.1 653.4,403 652.3,404.1 652.3,405.4 651.2,407.3 651.1,408.7 650.7,410.4 649.2,411.9 646.9,412 646,413.5 644.8,413.7 645.1,415.2 646.4,417.4 644.5,417.7 644.4,418.7 643.9,420.8 642.9,421.4 641.4,420.4 640,420.1 642.9,421.7 642.8,422.7 642.1,423.7 644.2,424.2 644.3,425.6 643.8,426.6 645.2,428.7 647.7,429.2 647.7,430.5 651,433.8 651.8,436.5 653.3,436.2 651.9,434.8 652.4,433.4 653.5,433.7 654.2,434.6 655.2,433.9 656.9,435.2 657.4,434 658.6,435.4 658.2,436.7 658.8,438.1 657.6,437.4 657.4,438.4 656.4,437.6 654.7,436.4 653.9,437 652.3,436.3 652.1,437.4 652.9,438.3 651.7,439.6 652.4,440.7 653.8,439.7 654.6,442.3 655.8,442.8 656.4,444 656.5,446.2 657.5,445.7 657.3,446.7 657.7,447.9 657.8,449.2 658.5,450.7 659.8,450.1 661.4,448.7 660.9,446.5 661.8,447.1 662,448.6 662.8,449.4 663.8,449.5 663.8,450.6 662.8,450.1 664.3,450.9 665.6,449.7 667.5,449.5 669.3,448.7 671.3,448.3 674.1,449.2 675,450.3 675.6,449.5 678.1,449.9 678,448.8 678.4,447.4 679.5,448.1 681,450.9 681.8,449.4 682.9,449.5 684.8,451.2 684.9,452.4 686.3,452.1 686.5,453.2 688.4,452.6 689.1,453.4 690,452.8 691.6,453.9 691.5,455.1 689.1,456.1 687.1,455.6 686,456.3 687.6,457.9 685.9,458.7 682.9,455.9 680.2,454.6 678.6,454.4 677.3,453.5 675.5,453.3 674.6,452.7 673.8,451.5 672.8,451.4 672.3,450.5 669.6,449.9 668.2,450.9 667.2,452.9 666,454 664.4,453.7 662.4,452.7 661.9,454.7 660.5,457.1 659.3,458.6 658.1,458.6 657.7,460.1 660.6,462.1 661,463.4 660.8,464.6 662.4,465 664.8,467.1 666.8,470.7 667.1,472.4 665.2,475.2 665.1,476.8 666.6,480.3 667,481.8 667.3,483.4 668.2,483.9 669.2,483.6 670.1,485.4 671.5,483.9 670.8,482.4 671.1,479.6 672.8,478.6 674.4,478.9 674.2,481.2 675.6,481.6 677.7,486 677.9,488.1 678.2,489.2 677.7,490.1 679.5,491.5 679.9,492.8 680.2,491.1 679.8,489.9 679.7,488 680.3,486.7 681.3,485.1 683,483.6 684.6,484 685,486.6 686.1,487 686.9,488.3 687.6,490 688.8,489.9 689.5,491.7 691.1,491.9 690.2,490.2 689.3,488.7 688.6,487.1 688.5,485.4 689.8,484.2 688.2,480.7 687.9,479.7 688,478.7 687.4,477.6 686.4,476.7 686.5,475.1 685.1,472.4 684.1,470.6 683.6,466.9 685.7,468.1 686.8,467.5 687.7,468.2 688.1,469.3 690.1,469.5 689.5,470.8 690.6,472.3 692.4,471.7 692.2,470.6 696.4,469.7 695.7,468.6 694.3,468.1 694.5,466.2 693,465.8 693.7,466.8 690.7,465.9 690.8,463.6 689.9,463.1 690.9,462.4 689.8,460.7 688.2,460.7 688.2,459.1 689.5,459.4 691.6,458 694.5,458 695.2,456.9 697.2,456.4 697,458 698.3,458.4 700.5,461.8 701.9,461.6 702.8,463.5 703.2,464.5 704.5,465.1 705.2,464.2 705.4,462.1 704.8,461.3 704.2,459.8 704.5,457.2 703.8,454.7 704.9,454.5 705.1,452.9 703.2,451 698.8,449.6 697.2,447.4 697.1,446.4 693.4,446.3 692.9,444.9 692.9,443 691,442.3 689.7,443.4 688.7,441 686.6,440.3 685.3,440.1 683.2,438.7 681.5,439.1 680.4,438.5 682,437.3 683,438.1 684.7,438.1 685.6,437 687.8,436.4 688.4,435.2 689.2,434.6 687.4,435.2 688,433.9 687.4,432.8 686.4,431.4 685.2,430.5 685.5,429.1 687.1,428.7 687,427.5 688.3,428.4 690.2,428.9 691.5,431.4 690.8,432.4 689.6,433.1 689.8,431.9 688.8,433.2 691.3,433.1 693.5,431.4 692.3,428.3 689.6,424.4 687,422.6 685.6,418 683.7,415.9 683.3,414.3 681.6,413 680.8,409.7 682.6,405.3 681.7,404.3 681.3,403.1 682.4,403 682.8,401.8 683.8,402.1 684.1,400.9 685.6,400.4 685.7,399.3 687.7,401.2 687.1,402 685.2,402.4 686.2,404.2 687.4,405.1 688.5,406.2 692.8,408.2 693.2,409.6 692.9,411.1 694.1,413.3 693.8,414.3 695.5,414 699.2,415.3 698.7,413.7 696,412.5 694.4,410.2 693.4,408.4 695,407.3 698.8,408.6 700.7,411.3 701.2,413.2 702.4,413.7 703.9,414.4 704.3,413 704.1,411.9 703.9,410.8 702.4,409.6 700.5,408.9 699.5,407.8 699.1,406.6 699.7,405.5 703,405.4 704.3,406.6 706.7,407.4 708.8,410.6 710.3,410.1 707.7,406.4 706.9,405.7 705.4,405.3 704.2,403.5 704,404.9 701.9,404.3 701.2,403.3 701.2,402.2 702.6,401.5 701.6,401.1 700.7,400.5 700.1,399.2 699.2,398.6 699.2,397.5 701.5,396.2 703.8,397.3 705.8,397.4 709.5,395.1 709,394 710.3,392.8 712.1,392.2 713.1,392.5 714.1,394.5 715.3,394.7 716.8,394.6 718.3,393.1 719.8,392.7 720.6,391.6 722.2,391.2 722.1,392.2 724.3,393 728.6,394.3 734.7,394.6 736,395.4 736.7,397.2 739.4,394.8 739.6,393.6 740.9,393.4 741.7,392.2 742,390.7 741.2,389.8 741.1,388.7 741.1,386 742.6,385.5 744.6,383.7 745.8,384.1 746.2,382.6 745.5,379.6 745.5,377.9 743.4,377.1 741.8,375.7 740.4,375.7 739.6,374.9 737.7,375.4 736.8,376.2 737.8,377.8 738.1,379.2 738.3,380.9 738.8,381.9 737.9,383.5 734.1,384.7 733,383.9 730.9,384.9 728.8,384.4 728.1,385.2 724.6,386.1 723.5,385.9 721.6,384 718.2,382.6 716.8,382.8 716.7,383.8 715.2,382.4 713.3,381.7 712.2,379 711,379.8 708.7,380.1 707.7,379 706.9,379.6 705.9,379.7 704.8,379.8 704.8,381.2 703.2,381.8 702.3,381.2 700.4,382 698.8,382.5 697.8,383.2 694.6,382.6 693.2,383.3 691.6,383.1 691.2,384.1 684.5,384 683.6,387.7 682.3,387.4 681.4,388.7 679.2,388.9 676.9,388.7 675.3,387.9 673.6,388.7 672.8,388.1 670.5,389.3 668.5,392.2 667,393 665.3,394.3 664.2,393.6 662.5,393.4 660.7,394.5 658.9,394.3 655.4,394.7ZM721,515 720.8,514.5 719.5,514.1 718.3,514.1 715.5,514 711.9,515 708.2,515 708,512.9 707,513.5 705.2,512.4 706.9,512.1 706.9,510.5 705.3,510.4 704.4,511.9 701.1,511.6 700.5,510.7 700.5,508.6 699.4,509.1 699.7,511.2 698.5,512.4 697.7,509.9 697,513.5 696.6,515ZM711.6,454.3 709.5,453.9 708,452.4 708,451 707,448.4 707,447 707.7,445.9 706,444.2 706.5,443 705.2,442.5 701.7,442.4 700.1,441.6 699.6,440.6 697.5,440.5 695.7,439 694.8,436.4 694,435.2 692.8,434.5 690,435.3 688.6,437 685.3,438.8 687.7,438.8 687.5,437.8 689.1,438.8 690.3,438.7 695.1,442.5 696,443.5 697.8,445.1 698.2,446.4 697.5,447.4 698.4,448.5 704.7,448.6 705.1,449.7 706,450.6 705.7,451.8 707,452.6 707.4,453.7 707.3,455.4 708.6,455.5 710,458 710.9,456.9 711.6,458.2 713.1,457.7 713.5,456 713.4,453.9ZM744.5,432.1 742.1,429.3 742.7,428.1 741.7,427.5 738.6,427.1 738.6,428.3 737,429 735,429.3 733.5,430.4 733.4,431.4 734.2,432.2 737,433.4 739,431 740.5,431.1 739.6,432.5 737.4,433.6 738.7,434.9 742.8,436.1 744.8,435.7 743,433.1 744.4,433.6 744.3,434.6 745.6,435.1ZM771.4,491.4 769.9,492 766.4,493.9 764.8,495.5 764.4,497 762.9,497.9 764.1,499.6 763.4,502.4 764.5,503.8 766.9,500.9 767.9,500 769.4,500.2 769.5,499.1 770.6,496.2 771.4,493.5 771.6,492.2ZM738.1,444.9 737,444.4 733.6,444.6 733.5,446.1 735.1,447.4 735.2,448.5 735.9,449.8 735.4,450.7 734,451.4 734.2,452.5 735.4,453.6 736.6,453 737.8,452.5 737.8,451.2 738.2,448.2 738.5,447.1 738.6,445.5ZM652.7,455.9 652.8,454.5 650.8,451.5 649.6,450.7 650,449.7 649.2,447 648.8,448.9 648.5,450 646.8,449.4 645.5,453.4 646.8,453.6 646.8,451.6 648.2,453.4 648.2,455 649.3,454.9 651.7,456ZM639,425 638.4,422.1 637.5,421 637.5,419.9 638.9,419.1 639.2,418 637.6,417.2 634.7,417.9 634,418.9 634.9,420.4 636,421.8 637.3,422.8 637.9,425.1 638.8,425.6 641.7,427.4 641.5,425.9ZM726.1,412.9 725.6,413.8 724.6,414.4 723.6,413.2 720.5,413.5 721.1,415.1 720.8,416.1 722,416.5 723.4,417.7 722.8,416.8 723.6,415.9 725.6,418.1 725.4,416.2 726.2,415.2 726.4,414.2 727,412.9ZM752.5,462.7 751.1,462 748.9,461.5 746.5,462 745.3,463.1 745.6,464.5 747.3,463.7 748.2,464.2 748.8,465.2 749.9,465.2 753,463.8ZM653.6,461 652,460.6 651.3,459.1 649.9,460.4 653,465.1 653.5,464 654.3,463.3 655.9,464 654.4,462ZM725.5,477.6 726.1,478.6 726.2,479.7 727.2,481.2 728.8,480.1 729.3,479 729.5,476.3 728.4,475.1ZM715.7,396.2 714.3,395.7 712.5,397.6 712.3,399.3 713.4,399.7 714.3,400.8 716.1,399.8 716.3,398.7 716.1,397.5ZM719.3,462.4 719.8,461.4 719.3,459.5 717.6,459.3 717.3,458.2 716.5,457.4 715.1,458.1 715.5,460.1 716.8,461.4 718.3,462.5 719.3,464.3 719.9,462.5ZM755.5,511.3 754.5,509.5 755.5,507.4 755.5,505.2 754.5,505.8 754.5,507.6 753.1,510.4 753.8,511.3 753.9,512.8 754.3,514.2 754.9,513.1 755.7,512.3ZM649.6,443.6 650.4,444.6 651.2,443.8 651.6,441.8 651.7,440.2 651,438.7 649.6,440.2 649,442.2 648.7,444.9 649.4,443.8ZM754.6,481.8 753,482.9 751.8,484.5 750.7,485.6 751.6,486.5 751.9,484.8 754.1,484.7 755.4,483.3 757.7,482.4 756.5,481.4ZM687.1,492.8 686.4,494 686.5,496.9 687.9,498.4 688.9,496.6 688.2,494.6ZM740.5,464.6 739.2,465.5 737.2,465.4 735.7,467.3 736.9,468 738,467.2 739.7,466.8 741.8,464.3ZM713.3,438.1 713,436.6 711.9,435.8 711.4,437.4 712.1,438.8 713.2,439.6 713.1,440.6 714.5,440.5ZM724.2,477.4 724.7,476.1 723.6,476.5 722.4,477 721.8,478 721.6,479.1 723,479.7 724.5,478.3ZM723.5,467.7 724.1,466.4 721.4,465.2 719.8,464.5 721.5,466.6ZM730.8,402.7 729.2,402.1 727.1,402.8 729.1,404.6 730.9,404.1ZM710.5,484.7 711.5,485.9 709.7,484.8 709.2,487.1 712.7,486.2 712.5,484.5 711.6,485ZM735.2,481.2 733.5,482.7 731.8,483.9 734.1,483.9 736.1,481.8 737.2,481.8 736.1,480.7ZM709.3,464.4 708.6,465.2 708.4,467.7 710.3,465.7 710,464.3ZM751.1,481 752.6,480.6 752.7,479.5 751.6,478.5 750.2,477.4 750.7,478.5 750.6,480.6ZM726,487 726.5,485.7 724.9,483.9 724,485.4ZM742.5,488.4 741.5,488.9 740.2,488.5 740.8,490.1 742,488.8 743.5,488.6 742.9,487.8 741.8,487.4ZM695.5,460 696.6,458.7 696.3,457.4 694.9,457.7 696,458.1 694.8,458.9ZM727.3,469.6 726.3,468.5 725,468.7 724.9,470.3 726.3,470.2ZM651.2,448.9 651.3,447.6 650.8,446.4 651,450 652.2,450.3 651.8,449.2ZM710.3,470.3 709.9,472.6 711.1,471.7 711.7,470.3 710.9,469.6 709.9,470.3ZM698.5,433.2 699.5,433.7 700.7,432.7 699.6,432.5 697.4,430.8 698.7,432.8ZM714.3,478.3 715.4,481.5 716.3,480.5 715.3,478.6ZM694.8,462.6 695.5,463.7 696.4,464.2 697,462.5ZM719.2,468.7 718.3,468.2 718.4,469.5 717.8,470.6 719.4,470.6ZM765.9,487.7 764.6,487.8 764.7,488.9 765.5,489.8 765.9,488.4ZM757.7,490.8 757,492.4 758,493 759.1,492.3ZM710.8,476.7 712,477 712.3,474.9 711.1,475.5ZM725.9,491.1 727,492.8 725.8,493.5 727.4,493.9 727.7,492.1 726.1,490.8ZM703.5,429.9 701.3,432.2 702.3,431.8 703,430.5ZM749.5,475.8 748.9,475 749.1,476.2 749.6,477.2ZM695.4,432.5 696.2,431.5 695.5,430.7 694.4,431.8ZM728.4,444.3 729,445.6 730,444.7 729.4,443.9ZM695.4,471.5 694,472.7 696,472.4 697.4,471.2ZM721.7,486 721.1,487.4 722.9,485.9ZM713,482.8 712.6,484.2 713.7,483ZM719.6,423.6 719.8,425.1 720.8,423.4ZM744.6,471.2 744.5,472.8 745.2,471.8ZM731.9,493.5 733.7,493.4 732.3,492.6ZM717.5,486.8 718.8,488.2 717.9,486.8ZM754.2,488.2 755.2,488.9 755,487.8ZM278,205.1 277.2,205.9 279.3,205.9 279.6,204.8ZM685.3,237.9 685.8,236.8 684.8,235.4 683.9,234.8 681.7,235.3 680.9,233.5 679.7,232.1 677.7,232.1 676.9,230.9 676.8,229.7 676.4,228.5 675.2,228.2 673.2,229.1 670.9,229.2 668.1,230.1 666.8,229.2 665.8,227.7 665.5,226.6 664.4,226.4 662.8,225.1 661.2,225.3 660.2,226.3 657.7,226.6 656.6,226.1 655.1,226 652.8,224.9 647.7,225.8 647.7,226.9 646.7,228 645.2,231.2 644.4,231.9 642.7,232 641.7,232.9 638.9,234.5 637.2,233.9 636.4,233.3 635,233.1 634,232.4 632.2,232.9 631.7,235 630.8,235.5 628.7,235.5 627.6,236.1 623.9,235.9 621.4,236.5 620.7,237.6 620,240.2 621.1,241.1 619.1,242.3 616.8,242 611.8,242.8 605.2,242.9 602.8,242 601.7,241.1 597.4,237.4 595,237 593.4,238.1 593.1,240 592.1,240.4 592.9,241.5 592.8,243.3 590.4,244.4 589.6,243.7 588.8,244.6 587.7,244.3 587,243.3 585.1,242.8 584.2,243.9 583.3,244.4 586.1,245.7 586.4,246.9 586.8,248.2 586.3,249.4 583.7,250.8 582.8,251.8 583.6,253.3 582.7,254.1 582.6,255.3 584.2,256.4 583.3,257.6 582.8,258.9 583.8,259.4 582.7,259.6 580.4,259.3 579.6,260.7 577.5,262.4 580.4,262.4 580.8,264.3 581.7,265.6 582.5,266.3 581.9,267.3 584,269.4 584.2,270.4 585.2,271 586.5,271.2 588.1,273 589.4,273 590,273.9 590.2,275 591.6,276.8 593.6,278.6 595.3,278.8 596,279.6 596.4,281.1 597.2,282 598.2,282.2 600.2,282.4 601.5,282.8 602.3,283.8 602.5,284.8 604.9,285.5 605.7,286.4 609.3,286.4 611.4,286.1 613.1,287 614.5,287.1 615.7,286 617.2,285.4 618.5,283.4 620.4,284 622.2,282.9 623.7,283.1 624.8,282.2 625.4,281 626.4,281.8 628.2,281.8 628.9,280.8 630.1,280.7 631.3,279.7 631.8,278.5 632.8,277.8 634.7,277.6 636.6,278.6 638.9,277.8 640.6,278.3 641.6,278 643,278.3 643.9,279 644.5,278.2 647.1,278.2 649.6,278.5 650.6,278.4 651.4,277.3 651.8,276.2 653.1,275.4 656.8,276.2 657.6,275.3 659.1,272.6 660.5,272.2 659.9,270.9 660.7,269.4 660.8,268.1 662.3,267.6 663,266.6 664,265.9 664,263.7 665.3,262.7 665.4,261.4 666.4,260.7 666.7,259.6 668.2,257.1 669.1,255.6 669.8,252.9 670.7,251.7 671.7,251.3 671.8,248.6 673.6,246.8 674.6,246.5 675.3,244.6 676.4,243.5 678.3,243.2 678.8,242.2 681,242.7 682.2,242.4 683.3,241.4 684.2,240.2 685.4,239.6 686,238.6ZM205.2,80.2 208.9,78.6 205.9,77.1 204.7,75.8 201.9,74.9 202.4,76 203.9,77.2 202.6,77 201.5,77.1 200.5,76.7 199.7,77.8 199.2,78.7 200.6,80.3 200.4,81.3 197.1,84.4 198.8,82.9 197.7,82.3 199.3,81.4 198.8,79.4 198.2,78.1 195.8,77.8 195.3,78.9 196.4,79.5 197.3,80.2 196.8,81.2 196.5,79.7 194.9,79.1 195.2,77.8 194.1,78.7 194.6,79.8 193.7,80.3 193.5,79.3 191.9,79.6 192.8,78.8 189.5,80.7 187.6,79.9 186.9,81.1 187.1,82.1 186,82.6 184.7,83.3 185.3,84.1 184.8,85.1 185.5,85.9 186.6,85.5 185.9,86.6 186.8,87.1 184.1,86.7 183.1,87.4 184.6,87.9 185.5,88.6 184.2,88 181.8,88.5 179.2,90.2 180.9,91.3 183,92 184.1,91.5 185.1,91.3 185.8,92.1 184.7,93 187.2,91.3 188.2,91.6 190.1,91.2 189.2,91.8 188.5,92.9 187.7,93.9 188.6,94.4 184.9,95.6 181.4,97.5 183.7,98.2 184.5,99.3 182.5,99.2 183.8,100.8 182.8,101 181.2,99.4 178.3,99.6 177,99 175.2,99 174.6,100.4 173.7,102.2 172.6,100.6 172.6,99.3 171.7,98.7 170.7,98.4 169.8,98.9 168.1,98.4 164.7,98.4 163.4,98 162.7,98.9 163.9,99.2 162.5,99.3 162.1,100.4 160.3,100.5 161.9,99.6 160.4,99.3 158.8,99.5 159,100.5 158,102.7 158.9,103.3 158.6,101.9 159.7,101.2 161,101.3 160.8,102.3 160.1,103.1 161.3,103.9 161.9,102.9 161.6,104.2 162,105.4 162.7,106.4 163.4,107.2 162.1,106.3 161.5,107.2 160.9,108.1 163.9,107.6 166.9,107.6 166,109.4 166.9,109.9 164,110.3 161.5,110.6 161.2,112.2 161.5,113.2 163.5,114.1 164.6,114 162.1,113.8 161.1,114.2 159.2,114.2 160.5,115 158.9,114.9 157.1,115.2 158.3,116.5 159.8,116.8 158.6,116.8 157.7,117.6 159,118.3 159.8,119 161.2,118.8 162.4,117.9 163.4,118.8 161.8,119.5 162.5,120.3 164.1,120.5 165.6,118.8 165.6,119.9 167.2,118.9 167,119.9 166.3,121.3 167.8,122.4 175.6,121.4 176.9,121.6 175.3,122.5 177.7,122.5 176.7,123.4 175.3,123.6 174,123.9 174.9,124.5 173.5,125 172,124.1 169.7,127.1 168.4,128.7 170.3,128.9 169.2,130.1 168.8,131.1 168.3,132.2 166,133.4 162.8,136.3 161,137.1 164.7,136.6 167.2,135.3 169.1,135.9 171.5,135.3 170.7,136.2 171.9,136 173.6,135.7 175.1,134.1 175.6,133 176.9,132.4 176.6,134.1 180,134.6 176.6,135.1 175.2,135.5 171.6,136.7 169,136.7 165.6,136.9 165.1,138.5 164,139.3 160.8,140.3 162.7,141.2 162.8,142.6 162.1,143.4 164.2,143.9 163,144.1 162,144.3 160.8,144.2 159.8,142.7 158.4,144.1 157.3,144.2 157.2,143.1 155.6,143.5 154.1,144.4 154,145.5 152.6,145.4 152.5,146.9 154.3,146.9 155.6,146.9 157,147 160,146.4 163.9,146.1 162,146.8 161.2,148 160.1,148.2 155.7,149.7 155.9,151.1 153.7,151.9 154.5,152.8 154.5,154.1 156.2,152.7 157.2,153.5 156.4,154.2 157.9,154.8 161.9,153.3 163.9,152.8 166.7,152.1 165.3,152.9 164.2,153 163,154.1 162.1,154.9 160.3,155.3 159.9,156.5 158.6,156.6 157.6,158 159.5,158.3 162,157 166,156.3 167.3,155.6 167,154.6 167.6,155.4 168.9,155.6 166.5,157 163.7,158.4 162.4,159.3 166.5,157.9 162.7,160.7 164.7,161 165.5,160 167.1,160.2 168.8,159.4 169.6,160.4 170.8,159.5 170,160.6 171.6,160.2 173,160.2 174.1,159.6 176.1,159 177.1,159.6 178.3,158.3 180.9,158.7 181,157.5 179.9,157.2 182.8,157.2 183.5,158 184,156.2 186.5,155.5 187.2,154.5 187.1,153.4 185.1,151.9 187.3,151.5 188.6,151.9 188.3,153 191.7,153.3 193.7,152 194.1,150.9 194.4,149.8 196.4,150.6 198.6,149.6 199.3,148.2 198,148 198.7,147.1 201,146.6 205,146.5 206.3,146.1 207.7,146.4 208.7,145.5 208,143 208.5,144 209.3,144.7 208.8,146.5 210.9,145.3 210.7,144.1 211.8,143.7 211.1,144.7 212.5,144.6 214.7,145.5 216.4,144.8 217.9,144.7 218.9,144.1 217.8,142.9 216.7,142.5 216.1,141.4 217.8,141.5 218.3,140.4 220.7,137.4 220.6,134.7 221.6,133 221.9,131.4 223,130.4 223.4,129.2 224.1,128.3 223.2,127.2 223.5,125 222.8,123.7 222.3,122.4 222.4,121.1 220.5,119.8 221.9,118.8 223,119.3 222,118.6 220.9,117.3 222.7,115.8 222.5,114.7 221.3,114.1 220.3,112.9 220,110.8 219.9,109.3 218.4,108 218,106.8 218.4,105.3 221.4,106 222.3,105.1 219.4,103.1 218.3,103 218,104 216.3,103.9 213.9,104.5 213.5,103.4 213.8,102.1 212.9,101 211.4,100.9 210.6,99.7 209.9,97.9 207.7,96.3 206.7,96.7 206,97.7 204.9,98 204.7,99 205.7,99.9 204,101.1 203.8,102.3 202.8,102 201.7,102.7 200,102.7 198.3,102.3 196.7,101 194.3,100.8 193.9,99.1 192.8,98.8 192,97.5 189.2,95.2 190.8,94.7 192,93.5 193.8,93.7 196.7,92.1 195,91.3 193.5,90.9 194.5,89.3 195.7,89.9 197.6,89 199.3,89.1 199.3,88 200.7,86.4 200.9,84.9 201.5,83.3 202.3,82.5 203.3,82.4ZM160.7,105.6 159,104.9 157.9,105.4 156.5,105.7 157.4,106.3 158.9,106.1 159.1,107.3 160.7,108 161.2,106.4ZM165.2,125 163.6,124.2 165.4,125.4ZM164.6,121.4 164.9,122.4 165.8,121.9ZM246.5,103.4 247.5,102.8 248.4,102.3 249.7,101.1 250.4,99.7 250.8,98.6 250,97.7 250.4,96.3 248.9,96.5 247.5,97.3 246.4,99.3 245.4,100.3 244.2,102.7 243.7,103.7 244.7,103.5 246.1,103.9ZM431.2,284.5 428.8,285.2 428.5,286.3 429.1,288.1 431.4,289.3 431.7,292.2 434.6,294.4 433.5,296.3 433.7,297.7 432.9,298.7 431.3,298.8 429.5,300.5 427.8,299.9 425.6,301.1 426.4,302.6 427.6,303.1 427.9,305.4 432.1,307.2 432.9,310.3 431.4,310.4 431.1,311.7 429.4,313.7 430.7,315.8 429.9,317.4 431.6,319.9 437.5,322.7 442.5,321.5 443,323.9 439.6,328.3 440,330 443.8,329.8 449.1,327.7 450.7,326.4 452.1,322.6 454.5,321.1 455.5,318.7 460.2,315.9 465.6,317.2 467.4,318.7 467.7,317.6 477.3,324.5 477.1,323.4 479.4,324.4 481.5,324.9 482.9,326.4 484,328.8 485.1,336.6 487,338.8 488.4,342 488.8,344.2 488.3,346.9 488,348.7 490.1,348.3 492.2,349.2 492.2,351 495.1,353.1 498.1,357.1 499,358.8 497.6,359.7 497.7,360.8 498.9,361.3 499.4,360.2 502,360.4 506.5,363.3 509.2,368.7 510.7,368.6 512.3,369.6 514.7,372 515.8,375.2 519.2,377.5 522.2,381.6 526.3,382.6 528.7,386.4 532.6,384.9 536.7,386.8 537.5,385.8 539.6,385.9 541.6,388.2 542.7,390.9 544.3,393.1 544.8,396 545.3,395.1 547.2,395.8 548.7,394.9 551.6,397.3 549.4,399.7 549.5,400.8 551.8,399.5 556.5,398.7 558.2,400.8 560,404.6 558.9,406.1 558.6,408.1 560.8,409.7 562,409.7 564.2,411.8 566.6,413.5 568.6,411.7 570,411.7 572.4,415.8 572.9,420.1 574,423.3 575.9,425.7 577.3,433.8 578.5,436.4 579.4,437.2 579.6,438.5 579.2,440.3 578.4,441.3 576,441.5 573.4,443.1 574.7,446 573,450.8 570.1,452.6 570.4,454.3 570,455.4 570.5,456.5 570.9,458.4 572.2,459.1 577.2,458.7 578.7,454.3 580.9,451.3 585.1,447.9 585.2,445.8 584.6,442 585.4,439.8 589.4,437.2 591.3,436.7 593.7,437.6 594.8,436.3 595.3,434.8 594,433.4 594.3,430.8 593.8,429.5 594.5,426.5 589.5,423.2 588.5,421.9 584.7,420.9 583.8,418.4 584.7,415.9 586.1,414.1 585.7,411.6 591.6,402.6 592.8,402 594.5,402.1 597.2,402.4 595.6,403 595.2,404.2 600.2,406.7 605.8,407.1 606.6,407.8 606.8,409.5 608.2,411.3 607.5,412.1 607.9,413.5 609.2,415.3 613.4,417.8 614.6,413.9 616.3,410.3 615,407.5 611.8,403.3 608.6,401.1 608.1,399.1 599.6,395.1 596.4,391.8 592.9,389.6 585.5,386.8 575.4,381.3 574.3,379.6 574.4,377.9 578.9,374.2 578.9,371.8 576.4,370.6 567.1,371.4 562.6,371 555.9,367.5 555.3,365.6 553,364.4 545.2,356.2 543.1,351.8 541.4,344.6 537.9,335.1 536.3,333.5 532,331.9 526.9,327.2 523.1,325.6 517.9,319.9 516.5,314.7 516.6,312.1 516,309.7 516.3,307.2 518,308 518.5,305.8 519.1,307.3 520.5,304.1 517.9,301.9 517.9,303.2 517.5,301.6 516.9,300.6 516.9,298.3 515.7,298.9 515.5,296.9 514.9,297.7 514.5,296.5 515.5,296.4 516,293.8 517,292.6 518.8,292.4 520.1,290.8 521.3,291.2 520.2,292.6 518.9,292.8 518.8,293.8 527.1,289.6 529.4,289.3 530.4,287.9 529.2,288.1 530,287.2 533.9,287 534.9,287.8 534,288.4 536.9,287.2 537.2,286 539.6,287.9 539.8,289.1 540.9,289.9 539.4,290.4 541.6,290.5 542.3,289.5 540.5,287.1 537.1,285.1 538,282.1 536.1,282.1 535.4,281.3 536.1,279.9 537.9,278.7 538.2,277.4 535.5,276.5 533.8,275 537.6,271.7 538.8,271.5 539.2,270 535.6,269 531.7,269.3 518.5,266.2 517.5,264.6 516.3,264 516.3,262.3 514,261.4 513.8,259.6 515.3,258.2 507.8,260 503.6,259.2 502.6,260.1 498.8,260.2 497.5,261.3 496.8,263.5 496,264.5 491.6,264.1 491.8,263.1 490.4,262.4 488.4,262.9 487.3,262.4 486.7,263.8 486.9,264.8 485.9,266.6 487.3,267.7 487.1,269.6 484.7,269.3 483.1,267.6 481.4,268.1 480.5,269.7 480.4,271.6 482.3,272.5 481.5,274.2 482.5,275.6 481.2,276.6 479.4,273.6 475.5,273.7 474.8,275 472.6,274.8 471.1,273.2 471,270.4 470.2,271.1 468.5,270.5 467.8,271.8 468.4,274.1 467.6,276.3 465.5,278.4 464.9,280 464,280.5 464.3,281.6 465,283.6 464,285.3 462.4,285.2 462.6,284 461.9,282.6 460.3,281.8 461.3,279.9 457.6,278.7 455,276.2 455.1,272.3 454.4,271.5 453.1,271.9 452.5,273.3 449.4,275.4 450.1,277.1 449.8,278.6 448.4,279.4 448,281.2 446.1,282 445.5,283.2 443.3,283 440.7,281.8 438.3,283.2 434.5,284.1 432.4,283.1ZM564.7,452.8 563.8,451.6 562.8,454 561.4,454.6 558.5,453.3 555.7,453.9 554.2,455.6 552.2,456.4 548.4,457.1 544.3,456.3 540.7,458 538.4,457.4 536.8,456.2 536.2,455 534.3,455.1 534,453.6 533.1,452.5 531.3,453.5 529.6,453.2 528.9,454.3 529,455.6 526.4,456.8 525.1,455.7 523.7,453.2 523.3,455 521.7,456 519.9,456.9 519.4,461.3 520.1,464.7 521.2,465.1 522.5,467 527.1,466.9 528.4,468.6 530.8,468.7 532.4,470.7 535.2,472.8 537.1,473.4 539.5,475.6 542.3,477.2 546,476.9 548.5,478.4 550.3,480.6 551.8,484 556.5,486 558.1,485.3 560.1,485.9 561.5,487 561.5,483.8 562.5,481.1 565.3,479.1 564.5,478.3 564.8,477.2 564,475.9 562.9,474.8 564.2,474.3 561.7,472.1 561.5,468.9 562.6,466.9 563.5,463.8 563.4,462.7 568,455.5 569.1,452.4 570.4,451.4 568.5,450.7ZM475.3,396.7 474.5,395.8 475.6,394.8 473.8,393.8 472.1,393 473.1,392.8 473.4,391.5 474.6,391.3 472.8,391.2 473,388.6 471.5,388.2 471.1,389.4 470.8,387.4 469.4,386.7 468.4,387.1 467.7,385.6 466.7,386.1 466.3,388 464.1,388.7 461.2,392.6 458.3,393.7 456.3,395.2 453,394.7 451.7,393.4 451.7,392.2 450.9,393 451.4,394 450.1,397.4 451.2,398.2 450.3,399.7 450.6,401 451.1,399.8 451.5,400.8 452.7,400.3 454.1,403.1 454.2,405.7 455.6,407 455.4,409.8 455.8,411.1 454,412.7 454.3,415.3 455,416.5 455.4,415.3 456.4,415.6 456.9,416.6 456.1,419.5 457.1,420 455.1,418.7 455.4,422.7 454.2,425.1 454,427.1 454.9,428.8 454,430.5 455.7,433.6 457,434.1 457.3,436.3 457.6,437.6 458.3,438.4 459.5,436.9 461.6,438.1 464.4,435.5 464.7,434.3 464.3,432.2 465.3,430.5 464.2,429.6 466.7,431.3 467.5,430.4 468.7,430.5 472.3,433.1 473.1,432.1 473.1,430.2 474.2,428.9 473.6,427.6 474.3,424.8 474.9,415.7 475.5,414.9 475.7,411.6 474.5,410.2 474,407.6 476.8,403.4 477.2,401.7ZM486.6,350.2 485.6,351.7 482.1,351.5 481.7,352.7 483.7,353.2 485.4,352.6 486.7,353.8 486.2,352.6 487.1,350.8ZM455.1,433.1 453.5,433.2 454.6,436.2 455.7,433.9ZM511.1,482.9 512.5,485.1 512.8,484 512,483ZM453.5,389.8 453.2,388.6 451.4,391.5 452.4,390.1ZM451.7,431.6 452.1,433 452.9,431.2ZM543.5,397.2 541.8,396.6 541.6,397.7 543.1,398ZM559.5,447.4 558.8,445.9 558.5,447ZM286.2,209.8 284.9,209.8 284.4,210.9 285.3,211.5 286.4,211.4 287.6,211.6 287.6,210.5 286.7,209.7ZM642.4,358.5 642.9,359.7 643.1,360.7 643.5,361.9 645.3,362.4 647.3,363.9 648,364.8 648.8,366.7 648.8,367.8 649.6,370.3 649,371.6 649.6,372.7 650.9,372.8 652,371.4 651.9,370 652.2,368 656.1,366.3 657.6,365.1 658.6,365.7 659.8,367.3 660.8,367.4 660.7,366.1 661.9,364.5 662.9,364.6 663.7,363.9 665,364 664.2,362.4 665.6,361.2 665.9,359.5 666.7,358.6 667.5,357.3 667.7,356.2 668.4,355.1 667,354.3 665,353.6 662.5,353.2 662.5,351.7 662.4,350.6 660.9,350 659.7,349.4 659.6,348 658.6,347.7 658,346.1 656.1,345.2 653.4,343.7 653.6,342.6 652.7,341.6 650.7,342.8 649.7,343 649.9,344.5 650.6,345.5 649.5,347.2 648.5,348 647.3,348.5 647.8,349.6 647.6,350.6 643.6,351.6 643.3,352.6 641.2,352.4 640.4,353.5 641.7,355 641.2,356.1 641,357.4ZM757.1,28 753.4,27.3 751.7,26 750,25.6 748.7,26.8 746.7,27 745.7,27.5 744.7,27.8 742.9,27 740.8,26.2 738.7,23.9 736.4,22.4 736.2,20.9 732.7,20.6 731.7,19.1 729.6,19.3 728.7,18.2 727.3,17.8 726.4,16.9 725.2,16.6 724.5,15.8 724.5,17.2 723.5,17.7 722.7,16.1 721.5,15.9 719.2,17.3 718,17.4 717.1,17.9 715.7,17.6 715,18.5 712.5,18.6 711.1,19.4 710,20.5 708.9,20.3 708.8,23 709.7,24.3 710,25.9 709.7,27.3 710.5,31.8 710.4,33.7 707.4,36.7 704.6,37.9 703.2,39.1 699.1,40.1 697.4,39.9 696.1,38.7 693.4,38.1 692.2,37.2 691.6,34.8 690.1,31.2 688.5,30.7 682.5,26.5 681.5,25.2 681.5,23.9 681.8,22.8 679.7,23.1 672,26.2 667.7,26.8 664.3,30.9 663.7,32.1 662.9,32.7 662.6,35.3 662.6,37.8 662.1,39.2 659.6,41.4 657,42.8 657,44.4 656.9,46.2 655.9,49.3 656.9,50.3 657.3,52.5 656.5,51.5 656.4,50.2 656,51.8 655.5,52.8 655.7,54.8 655.6,56.3 656.5,58.2 656.8,59.8 659,59.6 659.7,57.8 661.2,56.5 662.7,56.2 665.5,54.6 666.9,54.6 673.5,52.2 675.4,52.8 680.2,52.7 681.7,53.1 682.7,53.7 686.8,52.3 688.3,54.3 689.8,54.6 690.8,53.5 692.6,53.2 695.7,54.1 697.8,53.6 699.3,53.6 701.7,54.1 703.7,54.5 706.2,55.7 709.1,54.8 710.6,55.5 711.7,55.5 714.9,53.1 716.9,52.4 717.9,51.7 719.6,54.8 720.4,55.7 721.2,57 730.6,58.3 731.2,59.5 738.9,64.7 740.5,67.1 743.7,68.5 745.5,68.7 747.9,68.4 749.2,67.9 750.4,66.3 751.7,65.2 754.4,65.1 756.2,66.1 757.6,65.1 759,65.8 761.5,65.9 761.9,64.1 762.3,63.1 763.9,62.3 764.5,61 766.1,60 766.8,59 769.8,57.9 771.5,55.4 770.7,53.3 770.6,51.8 769.5,50.4 770.1,49.6 768.2,48.5 767.7,46.3 765.8,45.1 766.7,43.7 765.3,42.4 762.6,42.9 763.4,40.3 764,38.5 762.9,37.1 765.2,35.9 765.5,34.8 765.4,33 762.3,30.8 760.2,29.9 760.4,27.8 757.6,27.8ZM471.8,254.8 472.2,256.6 471.6,257.8 473,258.3 473.9,257 473.3,256 473,255 472.3,253.6ZM743.7,68.5 740.5,67.1 738.9,64.7 731.2,59.5 730.6,58.3 721.7,57.4 720.4,55.7 719.6,54.8 718.6,52.1 717.5,52.5 714.9,53.1 712.6,55.1 710.6,55.5 709.1,54.8 706.2,55.7 703.7,54.5 701.7,54.1 699.6,54.2 697.8,53.6 695.7,54.1 692.6,53.2 690.8,53.5 689.8,54.6 688.3,54.3 687.3,52.6 682.7,53.7 681.7,53.1 680.2,52.7 675.4,52.8 673.5,52.2 666.9,54.6 665.5,54.6 662.7,56.2 661.2,56.5 659.7,57.8 659,59.6 656.8,59.8 656.9,62.5 656.7,64.2 657,66 657.2,67 658.4,68.5 659.1,70.5 659.2,71.6 660,74.2 658.9,75.8 660.1,75.3 660.7,76.9 660.3,77.9 662,77 664.1,79.1 665.7,79.2 668,80.6 671.1,81.7 672.4,82.4 674.3,82.2 676,81.8 679,82.1 680.7,81.7 682.1,84.3 683.5,84.5 684,85.4 685.1,85.9 685.6,87.5 683.6,89.5 683.3,91.4 682.9,92.9 682.8,94.6 683.3,96.2 684.3,97.6 685.4,96.6 687.4,97 688.7,97.9 688.8,98.9 689.9,98.7 693.7,100.6 695.2,102 695.9,104.9 695.3,105.8 695.8,106.7 698,107.6 700.6,107 702.7,106.5 704.7,106.9 706.7,106.3 707.7,106.9 710,107.9 712.5,106.3 714.7,105.5 716.6,106.1 717.1,105 716.5,103.4 717.2,102.4 718.4,102.1 721.2,102.5 722.5,101.5 723.3,99.7 725.9,99.9 727.3,98.8 728.9,100.3 727.8,101.6 730.5,102.6 732.2,102 732.4,100.6 731.8,99.2 731.1,98.3 729,98.7 728.5,97.8 729.8,96.1 730.1,94.2 731.8,92.9 731.3,90.8 731.6,89.6 731.5,88.5 732.4,87.7 732.5,86.3 733.6,85.5 738.2,84.1 739.6,82.2 739.7,80.9 742.9,80.6 745.6,80.7 746.5,78.7 748.3,78 748.3,76.8 745.6,76.4 744.4,76.6 743.2,76.2 744,74 744.5,72 745.7,70.4 745.5,68.7ZM655.8,77 656.6,76.2 657.7,74.1 657.9,72.6 658.1,69 657.9,68 657.6,70.2 657.3,72.4 656,75.5 654.8,77.2 655.8,77.4ZM417.6,190.7 416.6,190.1 415.4,189.7 414,191.3 413.4,192.4 412.8,193.4 412.2,194.6 411.5,195.8 411.6,196.8 411.8,198 412.8,199.1 413.6,199.7 413.5,200.7 413.3,202.6 412.7,203.6 413.4,204.4 414.8,204.8 415.4,205.7 417.2,205.5 418.3,204.7 420,204.6 421.5,205.4 421.6,202.9 422.7,201.3 423.9,200 423.9,198.9 424,197.9 422.4,197.6 421.3,196.9 419.6,195.9 418.8,194.4 417.9,193.3 417.5,192.3 417.9,190.8ZM552.2,503.6 551.1,502.3 549.6,502 549.5,504.1 550.8,505.3 552.4,505.8 553.1,504.8 552.8,503.8ZM546.9,500 547.5,501 549.3,500.7 548.1,499.7ZM747,231.4 748.2,231.8 750.4,232.8 751.4,233.6 752.7,234.6 752.7,235.7 753.7,236.7 754.3,237.7 754.8,238.8 755.4,239.8 756,241.2 756.6,242.9 756.9,244.7 758.4,246.4 759.1,247.6 759.6,248.6 761.2,249.3 761.3,250.5 761.6,251.5 762.2,252.6 763.7,253.3 764.6,254.9 764.7,256 765.6,256.6 767,258.1 768.1,258.8 769.3,260 769.6,261.5 770,263.1 770.8,264.7 771.7,266.8 771.6,268.9 771.5,270.3 771.9,272 771.3,273.5 771.1,274.6 770.2,275.5 770.3,277.4 769.4,279.8 769.3,281.1 770,283.2 770.1,284.2 769.8,285.2 770.5,286.6 770.7,289.5 769.7,289.7 770.3,291.1 770.7,292.5 772.3,291.9 774.7,292.3 776,292.2 776,291.1 776.2,289.4 776.2,288 777,287.1 778.7,286.3 779.8,285 779.6,283.1 783.3,281.4 783,279.4 784.2,277.4 782.9,275.7 783.1,274.3 782.7,272.5 783.1,271.4 784.3,270.6 786.9,269.6 787.3,272.5 787.2,273.5 788.1,272.7 788.6,271.5 789.8,272.2 790.7,271.2 791.8,270.9 791.7,272.1 792.7,272.3 793.3,273.3 794.3,273.1 794.5,272.1 795.4,271 796.8,272.6 796.9,273.6 798.7,273.2 801.3,273.2 802.1,272.1 800.2,271.2 799.4,270.3 798.4,269.7 799.2,268.7 799.2,265.1 798.8,263.6 797.5,262.6 796.1,262.5 795.1,261.5 794.1,261.3 793.1,260.8 793.2,259.1 793.6,258.1 792.8,257.4 791.6,256.9 792.7,256.4 792.7,254.3 793.3,253.2 792.3,251.9 791.3,253 789.9,252.6 789.7,251.6 788.8,251.1 787.7,249.6 786.5,249.5 785.9,247.7 786.9,245.9 787.2,243.6 787.6,242.4 787,241.4 787.7,240.5 786.8,239.8 786.4,238.4 785.5,237.8 784.3,238.9 783.2,238.8 782.1,237.9 781.3,236.9 780.8,234.9 778.7,234.6 777.2,234 775.8,236 774.7,234.7 774.6,233.6 773.6,234.5 773.8,233.2 773.7,232.1 772.7,232.2 771.5,232.8 770.9,231.7 769.5,232.2 769.6,231.2 766.8,229.9 765.8,228.6 764.6,227.7 762,227.5 760.1,227 758.4,228.4 757.5,227.8 755.9,229.2 752.6,228.6 751.1,229.7 750,229 748.6,229.1 748.6,230.2 747.8,231 746.9,230.1 746,231.2ZM438.5,330.6 437.9,331.5 439,331.1ZM616.5,360.6 616,359.5 617.7,359.6 619,358.8 619.3,360.1 617,359.7 617.1,360.8 618.4,361.3 619.4,361.9 620.5,363.4 621.7,363 622.6,364.5 623.5,365.2 624.2,366.3 625.3,367 626.2,368.5 626.3,369.6 626.7,370.8 629,371.7 629.8,372.7 629.5,371.4 629.5,370.2 629.7,369.2 630,367.1 628.5,365.8 628.9,364.7 630.4,362.2 630.7,361.2 631.7,359.9 632.8,358.2 633.7,356.5 634.8,355.2 635.9,356.2 635.7,357.2 636,358.6 637.4,359.1 638.5,358.3 639.7,358.2 640.6,357.1 641.2,356.1 641.7,355 640.6,353.8 641.2,352.4 642.9,353.1 643.3,352 644.2,351.4 645.5,351.2 645.7,349.8 643.6,348.3 641.9,347.9 640.3,346.4 639.4,345.7 638.5,344.9 636.9,345.4 635.4,343.7 633.6,343.5 632.2,342.1 631.6,341 630.6,340 630,339 627.5,337.8 626.8,336.8 627.1,335.7 626,335.6 624.9,336.2 624,335.3 622.6,336.2 623.2,337.2 624.2,338.4 625.1,340.6 623.9,341.5 623.3,340.7 622.8,339.8 621.1,339.9 618.9,341.9 618.3,343.4 617.9,344.7 618.2,347 616.6,346.9 615.2,347.6 614.9,348.8 615.6,350.4 615.3,352 616,353.4 616.8,354.7 616.6,355.8 615.8,356.4 615,357.1 615,358.6 615.9,359.7ZM272.5,515 272.5,513.6 271.8,515 239.9,515 238.9,514.2 236,510.5 235.6,508.3 234.5,504.8 233.6,503.1 230.4,505.3 228.9,505.1 227.7,506 225.2,506.2 222.6,515ZM433.3,121.5 432.3,120.7 430.4,119.7 429.9,117.9 427.7,117.3 423.9,117.7 421,118.6 415.7,118.5 411.1,120.1 409.5,120.7 407.2,122.5 406.1,125.3 405,125.6 401.2,128.4 399.6,128.8 398.6,129.5 397.3,129.4 397.2,128.3 395.9,128.1 395.4,130.4 394.7,131.9 393.6,138.2 392.1,142 390.5,144.5 388.6,146.9 386.3,149.3 384.3,149.7 384.7,151.4 385.2,152.8 383.4,152.8 381.8,153.4 383.7,153.6 384.5,154.2 385.2,155.6 386.3,155.9 385.8,157.3 387,157.8 385.1,158 383.8,158.4 385.5,159.6 388.3,160.2 388.5,161.5 387.2,161.7 385.7,161.6 384.9,160.2 382,159.3 382.1,158.3 377,158.3 375.3,159.2 376.6,161.3 377.8,161.6 379,161.4 381.2,162.8 382.4,162.5 383.3,161.4 385.8,162.4 387.2,162.5 388.2,163.3 390.3,163.7 390.1,162.4 391.7,161 392.4,162 394.1,162.2 395.7,160.7 397.2,160.9 397,161.9 398.6,162.8 400.2,161 401.3,161.7 401.1,163.2 402,164.5 403.2,164.6 403.4,165.7 406.2,165.7 407.6,165.1 408.6,165.6 408.7,166.6 410.5,167.5 411.7,167.4 412.5,168.1 413.5,168.3 412.9,169.3 412.2,170.6 411.6,172.3 411.1,173.5 410,174.6 411.2,175.9 412.7,176.9 415.9,176.9 415.5,175.9 416.1,174.9 417,174.2 416,173 416.1,172 414.8,171.9 413.6,170.5 414.7,170.7 415.7,169.8 418.4,168.1 417.3,167.8 416.9,166.7 418.4,164.4 419.3,162.9 419.3,161.3 419.1,160.2 417.4,158.3 417.6,157.2 416.5,156.8 416.4,155.8 415,155.3 415.4,154.3 414.9,153.4 417.3,152.6 418.5,152.9 417.5,151.9 419.6,152.4 420.6,152.8 421.5,153.3 423.4,152.7 424.5,152.1 426,151.6 427.5,151.6 429,150.3 428.4,149.4 426.8,148.6 428,147.1 429.3,146.9 430.2,145.9 431.7,144.7 432.2,143.1 432.8,141.4 431.6,139.5 430.4,139.9 427.4,139.2 426.8,137.5 427.9,137.1 427.4,136 429.8,135.3 432.3,135.6 433,131.3 434.6,128.9 435.1,127.4 435,125.1 435.1,123.3 435.1,122ZM373.7,164 373.6,165 374.3,166 375.3,166.2 376,165.4 377.8,165 380.4,165.8 380.9,166.9 383.2,166.8 385.9,165.4 387.3,164.1 386.9,163.1 385.1,163.2 383.7,162.4 381.3,163.9 380.1,163.7 376.7,162.2 373.6,163.2ZM383.4,155.2 381,154.9 379.6,155.1 379,156.2 380.2,156.5 382.2,156.7 383.4,157.7 384.9,157.5 385.6,156.7 384.6,156.3ZM398.6,124.8 398.2,123.7 396.9,124.5 395.7,125.6 395.3,126.8 396.2,127.5 397.1,126.8 398.3,125.7ZM404,118.5 402.9,118.9 407.5,118.4 409,117.9 406.8,117.9ZM410.3,117.2 412,117.6 413.7,117.6 415.3,117.3 410.8,117.1ZM418,116.8 421.4,116.4 419.4,116.2ZM398.6,122.7 400.6,121 401.7,120.6 399.8,121 398.1,122.5ZM648.7,372.4 648.8,373.9 648,375.3 648.1,376.8 648.6,378.5 647.1,379.3 647.2,380.5 647.9,381.8 648.6,382.6 647.9,384 648,386.2 649,388.2 649.2,389.3 650.5,389.8 651.5,393.3 653.4,393.1 655,393.4 655.4,394.7 657.8,394.6 658.9,394.3 660.7,394.5 662.5,393.4 664.2,393.6 665.3,394.3 666.4,393.7 667.8,393.2 668.5,392.2 669.3,391.5 670.3,390.2 672.8,388.1 673.6,388.7 674.6,388.1 676.8,388.2 678.1,388.5 679.2,388.9 681.4,388.7 682.1,387.5 683.3,388.3 684,384.5 685.2,383.9 686.7,384 687,382.4 687.1,381.4 687.2,379.1 686.9,377.9 688.2,375.6 687,374.3 686.4,372.5 685.4,369 684.5,368.5 683.5,368.4 681.9,367.6 680.5,366.6 679.9,365.8 679.1,364.7 677.5,362.5 676.4,361.9 673,362.8 670.9,362 669.1,362.7 666.8,364.2 665,364 664,364.1 663,364 662.1,364.5 660.7,366.1 660.8,367.2 659.8,367.3 658.6,365.7 657.6,365.1 656.1,366.3 652.6,367.6 651.9,369.6 652.1,370.9 651.2,372.7 650.3,372.2 649.1,372.2ZM203.7,82 202.3,82.5 201.5,83.3 201.5,84.5 200.9,86 199.3,88 199.3,89.1 197.6,89 196.2,89.8 194.5,89.3 193.1,90.1 194.2,91.1 195.9,91.9 194.4,93.5 192,93.5 190.8,94.7 189.2,95.2 191.1,97.3 192.3,98.2 193.9,99.1 194.1,100.4 195.5,101 196.7,101 197.9,101.7 200,102.7 201,102.2 203,102.9 203.3,101.8 205.6,100.5 205.1,99.5 205,98.4 206,97.7 206.7,96.7 207.7,96.3 209.2,97.2 210.3,99 210.8,100.3 212.1,101.4 213.8,101.7 213.3,102.9 213.2,103.9 214.1,104.6 216.3,103.9 218,104 218.3,103 219.4,103.1 221,103.4 222.6,104.1 223.6,104.5 225.7,103.1 226.1,101.9 226.2,100.3 228.2,99.9 229.5,100.3 231.2,98.8 231.2,97.4 228.7,97.7 230,95.7 229.8,94.5 228.5,93.6 229.7,92.9 230.8,93.8 231.3,95.3 230.8,96.5 231.6,97.8 232.6,96.8 233.1,95.3 232.5,94 232.3,92.9 231.4,90.9 228.9,90.7 226.6,91.1 225.7,92.1 225.7,90.6 226.5,90 228.3,89.4 228.9,88.6 228.8,87.2 228,86.5 228.3,87.7 227.2,87.3 226.9,86.2 226.1,85.4 225.1,84 224.5,82.4 223.1,82 223.3,80.9 223.4,79.7 222.4,78.7 221.4,78.5 220.2,78.8 218.4,78.1 217.3,78.3 215.7,78.1 214.9,78.8 213.8,78.8 211.9,79.5 209.9,79.6 208.6,79.1 208.4,80.4 207.7,81.8 206.4,82.5 205.2,82.1 203.9,82.3ZM414.9,-5 414.9,-5 416.8,-4.6 415.6,-3.8 416.5,-2.5 418.6,-4.6 421.1,-5 422.6,-5 419.1,-4.2 416.9,-2.4 417.9,-1.4 419.7,-1.1 417.5,-1.2 413.7,-3.8 411.8,-3 411.5,-1.7 411.5,-4.1 409.8,-5 408.6,-5 408.4,-4.4 410,-3 408.6,-3.6 409.2,-2.3 408.4,0.2 410.3,5.3 412.4,5.9 415.3,6.9 416.2,8.9 425,12.1 426,12 425.9,10.4 427,10.2 426.1,11.4 426.9,12.5 429.5,11.4 426.8,12.8 425.6,13.5 424.5,14.7 425.9,15.9 428.5,16 427,14.7 427.6,13.2 427.7,14.8 428.9,14.7 428.4,13.4 430,14.4 431.8,14.3 428.9,15.2 429.9,15.6 431.7,15.1 431,16.4 434.4,15.2 433.9,16.1 432,16.7 433.2,17.2 436,16.1 438.3,17 441.3,17 442.6,15.9 447.3,15.4 448.1,14.2 448.1,12.5 449.3,13.8 448.4,14.3 450,15.2 450.5,14.2 451.6,14.4 452.4,13.1 454.5,12 456,11.7 457.3,9.8 459.3,9.1 462.5,6.4 463.2,5.4 462.6,4 464.5,4.3 467.2,2.6 464.9,2.4 467.5,1.9 465.1,1.1 468.9,1.1 471.2,-0.9 468.3,-0.9 468.8,-2 470.5,-2 472.2,-2.3 473.2,-2.9 475,-3.7 475.6,-4.9 475.5,-5 476.6,-5 477.5,-4.4 480.2,-4 480.3,-5 482,-5 481.8,-4.7 483.3,-5 483.3,-5 502.5,-5 503.2,-3.7 503.2,-2.3 504.8,-2.1 506.6,-2.8 507.3,-5ZM623.4,204.6 623.4,206.8 626.3,206.7 627.7,204.2 631.3,202.2 632.9,205.4 634.2,205.7 636.3,206.8 636.5,209 636,210.6 637.3,211.3 639,210.5 640.8,211.6 642.2,208.6 644.5,207.9 645.1,206.8 647,206.5 648.7,207.2 651,206.6 652.4,208.1 654.7,209 657.2,207.5 656.5,206.6 659.1,206.6 660.2,205.5 662.8,206.4 665.6,206 668.1,207.7 669.1,207.1 670.8,208.1 672.7,211.1 675.2,211.6 678.2,213.4 684.1,214.4 685.7,215.5 685.6,213.5 682.9,211.9 683.8,209.4 683.5,207 682.3,203.8 689.6,194.3 698.3,186.5 698.9,185.3 703.7,184.5 704.2,182.6 705.7,181.5 705.3,177.7 704.4,176.5 703.3,175.6 706.3,174.6 703.7,172.8 702.6,171.2 701.8,168.1 698.2,164.7 699.2,162.5 698.4,161.4 697.8,160.5 696.7,158.4 696.8,155.2 697.9,154.1 697.5,152.9 698.8,149.5 698.2,147.6 696.2,146.7 695.8,145.4 691,144.1 690.7,143 694.3,138.2 701.9,134.7 702.8,133.1 702.6,127.3 701.7,125.9 702.3,124.1 700.8,122.1 697.5,114 695.3,105.8 695.9,104.4 695.2,102 693.1,100.2 689.9,98.7 688.8,98.9 688.7,97.9 687.4,97 685.4,96.6 683.2,97.9 633.8,95.3 630,97.1 622.2,97.7 617.4,95.9 616.4,91.2 615.6,90.3 614.6,89 615.3,88.1 619.3,90 621.4,92.1 620,90.2 613.4,87.1 610.4,87 597.4,88.9 592.6,90.7 591,92.1 585.1,93.1 583.5,94.1 580.5,97.5 579.7,98.3 580.4,97.5 578.2,99 579.4,98.8 577.1,99.6 578.1,99.2 573.8,99.9 556.5,104.6 550.5,107.1 547.4,106.8 549.1,109.4 550.5,108.8 550.9,107.5 553.2,108.6 554,110.5 552.7,111.9 553.2,112.9 553.5,114.2 552.5,112.9 548.7,110.9 548.2,112 548.9,116.2 549.8,117.6 550.4,121.3 550.1,123.2 550.2,124.5 549.5,126.3 546.3,128.3 546.6,129.7 546,130.7 550.1,133.2 554.3,136.7 553.7,138 552.6,140.1 553.3,143 555.4,144.2 555,146.7 556.2,147.7 555.2,149.6 555,151.3 553.4,153.7 555.7,156.9 555.9,158 555.4,159.7 559.1,161.5 559.4,164.2 560.3,165.4 559.3,170 557,174.5 559.7,174.5 560,172.3 560.1,170.9 561.7,171.8 564.3,172.4 564.1,173.6 565.5,175.1 565.7,176.4 567.1,175.8 570.9,177.3 572.7,177.1 573.6,178.6 575.5,178.5 576,179.4 577.4,179.2 578.8,179.7 579.7,178.9 581.3,179.2 582.8,180.9 581.6,182.6 579.4,183.5 579.2,184.5 580.2,185.4 581.5,185.3 581.9,186.4 583,186.8 584.6,188.8 585.1,190.3 586.6,191.4 589.1,189.3 591.4,188.3 589.9,184.4 595,185.1 597.4,186.5 597.5,187.7 598.8,188.1 602.1,187.6 603.3,186.6 604,188.6 601.4,189.8 602.1,191.1 603.7,191.3 604.2,192.9 605.4,194 608.5,193.3 608,192.4 612.7,195.4 613.9,194.9 615.7,195.7 616.9,195.4 617.5,196.7 617.1,197.7 617.9,199.7 620.6,200.7 621.3,204.2ZM207.1,438.6 206.9,437.5 208.4,435.1 208.2,433.9 207.4,433 205.5,433.1 205.3,431.6 204.1,431.1 204,429.4 202.8,427.9 203,425.3 201.6,424.5 199.7,422.3 199.1,420.4 205.1,420.6 207.7,420.1 208.1,418.4 209.2,416.4 209.2,415.2 209.9,413.2 208.7,411.1 207.7,410.8 207.3,409.4 207.7,408.4 210,407.6 211.3,405.6 210.4,404.4 211,402.1 210.4,400.6 211,399.2 210.6,396.7 210.6,394.9 210.3,393.9 208.9,391 209.5,390.2 211.1,390 211.8,389 211.9,387.9 213.6,385.5 215,385.4 216.1,384.9 217.6,383.1 218.9,382.4 219.5,380.5 220.7,378.9 219.6,377.6 218.1,376.8 216.6,376.5 215.3,376.9 214.8,375.1 215.6,372.3 214.8,370.7 212.4,370.9 211.3,369.8 210.3,370.7 208.9,370.7 207.2,370.7 205.4,369.7 204.8,371.6 202.8,372.8 201.7,372.9 200.9,373.7 200.5,372.6 199.2,373.1 198,372.9 196.4,371.6 193.6,372.5 193.5,371.3 192.9,372.3 191.2,373.4 189.1,373.6 188.3,371.9 190.3,369.2 189.8,367.8 188.7,367.9 188.7,366.6 186.4,367.2 182,368.3 181.3,369.4 180,370.1 178.1,372.5 177.9,375.2 178.7,376.1 180.9,375.5 178.7,376.6 179.6,381.1 179.5,382.7 180.1,384.2 180.2,385.9 181,387.9 181.5,391.5 180,399 180.6,397.8 181,395.7 181.5,394.8 181.1,396.2 182.8,396.8 181.4,397.5 181.4,398.7 180.1,399.8 178.2,407.4 177.5,409 178.9,410.2 174.8,420.4 174.6,422.7 173.8,424 172.3,425.7 170.4,427.3 170.3,428.4 170.5,429.5 170.4,431.1 169,434.8 169.2,436.9 168.7,438.7 168,439.6 168.1,441.8 169.5,441.9 170.8,442.7 174.2,441.7 174.4,439.1 177,434.5 178.6,434.1 179.8,433.2 178.8,434.3 176.9,435.1 175.8,437.3 176.2,438.7 176.9,440.3 175.2,442.1 174.2,442.5 172,442.8 173.1,445.3 173,447 172.3,447.8 175.2,447.7 176.7,446.3 179.4,446.8 179,445.8 179.6,445 180.2,445.9 180.2,447.5 182.3,448.2 179.2,448 177.5,446.7 179.3,449.5 179.6,453.3 178.9,456 177.7,458.4 178.9,459 179.1,463.5 178.8,466.2 179.3,467.6 178.9,470.2 178.6,471.5 177.9,472.6 177.9,474.3 177.4,475.7 176,478.9 177.9,478.4 180,477.6 181.7,476.8 182.7,476.7 185,477.6 186.2,477.2 187.3,477.7 189.1,477.5 191.4,478.6 192.4,479.7 194.9,479.4 199.8,475.6 200.9,475.4 200.5,468.9 199.5,466.9 200.4,465.4 200.9,463.3 202.7,461.5 203.7,458.5 205.4,457.5 206,456.5 207.6,456.9 208.8,453.1 207.6,453 206.3,453.6 205.3,451.4 202.9,448.1 202.6,447.1 202.9,445.2 203.7,443.8 203.7,441.2 205.6,439.4ZM643,278.3 641.6,278 640.6,278.3 638.9,277.8 636.6,278.6 634.7,277.6 632.8,277.8 631.8,278.5 631.3,279.7 630.1,280.7 628.9,280.8 628.2,281.8 626.4,281.8 625,281.1 624.8,282.2 623.7,282.5 622.4,282.9 622.5,284.3 621.5,285.4 622.4,286.6 622.7,287.8 623.5,288.7 622.6,289.8 622.5,290.8 624.3,290.9 625.7,292.1 624.2,292.4 624,293.4 623.6,294.8 625.3,295.9 626.5,297.3 628.6,298.2 630,298.3 630.3,299.7 628.9,299.7 627.6,299.8 626.3,299 626.2,300.2 624.7,300.4 625.3,301.5 625.5,302.9 625.4,303.9 625.1,305.5 623.9,305.3 624.3,306.3 625.4,306.1 627,305 629,305.3 630,306.4 629.1,309.7 627,312.7 626.1,314 626.3,315.9 625.7,317 626.5,318.9 629.2,319.6 629.8,321.2 631.1,322.3 632.4,323.5 633.3,324.3 633.5,325.3 632.5,325.9 629.8,326 628.6,325.1 627.7,326.3 629.7,328.9 631.4,330.6 632.1,333.2 631.8,335 630.6,335.5 629.6,334 628,334.4 627.5,335.7 626.8,336.8 627.5,337.8 630,339 632.2,342.1 633.6,343.5 634.6,343.9 636.2,345 638,345.4 638.9,344.9 641.9,347.9 643.1,348.1 645.4,349.4 645.5,351.2 647.6,350.6 647.2,349.1 648.5,348 649.5,347.2 650.3,346.3 650.7,345 649.6,343.6 650.7,342.8 652.3,341.7 653.8,342.6 653.4,343.7 656.1,345.2 657.5,345.4 658.4,347.6 659.4,347.5 659.7,349.4 662.5,350.8 662.1,353 665,353.6 666.1,354.6 667.3,354.3 668.4,355.1 667.5,357.3 665.9,359.5 665.9,360.9 664.3,361.9 665.2,364.1 666.8,364.2 669.1,362.7 670.1,362.6 672.4,362.7 673.5,362.7 676.3,361.3 676.9,362.4 678.8,362.2 679.5,360.8 680.6,358.9 678.8,356.8 679.1,354.4 679.7,353.3 678.8,351.5 680.1,350.3 682.7,350.2 684.4,347.8 686.1,346.6 687.3,345 687.8,343.6 686.1,342.3 685.2,341.2 684.9,340.2 683.7,339 682.6,338.7 681.5,338 680.3,337 679.6,335.1 679.5,333.1 678.5,332.3 678.2,330.7 677.6,329.6 678.4,325.6 680.1,325 681.5,324 681.7,321.6 682.4,320.7 682.9,318.7 681.3,318.2 680.4,317.2 680.1,315.8 679.7,314.4 680.8,314.1 681.3,313 683.2,313.5 684.2,312.6 683.2,311.5 681.4,311.1 679.7,309.5 678.1,310 676.9,310.5 675,314.1 674,314.3 673.2,313.3 671.9,310.9 669.7,310 668.1,310.5 666.5,310.3 665.2,308.3 662.3,308 661.5,307.1 664.6,305.8 662.5,304.3 661.6,303.4 662.8,302.7 663.1,301.4 663.9,300.2 662.5,299 659.8,298.4 658.2,296.7 655.7,296.1 653.1,293.2 652.2,292.6 652.8,291.7 652.1,290.1 652.4,288.9 652.6,286.8 651.6,287.2 650.3,286 649.2,283.9 647.7,283.3 645.7,281.9 644.9,280.2 643.9,279ZM684.2,240.2 684,241.2 682.2,242.4 681,242.7 679.3,242.1 678.3,243.2 676.4,243.5 675.3,244.6 674.6,246.5 672.1,248 672,250.7 669.8,252.9 669.1,255.6 668.2,257.1 666.1,258.9 666.4,260.7 665.4,261.4 665.3,262.7 664,263.7 663.5,265.1 662.3,267.6 660.8,268.1 659.9,270.9 660.5,272.2 658.9,273 658.3,275.2 656.5,276.3 652.8,275.5 651.8,276.2 651.9,277.2 650.6,278.4 649.6,278.5 647.5,277.6 644.5,278.2 643.9,279 645.7,281.9 649.2,283.9 651,287.1 652.6,286.8 652.1,290.1 652.8,291.7 652.3,292.9 655.7,296.1 657.5,297.1 659.8,298.4 662.5,299 663.9,300.2 662.8,302.7 661.6,303.4 664.3,304.9 661.7,306.5 662.3,308 665.2,308.3 666.5,310.3 669.7,310 671.9,310.9 672.7,312.9 674,314.3 675,314.1 676.9,310.5 678.8,309.3 684.2,312.6 683.2,313.5 681.3,313 680.8,314.1 679.7,314.4 680.8,317.7 682.9,318.7 683.1,320.4 686.5,322.7 688.5,323.4 688.4,324.7 686.2,325.5 685.6,327.7 686.2,328.9 695.8,328 697.5,329 699.9,328.9 706.5,330.8 709.7,330.7 711.5,329.8 715.3,331 719.4,330.9 724,331.9 726.4,333.1 732.5,331.3 734.9,328.3 738.4,325.1 752.4,321.5 756,322.7 758.1,325.1 762.1,324.7 763.6,326.5 766.6,325.6 767.7,328.7 771.5,330.6 777.2,331.1 778.8,325.5 778.1,322 778.2,318.4 781.5,314.5 782.8,311.7 780.1,315.2 780.4,313.3 780.1,311.6 782.7,310.4 783,311.5 783.8,310.6 782.4,309.6 781.9,310.8 780.5,311.1 780.8,309.6 783.1,308.6 782.8,307.5 781.9,306 781.9,304.7 783.7,303.1 785.8,304.1 784.8,304.6 784.7,306.3 785.7,306.9 783.6,309 784,310.2 786.5,308.2 793,307.4 793.9,306.5 794.6,300.8 795.2,299.8 794,298.8 794.4,295.8 793.1,294.7 789.2,293.6 783.6,296.3 782.9,297.3 780.6,296.3 780.2,297.4 779.4,298.4 773.3,296.3 772.6,294.1 771.4,293.5 770.3,291.1 769,290.3 770.7,289.5 770.5,286.6 769.8,285.2 770,283.2 769.3,281.1 770.3,277.4 769.7,276.3 770.8,275.1 771.9,272 771.5,270.3 772,268 771.7,266.8 770,263.1 769.1,259.6 768.4,258.7 767,258.4 765.5,256.9 763.7,253.3 762.2,252.6 761.2,251.2 761.2,249.3 759.6,248.6 758.8,246.6 756.5,244.2 756.6,242.9 755.5,241.5 754.6,239.1 754.7,237.8 753.5,237.3 752.7,235.7 752.8,234.7 751.5,234.3 751,232.9 749.2,231.8 747,231.4 740.8,232.7 740.3,235.3 738.8,237.6 724.2,239.6 721.3,243.1 718.4,243.8 716.9,241.9 714.9,240.9 714.1,239.4 712.7,238.6 710.5,238.5 707.7,239.7 704.1,238.3 701.7,238.9 700.5,237.7 697,237.3 695.4,238 690.2,235.2 689,237.2 688.1,237.8 686.8,237.3 686.7,238.3ZM805,-5 763.7,-5 763.4,-4.4 759.6,-1.8 758.6,0.8 760.9,8.7 759.9,10.4 759.9,12.5 762.1,15.5 762.6,19.2 764.8,20.5 760.4,21.6 760.1,23.7 758.3,24.4 758.1,26.1 757.2,26.6 757.6,27.8 760.4,27.8 760.2,29.9 765.4,33 765.2,35.9 762.9,37.1 764,38.5 762,42.8 764.6,42.2 766.6,43.4 765.8,45.1 767.7,46.3 768.2,48.5 770.1,49.6 769.5,50.4 770.6,51.8 771.5,55.4 770.4,58.3 772.6,60.4 774.2,59.4 776.6,59.2 777.9,59.6 779.7,62.6 781.3,62.8 781.8,61.9 784.5,60.9 790,62.4 791.1,63.4 790.1,64 789.6,66.5 791.7,68.4 794.9,66.4 796.9,66.4 798.5,64.9 801.7,65.3 803.5,64.6 805,65.1ZM682.9,95.4 682.9,92.9 683.6,89.5 685.3,88.3 685.5,87.1 684,84.9 682.1,84.3 681.3,82.1 676,81.8 672.8,82.7 672,81.4 665.7,79.2 664.1,79.1 662,77 660.3,77.9 660.1,78.9 658.9,79 659.9,84.3 657.5,85.6 653.8,85.4 652.2,84.5 648.9,84.7 655.8,77.5 654.8,77.2 650.1,82.3 647.7,83.9 645.9,84.6 639.6,84.2 638.7,85.8 639.4,88.4 638.4,90.7 633.8,95.3 684.3,97.6ZM519.4,327.7 519.9,326.4 518.7,326.1 518.2,327.1ZM286.7,64.3 285.8,63.3 283.1,62.8 279.9,61.2 278.7,61.3 277.8,60.1 274.8,60.1 274.3,61.2 273,62.1 270.8,62.6 267.2,61.9 261.3,61.1 259.8,59.8 258.6,58.9 261.3,60.3 266.5,60.8 269.4,60 270,58.7 272.6,56.9 275.5,57.2 277.6,56.4 278.8,55.3 277.5,54.3 275.2,53.8 275.1,52.8 273.8,51.3 268.3,53.6 266.8,53.3 268.2,53.3 271,51.5 276.4,51.1 279.8,48.4 280.2,47 280.8,46.2 281.2,44.9 282.9,43.8 284.5,42.2 285,41.3 285,39.7 287.2,36.8 286.9,35.6 288.3,32.4 290.4,30.7 291.9,29 291.2,27.8 290.7,25.9 289.1,24.4 288,23.9 286.3,23.9 284.6,24.5 283.3,24.1 282.2,24.4 281.1,24.7 280,24.4 277.5,24.1 276.3,24.2 273.3,23.9 271.4,24.7 268.6,24.1 267.4,23.6 265.5,23.5 264.1,23.7 263.4,24.8 262.2,24.7 261,25 258.6,26.4 254.7,26.5 252.9,28.6 252.7,27.6 253.3,26.8 254.3,26.7 255.6,25 254.4,24.9 252.8,24.6 249.2,26.7 251.1,25 253.3,24.2 255.3,23.2 256.2,24.1 259.4,21.1 257.4,21.6 256.3,20.9 255.4,21.4 253.8,20.8 252.7,20.5 251.1,20.7 249.7,19.4 251.2,20.4 252.5,20.2 254.3,20.6 255.9,20.3 255.7,18.9 254.7,18.2 256,18.8 258.4,17.3 259.1,16.3 263.8,13.7 265.8,11.6 268.5,10.7 269.9,9.3 271.2,7.1 269.9,6.5 271.6,3.7 269.6,3.3 266.5,3.1 265.4,3 266.4,3.7 264.8,3.9 263.5,4.2 262.4,3.6 257.7,4.9 255.9,4.8 254.7,5 252.5,5.3 251.1,5.4 248.1,7.5 249.2,5.9 247.7,4.7 246.6,4.8 246.2,5.9 243.8,7.5 244.6,6.3 245.4,5.2 243.6,4 243.3,5.5 242.6,4.1 240.2,3.6 239.6,5.4 238.3,6.3 240.1,7.8 238.3,7.8 239.7,8.9 237.7,8.3 237.6,9.6 237.8,10.7 239.2,11.7 241.2,11.6 240,11.9 238.9,11.9 237.9,11.4 236.5,11.7 235.3,12.1 233.7,11.7 234.8,12.9 236.1,14.1 235.6,15.5 234.1,15.9 233.2,15.2 233.4,16.3 234.3,17.2 235.3,17.8 236.7,18.3 238.4,20.2 238.9,21.1 236.8,19.6 235.2,19.4 234.1,18.7 236.4,20.8 233.4,19.4 232.7,20.6 231.1,19.9 230.2,19 229.6,20.1 230.6,21.1 230,22 229.2,20.5 227.6,20.3 227.1,23 228.5,23.3 227.3,24.1 227.1,25.3 228.6,26.6 229.4,27.4 230.6,27.1 231.8,27.5 229.5,27.7 227.1,26.6 226,28.5 227,29.7 226.8,30.7 228.7,31.5 230.1,30.2 229.8,31.2 231,31.4 232.8,30.1 232,31.2 230.2,31.9 228.8,32.1 228.5,33.2 230.8,33.3 232.6,32.2 232,33.3 233.5,34.3 231.3,33.4 229.7,34.3 229.1,35.9 230.6,36.5 233.3,36.7 231.1,37.2 229.7,36.6 228.5,36.8 227.6,37.7 228.1,38.6 229,39.2 231.6,39.3 229.5,39.9 227.9,38.8 226.7,39.5 225.9,41.1 228.2,41.7 227.5,42.5 229.4,42.2 228.3,42.8 226.4,43.2 227.9,44.1 225.8,44.1 226.4,45 224.6,44.1 223.6,44.6 221.1,44.8 220.4,46.1 221.4,46.5 222.4,46.1 225.6,46.6 228,45.7 229.8,46.2 231.3,46.1 229.6,46.4 227.8,46 226.1,46.9 225.1,47 223.9,47.3 226.3,49.3 227.3,49.5 229.2,50.5 230.4,49.8 233.1,47.3 235,45.9 236.3,44.7 238.1,43.4 236.2,45.6 237.4,46.1 240.1,45.6 237.6,46.4 236.5,46.2 234.9,46.9 234.2,48.1 233.4,49.4 236.1,49 234.3,50 233.2,49.6 232.5,50.9 233.4,50.3 234,51.3 236.8,51.2 239,49 238.1,50.2 236.7,51.6 234.8,51.4 232.7,51.7 231.4,53.5 232.8,53.5 231.3,53.6 230.5,55.9 231.8,55.4 231.1,56.3 230.3,58.3 231.8,57.3 231.1,58.5 231.5,59.5 228.9,61.8 230,60.9 228.9,63.2 230.9,62.8 229.2,64.8 229.4,65.9 230.4,66.6 232.7,64.8 231.9,66 230.7,66.7 230,68 229.1,68.6 228.4,71 228.4,72.1 228.5,73.5 227.3,74.6 227.6,76.8 230.1,76.6 231.6,75.5 231.3,74.4 231.8,72.8 232.3,71.3 232.3,70 232.5,69 233.1,67.5 234.9,66.2 234.4,65.1 233.5,64.3 233.1,62.5 232.9,60.8 234.1,61.2 235,60.1 236.4,58.6 238.3,57.6 239.2,56.2 240.4,55.9 241.3,55.3 239.3,56.6 238.3,58.1 236.7,58.8 234.6,61.5 234.6,63.5 235.2,64.6 236.8,65.1 236.1,63.8 237.1,62.1 238.6,63.6 237.8,61.3 238.9,62.3 239.3,63.9 240.5,64 241.4,62.2 241.5,60.2 241.3,57.7 241.9,58.8 243.9,56.8 242.2,59.9 242.4,61.7 243.5,61.6 242.6,60.3 243.5,61 245.2,62.2 248.3,63 245.2,62.9 243.2,62.3 241.8,63.2 241.9,65.3 242.2,66.7 241.3,67.8 243,69 244.9,70.1 245,71.4 246.1,72.5 245.6,73.5 244,74.3 243.6,75.3 242.7,76.1 242.1,78.5 239.9,80.3 239.2,82.8 240.2,84.8 239,84.9 238.9,83.7 238.2,82.7 237.3,83.2 237.2,85.3 240,88.4 240.7,89.4 240.7,90.9 241.9,91.4 242.1,90.2 240.7,87.7 242.3,86.3 243.5,87.1 246.4,88.4 248,90 249.9,90.4 250.3,89.1 250.5,87.9 249.3,86.8 249.6,85.4 250.3,86.3 251.7,86.9 252.8,86.3 253.2,88 254.7,88.3 255,87.1 255.1,88.2 256.6,88.4 258.8,87.2 258.9,85.9 260.2,86.5 262.7,86 262.7,84.1 264,83.6 269.8,84.1 271.2,83.8 271.6,82.3 272.7,82.5 274.8,80.4 276.5,79.7 278,78.4 279.2,76.5 280.8,75.4 282.3,75.4 285,73.5 282.8,69.4 284.1,69.1 285.3,67.6 286.5,66.7 287.6,65.7ZM210,22.3 210.4,21.1 211.5,21.5 211.8,20.3 213.4,20 212.9,19.1 211.8,17.3 212.9,16.5 214.5,16.1 213.3,16.4 212.7,17.3 213.4,19 214.8,19.2 215.9,18.8 216.7,17.9 215.3,17 217.2,17.3 218.4,16.5 217.5,15 214.7,15.7 215.6,15 218,14.3 217.6,12.8 220.3,13.4 221.4,12.6 219.7,12.6 218.4,12.5 218.9,11.5 221.3,9.8 220.9,8.4 220.4,6.4 215.1,9.3 212.5,9.9 210.9,11.1 211.5,12.3 212.7,13.2 211.2,13 210.1,13.2 210.2,14.4 209,12.8 207.5,12 207.7,13.2 206.2,13.4 206,14.4 206.8,16 209,16.3 207.1,16.9 206.2,17.6 207.8,18.4 210.6,18.8 208.6,19.7 209.4,20.3 208.2,20.4 206.7,21.5 208.3,23.2ZM214.8,30.9 216.4,30.6 216.6,31.8 218.8,32.6 217.3,32 216.3,32.5 217.5,34.1 218.5,35.3 219.6,35 218.9,35.9 221.2,35.4 222.2,35.3 222.6,36.6 223.6,35.1 226.5,35.3 224.9,36 224.2,36.8 223.6,38 225,38.5 227.2,36.7 227.5,35.7 228.9,35.2 229.6,33.6 227.7,33.3 225.6,34.1 223.9,33.1 222.8,33.3 221.5,32.7 222.4,32.1 221.8,31.2 221.6,30.1 221.9,28.9 221.5,26.4 219,23.9 217.3,25.2 217.6,26.2 217.8,27.3 218.8,28.5 217.6,27.9 216.9,28.7 215.1,27.3 213.8,26 213.5,27.3 215,28.3 213.9,28.4 214.3,29.6 212.5,28.1 212.4,29.4 212.9,31.4 215,31.8ZM229.5,52 228.6,50.7 227.3,50 224.6,49.8 223.9,48.2 223.1,47.3 221.6,47.1 220.5,47.5 218.8,48.1 218.6,49.3 221.2,50 222,51 223.7,50.3 222,51.5 221.5,52.4 221.5,53.5 223.7,53 222.6,53.6 220,54.1 219,53.8 218.1,54.3 218.8,55.3 220.2,55.2 222.4,54.8 226,53.5 227.1,54.4 228.8,53.4 227.5,53.3 228.1,52.3 229.5,52.6ZM223.1,67.1 222.4,65.8 222.1,63 219.2,64.3 219,65.4 218.9,63.9 216.9,64.7 216.6,65.7 215.9,67.5 216.6,68.6 217.8,67.5 218.7,66.2 220,66.3 218.9,67.3 220.1,68.9 218.9,69.6 219,70.6 220.4,70.2 221.9,69.5 223.1,68.9 223.5,67.4ZM238.1,71.9 238.5,70.9 237.7,69 236.8,67.9 235.2,67.5 234.3,68.2 233.7,69.2 233.8,70.4 234.5,71.3 234.5,72.8 236.5,73.8 238.1,73.7 238.5,72.4ZM225.2,60.2 224.1,61.7 225.8,61.9 224,62.5 222.8,63.2 223,65.6 224.6,65.7 224.9,64.5 225.8,63.9 229,58.7 227.2,58.9ZM205,25 203.6,24.8 201.6,25.4 200.4,24.8 199.3,26.4 200.5,26.9 202.9,27.3 205.5,28.2 203,27.3 203.9,26.8 206,26.8 204.8,25.9 206.4,26 205.9,25ZM202.1,31.6 204,32.1 203.2,31.3 202.4,30.4 201.2,30.9 201.8,32.5 200.7,34.2 201.3,35.4 201.7,36.6 202.8,37 204.2,37.2 203.6,36.1 202.5,36.1 203.7,36.1 203.7,34.6 202.4,34.1 203.9,34.2 204.9,32.7ZM269.2,-0.6 268.1,-2.3 266.4,-3 265.3,-2.6 265.9,-1.4 267.2,0.3 269.5,0.1 268,-0ZM239.8,66.4 238.7,64 237.3,63.1 237.1,64.4 238.1,66.2 239.7,67.5ZM218.2,38.2 216.7,39.3 218.5,40.7 219.6,40.4 220.1,39.2 218.8,38.1ZM208.2,50.3 208.6,51.3 209.9,51.6 212.3,49.7 210.9,49.6ZM216.8,46.3 215.1,46.8 213.6,48.1 213.2,49.1 216,47.5 216.7,46.5ZM202.1,28.6 201.5,29.6 202.9,30.4 204.7,30.2 203.8,29.5 204.8,29.2 203.7,28.9ZM201,38.9 199.6,39.2 199.1,40.4 200.9,40.6 202,39.8ZM222.8,32.1 224.2,31.8 223.7,30.9 224.3,28.5 223,29.4 222.8,31.2ZM271.4,-0.6 272.5,-0.6 272.4,0.4 273,1.3 273.2,0.3 273.9,-0.9 272.8,-1.1ZM219.7,60.6 221.2,60.4 221.9,58.9 220.7,59.1ZM678.2,213.4 677.4,212.6 675.5,212.3 672.7,211.1 671.9,209.3 669.1,207.1 668.1,207.7 667.1,206.6 665.9,206.1 662.8,206.4 660.2,205.5 659.1,206.6 658,206.1 656.9,206.3 657.3,207.3 656.3,207.7 655.4,208.6 653.6,208.3 652.4,208.1 651,206.6 649.7,206.6 648.7,207.2 647,206.5 645.1,206.8 644.5,207.9 643.3,208.1 642.2,208.6 641.4,210.1 641.1,211.4 639,210.5 637.7,211.2 636.6,211.3 636.9,209.4 636.3,206.8 635.3,206.9 634,206.6 632.9,205.4 632.1,203 631.1,202.2 629.4,203.8 627.7,204.2 627.3,205.3 626.8,206.6 625.7,206.8 624.1,206.9 623.2,204.9 620.7,204.2 619.7,204.8 618.2,204.5 616.6,204.8 614.7,206.9 614.2,207.9 613.2,208.6 611,209.3 609.9,210.9 609.6,213.4 609.2,214.4 608.2,215 606.6,215.2 606.1,216.9 604.7,217.1 603.6,218.4 600.6,219.5 599.2,218.9 598,219.4 596.2,218.5 594.7,218.5 593.8,219.1 592.4,221 591.6,223.1 591.2,225.5 589.8,227.3 589.5,229.3 590.4,229.9 590.7,231 591.7,233.9 592.8,234.5 592.9,236.1 594.4,237.3 597.4,237.4 599.6,239.8 601.2,241.1 602.8,242 603.9,242.6 605.2,242.9 609.8,242.6 611.8,242.8 613.6,242.3 616.8,242 619.1,242.3 620.3,241.3 620,240.2 620.1,238.5 620.7,237.6 621.4,236.5 623.9,235.9 627.6,236.1 628.7,235.5 630.8,235.5 631.7,235 632.2,232.9 634,232.4 635,233.1 636.1,233 636.4,234.1 638.1,234.5 640,233.7 641.7,232.9 642.2,232 643.7,231.4 645.2,231.2 645.9,230.1 646.7,228 647.7,226.9 647.7,225.8 652.8,224.9 655.1,226 656.6,226.1 657.7,226.6 659.5,226 661.2,225.3 662.8,225.1 664,225.6 665.5,226.6 666,227.9 666.8,229.2 667.6,229.9 668.6,230 670.9,229.2 673.5,229.1 674.1,226.9 674.2,224.9 675.5,223.7 677,222.4 677.3,220.8 677.9,219.9 677.9,218.6 679.2,216 680.3,215.6 680.6,213.8ZM540.1,293.2 541.1,293.9 542.2,294.1 543.5,293.2 543.6,292.1 545.5,293 547.5,292.5 549.2,293 551.5,291.8 552,290.3 552.9,288.9 553.5,289.8 554.7,291 556.5,292.6 557.4,293.3 558.4,292.6 560.1,292.8 562.2,293.9 564.5,293.5 565.8,292.8 564.8,291.9 564.3,290.2 566,289.3 565.3,288.3 564,287.8 564.9,287 566.9,286.4 567.8,285.6 570,285.4 570.5,283.8 570.8,281.6 571.2,280.6 570.1,279.8 569.4,278.9 569.7,277.7 570.2,276.8 572,276.8 573.1,275.8 574.1,275.7 575.2,275.2 576.3,274.8 576.9,273.1 578.3,272.7 579.1,273.3 580.4,273.2 580,271.8 579.8,270.6 581.3,269.6 582.5,269.5 583.7,270 583.5,269 582.9,268.1 582,267.6 582.6,266.7 581.7,266 581,265.1 581.2,263.2 580.4,262.4 578.2,262.6 575.6,263.3 575.5,265.1 576.2,266.1 573.6,265.5 571.7,265.9 570.2,265.6 569.7,266.6 568.5,266.8 567.4,267.9 566.2,267.2 563.3,267.3 561,267.1 559.5,268.2 558.4,268.1 557.2,268.9 556.6,270.2 555.4,270.6 554.6,271.3 553.4,271.9 552.9,273 552,272.2 550.7,272.1 546.4,271.7 544.8,270.8 543.7,270.8 541.8,270.1 540.5,270.2 539.2,270 539,271.1 537.6,271.7 536.5,272.9 534.9,273.6 534.3,274.8 534.2,276.1 535,276.8 536.2,276.7 538.2,277.4 537.9,278.7 536.1,279.9 535.4,281.3 536.1,282.1 537.7,281.7 537.7,283 537.1,284.4 537.3,285.6 538.6,286 540.5,287.1 541.7,289.1 541.6,290.5 540.2,290.3 537.1,291.5 537.4,292.6 538.3,293.3ZM289.2,339.9 286,341.1 282.1,340.4 277.4,338.3 276.9,339.3 276.6,338.1 275.7,337.4 272.8,337.9 271.5,339.1 271.9,340.3 267.7,338.5 264.6,338.3 265.1,337.1 262.7,336 259.9,337 259,338.1 259.7,336.9 257,336.9 256.3,337.8 248.3,339 237.2,336.6 235.2,335.6 233.4,336.2 233.7,335.2 229.2,335.1 226.4,332.8 225.5,333.4 225.5,334.5 222.9,334.9 220.4,334.3 216.5,334.8 213.6,334.7 208.9,334.9 207.3,336.9 207.3,335.1 203.7,335.1 202.1,332.4 199.3,331.3 198.1,332.2 197.7,330.8 197,330 194.9,332.1 193.5,332.7 194.4,331.6 193.5,330.5 191.1,331.8 191.2,333.3 188.3,334.7 187,334.9 186.7,337 189.3,336.6 187.1,337.5 189.2,338.2 188.6,340.5 187.7,338.9 186.7,338.5 186.3,339.7 183.1,340.5 180.9,341 178.7,339.9 176.2,341.2 177.1,342.2 175.8,342.1 175.2,343.1 173.8,343 172.5,344 174.3,344.3 172.5,344.9 171.5,346.2 171.3,349 172.9,348.5 173.8,349.2 173.7,350.5 173.8,351.5 174.4,352.7 177.8,351.1 175.5,353.8 174.9,356.3 175.6,357.5 177.6,355.7 178.6,354.4 179.4,355.3 180.3,354.3 178.8,356.9 178.8,359.2 177.9,358.5 176.9,359.1 178.5,360.5 181.5,359.7 179.6,361.9 178.8,362.9 178.1,363.8 181.2,362.8 182,361.8 178.4,365.9 177.7,366.8 177.9,371.8 181.3,369.4 182,368.3 188.4,366 188.7,367.9 189.8,367.8 188.3,371.5 189.2,372.7 191.2,373.4 193.5,371.3 193.6,372.5 196.4,371.6 198.3,372.2 199.7,372.4 200.9,373.7 204.5,372.1 204.8,370.2 205.7,369.7 207.2,370.7 208.1,370.1 210.3,370.7 210.8,369.8 212.4,370.9 214.3,370.2 214.8,372 214.8,375.1 215.3,376.9 218.1,376.8 220.7,378.9 218.9,382.4 217.9,382.7 216.1,384.9 213.6,385.5 211.1,390 209.5,390.2 208.9,391 210.9,394.5 210.6,396.7 211,399.2 210.4,400.6 211,402.1 210.3,403.7 211.3,405.6 210,407.6 207.7,408.4 207.3,409.4 207.7,410.8 208.7,411.1 209.9,413.2 209.2,416.4 208,417.7 207.7,420.1 199.1,420.4 199.7,422.3 203,425.3 202.8,427.9 204,429.4 203.9,430.8 205.3,431.6 205.5,433.1 207.7,433.3 208.4,435.1 206.9,437.5 207.1,438.6 203.7,441.2 203.3,443 202.3,447.6 205.3,451.4 206.3,453.6 208.8,453.1 207.6,456.9 206,456.5 205.4,457.5 203.6,457.9 203.1,460.7 200.9,463.3 200.4,465.4 199.8,466.2 200.5,468.9 201.4,475.2 206.6,474.9 209.2,475.6 208.6,474.3 210.4,472.9 209.3,474.7 209.7,475.7 216,480.3 217.8,483.6 218.5,481.6 220.9,480.9 218.6,482 218.5,483.9 217.1,484.9 217.7,487.4 219.5,487.9 220.2,488.7 220.4,490.2 219,489.7 221.5,494.7 223.4,497.2 225.3,497.4 227.3,499.5 229,499.9 230.2,501.3 233,500 233.2,497.4 234.6,498.3 235.3,495.3 237,492.4 241.6,490.2 245.5,490.2 246.6,488.8 247.6,488.6 249.6,485.5 252.4,485.7 258.6,484.9 260.3,485.5 262.4,485.1 265.4,486.1 266.7,485 273.1,484.9 274.4,486 276.5,486.4 278.1,485.4 279,483.4 282.2,483 284.7,485.2 286,485.2 288.2,481.6 289.6,480.7 289.5,479.7 291,474.8 293.3,471.4 296,470 296.5,468.8 298.8,467 300.1,466.7 302.3,467.7 302.6,466.6 305.2,467.2 308.7,465.8 307,464.7 306.3,463.1 307.4,461.3 308.5,458.7 309.5,457.6 310,453.8 311.9,452.8 311.8,450 313.4,449.4 314.7,447.1 318.8,445.5 319.3,443.9 321.3,443.5 323.8,441.1 322.5,439.1 319.8,438.3 317.5,435.4 316.4,432.9 316.1,431.7 315.2,428.3 314.8,424 318.5,416.7 323.3,409.6 325.6,407.1 329,400.4 331.7,399.5 330.6,400.8 329.5,400.6 330.8,401 332.5,398.9 333.7,398.3 332.3,396.1 331.1,396.1 336.3,390.3 338.8,390.1 339.5,389.1 344.6,387.3 354.1,384.7 356.3,381.5 366.9,375.7 369.3,373.2 370.4,372.8 371.7,370.6 371.1,368.7 370,366.3 369.9,364.6 370.7,363.7 372.2,364.1 373.1,362.3 371,361.7 370.9,359.9 366.9,359.1 363,360.5 362.2,361.2 360.8,361.7 356.4,360 354.2,360.2 352.1,361.8 350.8,359.8 347.3,358.3 344.3,359.9 343.2,359.8 342.5,358.7 342.9,356.3 341.5,353.8 338.4,353.8 337.4,352.4 334.7,352.2 333,351.1 330.5,351 330.1,353 330.5,354.3 326.5,354.4 325.7,353.6 324.4,354.7 322.7,353.4 319.4,354.3 318.1,353.6 317.4,351.9 316.2,352.1 314.8,350.9 313.2,352 311.5,351.6 309.6,350.7 308.2,349.9 307.8,348.6 304.9,348.5 301.6,347.3 299.3,346.2 299.4,345 298.4,345.4 298.1,346.7 296.7,346.4 297.2,344.4 297.5,342.1 295.1,341.2 294,342 293.5,340.8 292,341 291.2,339.9 291.3,338.9ZM371.6,418.9 370.2,418 371.3,415.8 369.5,416 371.4,414.4 365,416.2 357.7,421.9 358.3,423.9 359.3,423.6 359.9,425.1 361.1,423.7 362.9,423.1 363.9,423.9 363.8,425.2 364.6,427.1 367.3,427.4 369,429.5 372,426.9 373.2,423.9 375.3,420.9 375.6,418.9 373.7,418.2ZM386.7,412 385.7,411.7 381.2,412.3 381.6,413.8 381.3,414.8 383.7,414.8 388,417.4 388.8,415.9ZM344.4,432.8 341.7,433.7 340.7,434.7 340.8,436.1 339.5,436.4 339.5,437.9 342.4,439.1 342.6,437.8 346,434.8 345.7,433.4ZM342.9,440.8 342.1,441.7 342.1,443.3 343.3,442.4 345.3,443 344.4,442.5ZM507.3,-5 506.6,-2.8 504.8,-2.1 503.2,-2.3 503,-4.4 502.5,-5 498,-5 497.8,-4.8 498.9,-4.4 497.7,-3.6 499.2,-2.9 499.7,-0.4 498.8,1.6 499.4,2.5 500.6,4.6 499.8,6.2 500.7,7.1 500.1,8.1 499.5,9.8 501.3,9.3 502.8,7.7 501.5,9.8 502.8,8.9 503.2,9.9 502.1,10.4 503.1,10.7 502.3,11.6 504.4,10 504.8,7.2 505.4,8.6 506.7,8.1 504.7,10.1 504.1,12.1 507.6,10.2 510.1,10.1 508.9,10.8 509.6,12.4 509.2,14.7 508.8,16.9 507.8,18.7 506.5,20.9 509,22.2 507.3,24 510.8,23.9 509.4,24.8 509.9,26 510.4,27.9 510.5,29.2 510.4,30.7 511.7,31.8 512.1,29.9 513.5,30.4 512.8,31.7 514.3,32.6 513.5,33.9 514.5,34.1 514.4,35.3 515.8,37 517.5,39.1 517.7,41.1 521.6,43.3 521.9,44.9 523.7,47.2 526,47.1 526.9,49.4 526.2,51.4 523.4,51.1 522,52.2 525.3,55.3 523.3,56.5 519.2,54.7 524,61.5 525.1,63.9 526.8,65.1 526.8,66.9 528.9,68.1 528.6,69.4 526.7,71.4 527.8,73.5 526.9,74.2 525.7,73.8 525.3,75 527.7,74.5 534.1,75.8 538.1,74.2 542.4,73.8 546.9,74.8 549.9,71.4 547.1,67.4 547.8,64.4 552,60.5 553.6,60.1 553.8,61.2 555.5,61.4 556.3,60.7 554.9,58.8 555.6,57.7 557.3,58.3 559.2,57.6 560.8,58 563.1,58 564.7,57.3 565.9,58.3 566.5,57.4 567.7,58.1 569.4,56.8 569.5,57.9 570.4,57.1 571.7,57.9 573.2,57.9 572.6,59.1 573.6,59.5 576.6,55.8 577.5,52.2 579.3,49.5 579.9,47.3 582,46.9 581.8,44.6 583.6,44.3 582.5,43.8 583.5,40.5 583,39.4 583,38.3 585.3,38.4 584.8,37 583.4,35.5 583.9,34.1 585,32.4 584.8,31 586.1,31 586.1,29.8 587,29 586.1,27.1 584.2,26.9 584.3,25.6 585,26.4 586.1,25.6 585.3,24.8 585.2,23.8 587.4,23.9 582.7,19.7 587.3,22.9 583.4,19.6 585.2,19.7 584.1,18.1 586.3,19.1 588.3,19.9 587.6,19 587.8,18 586.2,17.1 587.2,17.4 588.1,16.9 587,16.1 585.9,12.9 588.4,14.5 589.1,12.8 587.3,11.3 588.8,10.3 587.2,10.8 586.1,9.6 588.4,9.9 587.4,9.5 587.3,8.4 582.6,6.9 588,8 591,6.6 589.3,5.7 588.6,4.8 583,3.1 582.2,4.4 581.3,3.3 578.9,3.4 580.1,3.4 590.8,3.7 592.6,3.3 591.3,2.7 593.5,2.9 594.3,2.1 593,1.8 592.4,0.9 596.4,1.3 597.7,0.9 597.4,-0.3 599.8,-0.2 599.5,-1.7 601.5,-1.5 600.6,-2.4 602,-2.8 601.2,-3.7 602.1,-5 602.1,-5 603.8,-5 603.9,-4.2 604.4,-2.1 604.4,-3.7 605.8,-2.8 606.3,-1.5 606.4,-2.8 607.4,-2.9 608,-5ZM623.9,19.3 622.7,19.9 621.6,19.3 620.8,21.2 619.9,19.2 618.8,19.3 617.7,21 615.4,21.7 613.2,24.6 610,27.3 609.8,28.7 610.9,31 609.6,33.7 610.6,34.3 611,36.2 611.2,38 612.6,37.4 610.2,41.1 613,40.5 613.5,39.3 613.8,37.3 615.3,36.6 614.2,36.6 619.4,34.1 618.8,33.3 620.8,31.1 622.8,30.8 622.5,29.7 620.4,29 621,26 620.9,23.3 623.1,23.3 623.2,22.2 625.4,21.2 624.6,20.3ZM592.9,31.5 591.5,32.7 591.3,34.3 590.2,36.8 587.7,41.5 585.9,42.2 582.7,48.5 582.3,51.3 582.8,56.6 583.9,56.1 584.7,54.7 586.2,49.1 588.3,43.9 589.5,42.8 590.1,41.2 589.9,40.1 590.9,39 591.4,38 592.8,35.3 592.7,33.4 594,32.4ZM507,11 506.6,12.2 504.4,12.7 502.5,14.5 503.3,15.8 504.3,15.5 505.4,14.7 507.3,15.2 508.9,14.6 508.9,12.3ZM504,16.8 505.1,17.3 504.4,18.4 505.5,18.8 507.1,17.1 507.8,16.1ZM625.6,17.9 624.6,19.5 626.1,20.8 626.6,19 629.4,18.2 628.4,17.9ZM487.3,260.8 486.1,259.5 485,260.2 483.8,261.1 483.2,262.3 481.8,262.8 480.7,262.3 478,261 477.9,259.4 474.7,258.2 473,258.3 471.6,258 472.2,257 471.8,255.5 472.1,254 473.4,252.2 474.2,250.7 474.4,249.5 473.4,248.8 472.8,247.6 468.4,245.1 467.2,245 464.3,244.5 463.1,245 461.4,244.4 460.3,243.5 459.5,244.1 459.5,243 458.3,242 456.9,241.8 455.4,242.6 454.3,244 455.3,245.3 457.1,244.8 457.3,246.2 456.4,245.7 455.4,246.1 453.7,246.6 452.6,245.8 450.9,245.8 449.4,246.9 446.6,247.1 445.1,246.3 444.3,247.2 442.9,247.4 441.8,247 442.6,246.3 440.8,246.8 439.7,247.5 439.7,248.6 438.6,248.6 438.5,249.8 435.8,250.2 434.7,249.6 432.2,248.4 431.9,249.5 430.8,250.1 430.1,251 432.1,251.3 431.3,253 430.2,254.8 428.4,256.6 427,257.7 426.6,258.9 425.6,259.7 423.1,260.6 423.2,262.5 422.7,263.8 421.4,265.8 420.3,266.4 417.9,268.6 417,271 416.9,272.2 418.2,273.5 417.6,274.8 417.4,276 415.3,276.7 415.3,278.5 416.4,278.1 417.7,278.3 420.5,276.1 419.4,274.5 420.3,273.2 422.4,272.4 423.7,271.5 425.8,271.4 428.2,272 428.5,273.1 429.2,275.5 428.4,277.3 428.4,278.4 429.9,278.9 429.6,280.3 431.8,281.6 432.2,282.9 433.1,283.8 434.5,284.1 436.6,283.3 437.8,283.4 440.1,282.3 442.3,282.1 443.1,283 445.3,283.3 446,282.3 447.8,281.4 448.4,279.4 449.8,278.6 450.1,277.1 449.2,275.8 451.1,274.6 451.9,273.6 452.8,272.9 453.1,271.9 454.4,271.5 455.1,272.3 454.8,275.3 456.2,276.8 457.6,278.7 458.8,279.3 460,279.3 461.3,279.9 460.3,281.8 461.9,282.6 462.6,284 462.4,285.2 464,285.3 465,283.6 464.2,283 464.3,281.6 464,280.5 464.9,280 465.2,278.8 466.6,277.6 467.6,276.3 468.4,274.1 468.2,272.2 468.2,270.7 469.3,270.4 470.2,271.1 471,270.4 471.1,273.2 472,274.3 474.8,275 475.3,273.9 477.7,273.3 478.7,273.2 479.6,274.8 480.5,275.7 481.9,276.3 481.7,274.6 482.3,272.5 480.7,271.9 480.4,270.8 480.5,269.7 481.4,268.1 483.1,267.6 483.8,268.8 484.7,269.3 487.1,269.6 487.3,267.7 486.3,267.3 486.3,266 486.9,264.8 486.7,263.8 487.3,262.4ZM496.7,515 496.8,513.3 497.4,512.2 496.2,511.2 496.3,510.2 493.5,508 493.5,506.5 491.9,506.5 490,504.9 489.3,503.1 488.3,501.8 487.6,498.9 487.9,495.7 488.8,493.1 492.8,491.5 496.4,484.1 498.1,482.6 496.8,479 496.8,477.6 494.4,478.3 494.2,479.3 491.7,481.7 489.4,482.1 488.3,484.8 487,485.4 485.7,485.3 484.4,483.4 483,483.8 484,482.8 485.6,482 482.9,478.8 482.8,477.7 483.6,476.8 482,475.9 484.4,475.5 481,473.6 479.7,474 478.1,473.6 477.1,474.4 478.8,474.7 478.1,476.1 476.4,474.7 477.8,473.4 477.7,472.2 475.9,471.8 472.8,472.6 471.3,473.5 469.5,474.2 467.4,474.3 466.5,475.2 464.6,476.1 462.8,478.5 461.2,479.9 457.6,480.7 458.3,483 454.6,484.2 455.4,485.3 454.9,486.8 450.7,489.8 452.7,491.1 453.7,491.9 453.7,493.7 452.9,496 453.1,498.2 452.4,500.6 451.9,505.2 452.1,506.9 453.2,509.1 453.4,511.6 452.6,514.5 452.6,515ZM805,386.8 804.5,386.6 802.2,388.2 786.7,386.3 785.1,388 785,389.7 784.1,390.7 784.4,391.8 788.2,394.3 788.1,395.6 790,396.7 794.7,396.2 796.4,396.9 798.9,396.7 793,398.2 791.9,397.4 790.7,398.3 788.5,398.7 783.8,399.2 780.7,401.2 782.7,403 785.1,402.8 786.4,403.9 785.4,404 784.8,405.3 780.4,404.5 778.2,405.4 773.6,404.5 767.1,405.3 768.5,403 764.2,401.6 762.9,402.5 764.7,404.8 766.1,404.9 764.2,406.5 759.2,406.3 756.7,404.5 756.6,403.1 753.5,403.5 751.9,404.8 747.8,404.5 744,408.7 742.5,409.1 742.3,411 741,413 739.2,413.2 738.2,417 738.5,421.1 737.1,424.5 737.8,425.3 740,425.1 743.3,423.9 751,422.8 750.9,424.7 748.8,425.9 746.7,429.2 745.7,429.4 747.5,429.6 747.8,431.1 750,433.4 748.7,434.9 748.9,436.5 749.9,437.3 752.7,436.7 753,437.9 751.3,438.8 750.4,439.4 751,440.5 749.1,440.8 747.5,441.5 748,442.7 748.7,444.3 749.4,445.3 750.2,446.2 749,445.5 751,447.8 752.4,447.2 754.6,447.6 753.4,448.6 752.2,448.3 748.7,449.5 747.2,447.9 746.7,448.9 747.2,450.2 745.4,448.2 746.3,447.1 746.1,446 744.1,443 742.6,442.5 741.6,443.4 742.5,446.7 744.2,447.9 743.2,448 743.6,449.3 742.1,449.8 741,450 739.7,451.2 741.7,452.4 742.7,453 744.3,453.4 745.5,455.1 746.2,452.9 748.2,452.6 750,456.6 751.6,456 754.3,457.7 755.8,457.7 756.4,459 755.8,460.4 756,463 752.2,464.7 755.3,466.3 754.8,469.1 755.6,470.5 755.1,471.5 757.3,471.7 758.5,470.3 758.4,471.3 759.9,472.2 759.4,473.9 760.8,473.4 761.9,473.4 761.4,474.3 760.4,475.2 761,476.6 759.4,477.4 758.1,476.1 756,476.7 755.7,478 756.2,480.2 757.3,479.1 758.4,478.8 761,480 764.5,479.5 767.8,478.6 769.8,479.1 773.3,478.6 771.9,479.7 771,480.7 768.7,480.7 768.9,482.2 768.9,483.6 766.4,483.5 764.2,484.2 762.3,483.7 761.8,484.6 759.2,484.8 758.6,485.8 758.5,486.8 759.6,487.1 760.9,486.3 762.7,486.9 763.5,484.8 766.7,485.1 769.9,483.8 770.1,484.8 767.5,486.2 768.5,486.7 769.4,487.2 768.5,488.1 767.3,488.1 768.6,489 771.7,485.6 772,484.5 772.1,482.8 772.4,483.9 774.3,484 774,482.6 775.2,482 775.8,483.8 777.8,483.4 778,486 779.9,486 781.5,487.4 782.4,486.9 783,484.9 785.5,486.8 784.7,487.7 784.2,489.3 785.8,489.2 786,490.6 786.1,492.4 789.6,496.3 790.6,495.5 794,497 794.8,498.7 795.5,497.8 796.5,498.3 797.3,497.3 800.8,495.7 801.8,496.1 802.5,494.8 805,495.2ZM765,369.5 765,370.6 763,370.1 760.7,371.6 756.4,367.4 754.8,368.1 752.8,367.6 751,369.5 749.1,370.1 745.7,370.1 744.7,371.2 744.4,373.3 741.3,374 741.3,375.7 743.6,376.5 745.2,378.4 746.1,383.5 744.6,383.7 742.6,385.5 741.1,386 741.2,389.8 742,390.7 741.3,391.6 740.9,393.4 739.6,393.6 737.8,397 736.5,397.2 736.9,398.9 737.5,400.1 744.1,400.2 748.6,398.9 749.3,400.2 746.9,402.1 745,402.4 739.5,406.1 740.4,408.3 738.5,412.2 739.7,412 742,410 741.5,409 745.6,405.8 746.9,403.4 751.8,401 752.8,399.9 754.8,399.5 756.6,397.9 758.8,395.1 760.4,391.6 763.8,391.1 767.1,392 768.2,390.5 770.6,389.5 775,390.5 776.7,391.6 777,390.6 776.4,389.5 778,392.1 781.2,392.2 783.9,391.2 785.1,388.5 785.7,386.2 782.5,385.5 771.7,380 769.6,377.6 767.6,373.3 767.6,371.9 768.7,371.8 768.3,370ZM735.4,409.9 735.6,408.5 732.1,408.8 730.6,410.6 732.3,411.3 735.8,410.4ZM760.4,399.3 761.7,400.7 763.7,399.7 762.5,399ZM735.6,417.1 737.2,418.1 737.3,417ZM805,162.5 802.4,160.8 798.2,161.2 797.3,161.9 794.2,160.6 792.1,161.8 791.5,162.9 789.1,163.3 787.6,161.4 787.6,160 786.6,158.1 785,157.5 783.7,158.9 780.8,159.7 779.7,162.6 778.2,161.5 777.7,159.2 775.4,158.8 773.3,159.8 771.4,157.1 769.1,159.1 767.3,159.1 765.3,157.9 764.7,160 763.4,161.2 763.1,158.4 759.6,157.7 756.3,158.5 756.4,157.1 755,156.8 754.8,155 749.7,154.9 746.7,153.8 743.1,153.7 742.5,152.7 738.8,152.5 737.3,151.6 732.3,151 725.6,151.1 722.2,150.5 715.6,152 710.3,152 709,153.2 707.9,155.6 703.7,158.5 700,157.2 697.9,157.7 698.1,159.7 698.6,160.8 699.2,162.5 698.2,164.7 701.8,168.1 702.6,171.2 703.7,172.8 706.3,174.6 703.3,175.6 704.4,176.5 705.3,177.7 705.7,181.5 704.2,182.6 703.7,184.5 698.9,185.3 698.3,186.5 689.6,194.3 682.7,202.9 683.5,207 683.8,209.4 682.9,211.9 685.5,213.3 685.9,215.2 680.6,213.8 680.3,215.6 679.2,216 677.9,218.6 677,222.4 674.2,224.9 674.1,228.5 676.4,228.5 676.1,229.5 677.7,232.1 679.7,232.1 681.7,235.3 683.9,234.8 684.8,235.4 685.7,236.4 685.3,237.9 686.7,238.3 686.8,237.3 688.1,237.8 689,237.2 690.2,235.2 695.4,238 697,237.3 700.5,237.7 701.7,238.9 704.1,238.3 707.7,239.7 710.5,238.5 712.7,238.6 714.1,239.4 714.9,240.9 716.9,241.9 718.4,243.8 721.3,243.1 724.2,239.6 738.8,237.6 740.3,235.3 740.8,232.7 745.4,231.9 746.9,230.1 748.4,231.1 748.4,229.3 749.3,228.8 751.1,229.7 752.5,229.5 755.3,229.5 757.5,227.8 758.4,228.4 761.3,226.7 762,227.5 764.6,227.7 766.8,229.9 769.2,230.5 769.5,232.2 770.9,231.7 771.5,232.8 773.7,232.1 773.8,233.2 773.1,234.4 774.6,233.6 775.7,236 776.3,234.1 780.8,234.9 781.3,236.9 783.2,238.8 786,237.9 786.8,239.8 787.8,240.2 786.8,242 787.8,242.8 785.9,247.7 786.5,249.5 787.7,249.6 790.6,253.2 791.7,252 792.9,252.3 793.3,253.7 792.7,256.4 791.6,256.9 792.3,258.1 793.1,257.4 792.9,260.6 798.8,263.6 799.2,268.7 798.4,269.7 800,270.5 801.2,272.1 801.3,273.2 798.7,273.2 797.2,273.9 795.4,271 795.2,272 793.9,273.4 791.7,272.1 791.8,270.9 790,272.2 788.9,271 788.5,272.7 787.2,273.5 786.9,269.6 783.1,271.4 782.7,272.5 782.9,275.7 784.2,277.4 783,279.4 783.3,281.4 779.8,282.4 779.8,285 778.7,285.5 777.2,286.6 777,287.6 775.6,288.9 776.6,290.6 776,292.2 772.3,291.9 771.2,293.2 772.6,294.1 773.3,296.3 779.4,298.4 780.8,298 780.6,296.3 782.9,297.3 783.6,296.3 787.6,294.1 790.9,293.9 794.4,295.8 794.8,298.7 795.7,298.2 796.1,296.3 795.6,294.2 795.7,292.9 794.3,293.7 795.3,290.8 794.4,291.4 793.4,291.1 793.6,288.2 794.2,285.2 795.1,286.2 794.9,288.1 795.7,289.9 797.8,288.7 796.8,287.9 798.2,286.6 798.9,287.5 798.8,285.5 799.9,284.8 801.5,285.5 802,283.8 802.2,285.4 805,282.6ZM795.7,290.4 798.5,288.7 802,285.6 798.7,288.2ZM280.3,155.1 281.9,154.4 279.1,156.9 276.9,160.1 272.4,163 272.1,164.3 272,166.3 265.8,167.3 259.7,165.9 252.3,167.2 252.7,169.7 250.6,171.5 247.6,171.1 247.2,175.6 244,178.7 243.3,180.3 241.3,180.4 242.5,182.1 241.1,182 240.8,181 239.7,181.6 239.2,184 237.5,184.6 237.6,185.7 235,187.8 233.8,188.1 233,189.1 231.8,188.6 229,189.8 228.7,192.3 231,192.1 231.3,190.9 232.4,190.5 235.1,191.6 236.9,194.3 239.1,192.1 238,191.3 239.3,190.2 239.2,189.1 240,190.2 240.8,189 243.2,188.3 243.8,186.3 244.9,185.9 248.1,186.2 250.6,185.2 252.9,186.3 252.3,185.2 251.4,184.7 252.2,183.8 253.4,183.3 252.9,184.2 254.3,185.2 255.1,186.8 256.6,186.3 259.4,188.7 261.4,188.5 261.9,186.5 262.9,185.6 264.2,184.5 263.1,183.9 264.2,183.3 263.9,181.9 265.1,180 264.6,178.5 265.3,179.6 267.8,178.6 274.2,177.3 276.9,178.2 280.3,180.4 280.8,181.8 280.6,180 281.6,179.2 288.6,180.2 289.1,179.2 287.4,177.7 289,178.2 290.3,177.4 292.9,177.1 295,177.6 295.6,176.7 298.9,175.8 296.5,173.2 301.6,176.2 301.4,174.8 302.9,174.8 302.4,175.9 303.7,174.8 305,174.9 306.2,175.6 305.5,176.4 307.4,177.3 307.9,176.3 315.7,175.1 324.3,177 325.8,175.4 330,174.5 332.2,172.9 335.7,173.2 335.5,171.8 337.1,170 342.1,168.1 342.6,166.5 342,164.2 343.2,163 335.6,163.7 332.2,163.4 331.6,162.2 328.9,162.3 331.6,161.6 328.6,160.6 326.2,161.4 327.3,160.3 332.3,159.8 334.8,158.5 335.2,156.5 334.9,155 332.2,156.2 331.2,155.6 334,155 335.7,152.8 337,154.4 338.7,154 340.4,152.8 339.2,152.1 340.5,150.6 337.1,150.4 340.4,150.3 338.5,148.8 340.2,149.5 341.3,150.7 343.6,148.2 345.3,147.6 346.1,145 346.1,143.5 348.3,138.7 348,135.7 347.2,133.3 346.3,132.3 340.4,129 335.5,128 331,127.7 329.1,128.1 327.8,128.9 326.2,132.5 325.2,131.7 324,131.9 321.7,129.8 320.2,129.9 322.6,127.2 325.3,125.5 325.7,124.2 325.5,122.4 323.5,118.2 322.4,116.9 317,113.8 315.5,111.8 311.5,112.5 310.1,111.7 308.4,112 309.8,111.3 311.3,111.8 315.8,111.2 318.5,113.5 320.6,113.2 321.9,113.8 321.8,115 322.1,113.3 317.6,107.6 316.5,104.9 317.4,103.6 318.8,102.9 316.3,101.9 315.6,100.6 314.1,99.9 312.8,97.2 311,94.9 301.8,91.2 300.7,91.6 300.9,90.2 299.6,88.9 298.2,84.2 295.7,79.9 294.9,77.2 294.6,72.8 293.9,71.6 293.9,70.5 291.7,69.9 285.8,63.3 283.1,62.8 279.9,61.2 278.7,61.3 277.8,60.1 274.8,60.1 274.3,61.2 273,62.1 270.8,62.6 266.7,61.5 261.5,61.2 258.6,59.1 261.3,60.3 266.5,60.8 269.4,60 270,58.7 272.6,56.9 275.5,57.2 277.6,56.4 278.8,55.3 277.5,54.3 275.2,53.8 275.2,52 273.8,51.3 268.3,53.6 266.8,53.3 268.2,53.3 271,51.5 276.4,51.1 279.8,48.4 281.2,44.9 282.9,43.8 285,41.3 285,39.7 287.2,36.8 286.9,35.6 288.3,32.4 291.9,29 290.7,25.9 288,23.9 281.1,24.7 273.3,23.9 271.4,24.7 265.5,23.5 264.1,23.7 263.4,24.8 262.2,24.7 258.6,26.4 254.7,26.5 252.9,28.6 252.7,27.6 254.3,26.7 255.9,24.2 254.4,24.9 252.8,24.6 249.2,26.7 251.3,24.4 253.3,24.2 255.3,23.2 256.2,24.1 259.5,20.6 257.4,21.6 256.3,20.9 255.4,21.4 252.7,20.5 251.1,20.7 249.7,19.4 251.2,20.4 255.9,20.3 254.7,18.2 256,18.8 258.4,17.3 259.1,16.3 263.8,13.7 265.8,11.6 268.5,10.7 269.9,9.3 271.2,7.1 270.1,6.8 271.7,3.3 266.5,3.1 265.4,3 266.4,3.7 262.4,3.6 257.7,4.9 255.9,4.8 254.7,5 252.5,5.3 250.5,5.5 248.1,7.5 249.2,5.4 246.6,4.8 246.2,5.9 243.8,7.5 245.4,5.2 243.6,4 242.9,5.9 242.6,4.1 240.2,3.6 239.6,5.4 238.3,6.3 240.1,7.8 238.3,7.8 239.7,8.9 237.7,8.3 237.6,9.6 239.2,11.7 241.2,11.6 237.9,11.4 235.3,12.1 233.7,11.7 234.8,12.9 236.1,14.1 235.6,15.5 232.8,15.6 233.2,16.7 236.7,18.3 238.4,20.2 238.9,21.1 234.1,18.7 236.4,20.8 233.4,19.4 232.7,20.6 231.1,19.9 230.2,19 230.6,21.1 230,22 229.2,20.5 227.6,20.3 227.1,23 229.2,23.8 227.3,24.1 227.1,25.3 229.4,27.4 230.6,27.1 231.8,27.5 229.5,27.7 226.6,26.7 226,28.5 227,29.7 227.1,31.6 228.7,31.5 230.1,30.2 229.8,31.2 231,31.4 232.8,30.1 232,31.2 229.5,31.6 228.3,32.8 230.8,33.3 232.9,32.4 232,33.3 233.5,34.3 230.8,33.5 229.7,34.3 229.1,35.9 231.3,37.1 233.6,37.1 231.1,37.2 229.7,36.6 228.5,36.8 227.6,37.7 228.8,38.4 229.9,39.6 231.6,39.3 229.5,39.9 227.9,38.8 226.7,39.5 225.9,41.1 228.2,41.7 227.5,42.5 229.4,42.2 226.4,43.2 227.9,44.1 225.8,44.1 226.4,45 224.6,44.1 220.3,45.4 221.4,46.5 222.4,46.1 225.6,46.6 228,45.7 231.3,46.1 227.8,46 226.1,46.9 225.1,47 223.9,47.3 226.3,49.3 227.3,49.5 229.2,50.5 238.1,43.4 236.2,45.6 237.4,46.1 240.1,45.6 234.9,46.9 233.4,49.4 236.1,49 234.3,50 233.2,49.6 232.5,50.9 233.4,50.3 234,51.3 236.8,51.2 239,49 236.7,51.6 232.7,51.7 231.4,53.5 232.8,53.5 230.8,54.2 230.5,55.9 232.1,55.7 231.1,56.3 230.3,58.3 231.8,57.3 231.1,58.5 231.5,59.5 228.7,62.7 230,60.9 228.9,63.2 230.9,62.8 229.2,64.8 229.4,65.9 230.4,66.6 232.7,64.8 229.1,68.6 228.4,71 228.5,73.5 227.3,74.6 227.5,76.5 230.1,76.6 231.6,75.5 230.6,74 231.8,72.8 232.2,70.9 232.2,69.2 233.1,67.5 234.9,66.2 233.5,64.3 232.7,62.4 232.9,60.8 234.1,61.2 238.3,57.6 239,56.4 241.3,55.3 239.3,56.6 238.3,58.1 236.7,58.8 234.6,61.5 234.6,63.5 235.2,64.6 236.8,65.1 236.1,63.8 237.1,62.1 238.6,63.6 238,61.2 239.3,63.9 240.3,64.2 241.4,62.2 241.8,59.6 241.3,57.7 241.9,58.8 243.9,56.8 242.2,59.9 242.4,61.7 243.5,61.6 242.6,60.3 243.5,61 245.2,62.2 248.3,63 243.2,62.3 241.8,63.2 242.2,66.7 241.3,67.8 243,69 244.9,70.1 245,71.4 246.1,72.5 242.7,76.1 242.1,78.5 239.9,80.3 239.2,82.8 240.1,85.2 239,84.9 238.9,83.7 238.2,82.7 237.3,83.2 237.5,86.1 240.7,89.4 240.7,90.9 242.3,91.5 242.1,90.2 240.7,87.7 242.3,86.3 246.4,88.4 248,90 249.9,90.4 250.5,87.9 249.3,86.8 249.6,85.4 251.7,86.9 252.8,86.3 254,88.4 255,87.1 255.1,88.2 258.8,87.2 258.9,85.9 262.7,86 262.9,83.5 271.6,83.9 270.5,84.4 271.6,84.4 270,84.9 267.6,84.7 265.8,86 265,88.7 263.9,89.5 261.9,94.1 265.4,97.9 265.5,99.3 267.1,101.2 268.3,100.9 268.7,99.6 268.6,101.4 268.1,102.9 269.7,104 271,101.8 271.2,100.5 272,101.9 273,102 275.3,99.9 274.3,101.1 275.3,102.7 273.3,104.7 274.7,105 274.3,106.1 271.1,107.5 271.2,110.5 272.2,111.2 273.6,111.2 271.6,113 270.4,115.1 273.2,119.7 275.2,120.3 276.8,119.7 275.6,120.8 273.9,121.1 272.8,120.3 271.8,118.2 269,118.8 270.6,121.4 266.7,119.7 262.4,121 260.5,121.1 258,120 258.7,121 253.2,122.6 250.9,125.2 250.3,126.8 246.5,129 243.8,132 246.5,131.4 247.7,132 248.3,130.7 249.5,129.8 254.8,129 253.9,129.8 254.1,131.1 255.2,133.5 256.2,133.3 255.1,134 254,136.1 255.2,137.5 256.8,137.3 255.1,137.8 254.2,141.4 252.8,143.3 250.9,144.6 248,146.4 245.8,146.4 245.2,147.3 242.6,148.3 238.9,148.8 238.1,150.3 235.2,151.4 235,152.4 238,152.6 238.2,154.3 236,155.3 237.1,156.2 241.4,155.6 241.6,154.6 242.8,153.9 241.9,154.6 242.5,155.7 238.1,156.5 240.9,158.3 242.2,157.2 244.6,157.1 245.7,155.3 248.6,155.2 249.6,154.6 251,155.3 249.9,155.4 251,156.5 254.9,156.5 252.5,157.7 251.4,157.8 251.4,159.2 255.6,159.2 256.4,157.9 258.5,157.7 259.7,159 260.2,160.6 261.4,160.9 263.4,162.6 269,162.6 269.2,161.4 272.4,159 274.3,159.4 277.4,157.8ZM201.5,83.3 200.7,86.4 199.3,88 199.3,89.1 197.6,89 195.7,89.9 194.5,89.3 193.1,90.1 194.5,91.5 196.6,91.7 193.8,93.7 192,93.5 190.8,94.7 189.2,95.2 192.8,98.8 193.9,99.1 194.3,100.8 196.7,101 198.3,102.3 200,102.7 201.4,102.2 203,102.9 203.3,101.8 205.6,100.5 204.7,99 204.9,98 207.7,96.3 209.9,97.9 210.3,99 211.4,100.9 213.8,101.7 213.2,103.9 218,104 218.3,103 221,103.4 222.7,104.6 225.7,103.1 226.2,100.3 228.2,99.9 229.5,100.3 231.2,98.8 231.2,97.4 228.7,97.7 230,95.7 229.8,94.5 228.5,93.6 231.1,94.1 231.3,95.3 230.8,96.5 231.7,98 233.1,95.3 232.3,92.9 230.8,90.4 228,90.4 225.5,92.1 225.7,90.6 228.3,89.4 229,88 228,86.5 228.5,88.2 227.2,87.3 225.8,84.7 224.2,83.8 224.5,82.4 223,81.8 223.4,79.7 222.4,78.7 216.4,77.9 211.9,79.5 208.6,79.1 208.4,80.4 207.1,82.3 203.9,82.3ZM210,22.3 210.4,21.1 211.5,21.5 211.1,20 213.4,20 212.9,19.1 211.8,17.3 213,16.1 214.5,16.1 213.3,16.4 212.7,17.3 213.4,19 214.8,19.2 215.9,18.8 216.7,17.9 215.3,17 217.2,17.3 218.4,16.5 217.5,15 214.1,15.5 218,14.3 217.6,12.8 220.3,13.4 221.4,12.6 219.7,12.6 218.1,12.2 221.3,9.8 221.3,8.2 220.4,6.4 215.1,9.3 212.5,9.9 210.9,11.1 211.5,12.3 212.7,13.2 211.2,13 210.1,13.2 210.2,15 209,12.8 207.5,12 207.7,13.2 206.2,13.4 206,14.4 206.8,16 209,16.3 206.2,17.6 210.6,18.8 208.6,19.7 209.4,20.3 208.2,20.4 206.7,21.5 208.3,23.2ZM214.8,30.9 216.4,30.6 216.6,31.8 218.8,32.6 217.3,32 216.3,32.5 217.5,34.1 218.5,35.3 219.6,35 218.9,35.9 221.4,35 222.6,36.6 223.6,35.1 226.5,35.3 224.2,36.8 223.6,38 225,38.5 227.2,36.7 227.5,35.7 228.9,35.2 229.6,33.6 227.7,33.3 225.6,34.1 223.9,33.1 222.8,33.3 221.5,32.7 222.4,32.1 222,30.4 221,30.7 221.9,28.9 221.5,26.4 219,23.9 217.3,25.2 217.6,26.2 217.8,27.3 219,29.2 217.6,27.9 216.9,28.7 213.8,26 213.5,27.3 215,28.3 213.9,28.4 214.3,29.6 212.5,28.1 212.4,29.4 212.9,31.4 215,31.8ZM229.6,51.5 227.3,50 224.6,49.8 223.1,47.3 221.6,47.1 220.3,48 218.8,48.1 218.6,49.3 221.2,50 222,51 223.7,50.3 222,51.5 220.8,53 223.7,53 220,54.1 219,53.8 218.1,54.3 218.8,55.3 222.9,55 226,53.5 227.1,54.4 228.8,53.4 227.5,53.3 228.1,52.3 229.5,52.6ZM252.8,120.8 251.6,118.6 249.2,118 246.9,118.8 246.9,121.4 248.1,123.4 249.8,123.4 249.5,124.5 252.4,123.4 255.3,120.7ZM222.4,65.8 221.8,62.7 219.2,64.3 219,65.4 218.7,63.8 216.9,64.7 216.3,66 215.9,67.5 216.6,68.6 218.7,66.2 220,66.3 218.8,67.7 220.1,68.9 218.9,69.6 219.4,70.7 220.6,69.6 223.1,68.9 223.5,67.4ZM238.1,71.9 238.5,70.9 237.7,69 236.8,67.9 235.2,67.5 233.7,69.2 233.8,70.4 234.5,71.3 234.5,72.8 238.1,73.7 238.5,72.4ZM298.9,176.4 297.6,177.5 295.9,177.8 294.9,178.9 296.2,178.7 299.5,180.6 301.3,180.1 301.5,179.1 303,178.3ZM225.2,60.2 224.1,61.7 225.8,61.9 222.8,63.2 223,65.6 224.6,65.7 224.9,64.5 225.8,63.9 229,58.7 227.2,58.9ZM205,25 203.6,24.8 201.6,25.4 200.4,24.8 199.3,26.4 202.9,27.3 205.5,28.2 203,27.3 206,26.8 204.5,25.5 206.4,26 205.9,25ZM202.1,31.6 204.4,31.9 202.4,30.4 201.2,30.9 201.8,32.5 200.7,34.2 201.7,36.6 204.5,36.9 202.5,36.1 203.8,35.9 203.7,34.6 202.4,34.1 203.9,34.2 204.9,32.7ZM269.2,-0.6 268.1,-2.3 266.4,-3 265.1,-2.1 267.2,0.3 269.9,-0.3 268,-0ZM239.6,65.7 238.7,64 237.3,63.1 238.1,66.2 239.7,67.5ZM216.7,39.3 218.5,40.7 219.6,40.4 220.1,39.2 218.8,38.1ZM332.3,161.5 331.7,162.3 332.7,163.2 335,163.2ZM208.2,50.3 208.6,51.3 209.9,51.6 212.3,49.7 210.9,49.6ZM202.1,28.6 201.5,29.6 202.9,30.4 204.7,30.2 203.8,29.5 204.8,29.2 203.8,28.8ZM200.8,38.1 199.6,39.2 199.1,40.4 200.9,40.6 202,39.8ZM215.1,46.8 212.8,48.5 214.1,48.8 216.7,46.5ZM223.1,32.2 224.2,31.8 223.7,30.2 224.1,28.2 222.9,29.8 223,31.8ZM271.4,-0.6 272.5,-0.6 273,1.3 273.3,-0.3ZM219.7,60.6 221.2,60.4 221.9,58.9 220.7,59.1ZM246,120.3 244.9,120.6 247,122.1ZM270.6,122.2 266.7,119.7 262.4,121 260.5,121.1 259.7,120.4 258.5,120.1 256.4,121.6 254.9,122.4 253.6,122.4 252.2,123.8 251.1,124.7 250.5,126.1 249.2,127.3 247.6,128.6 246.5,129 244.2,131.1 244,132.2 245.6,131.8 247.7,132 248.4,130.8 249.5,129.8 250.6,129.8 252.3,129.2 253.7,129.3 254.8,129 253.9,129.8 254.1,131.1 254,132.3 255.2,133.5 256.2,133.3 255.1,134 254.3,135 254,136.1 255.2,137.5 256.4,137.1 255.7,137.9 254.7,139.4 254.2,141.4 252.8,143.3 250.9,144.6 249.8,144.9 249,145.7 248,146.4 245.8,146.4 245.2,147.3 243.6,148 242.6,148.3 241.3,148.8 239.6,148.8 238.6,149.4 238.1,150.3 236.9,150.6 235.4,151.2 235.2,152.3 236.4,152.1 237.7,152.5 238.2,154.3 237.2,154.7 236,155.3 237.1,155.9 240.2,155.8 241.4,155.6 241.5,154.4 242.8,153.9 241.9,154.6 242.5,155.7 240.2,156.3 238.2,156.3 239.2,156.9 240.9,158.3 242.2,157.2 243.9,157.2 244.9,156.2 245.7,155.3 246.8,155.1 248.6,155.2 249.6,154.6 251,155.3 249.9,155.4 251,156.5 252.8,156.3 254.3,156.8 252.5,157.7 251.4,157.8 251.2,158.9 252.8,159.5 254,158.9 255.3,158.9 256.4,159 256.2,158 258.3,157.7 259.7,159 260.1,160.2 260.9,161 262.3,161.6 263.1,162.5 267.4,163 268.5,162.5 269.4,161.9 269.9,160.8 271.7,159.7 272.9,159.5 274.3,159.4 276.9,158.3 277.1,156.8 277.1,155.5 277.1,154.4 277.6,153.3 276.2,152.9 274,151 273,151.4 271.2,149.8 270.6,148.3 270.2,147.2 270.8,146 271.2,144.3 272.7,143.6 272.1,142.6 270.9,141.8 268.8,140.3 269,139.1 270.3,138.5 271.6,138.4 272.4,137.5 270.6,137.8 270,136.9 271,135.4 271.6,134.3 272.4,133.6 271.1,132.5 269.8,131.9 270,130.6 270.7,129.2 272.1,128.4 273.2,128.9 274.4,128.7 275.5,129.6 276.5,129 274.9,127.6 274.1,125.9 272.7,124.2 273.2,123.2 271.7,122 270.6,121.7ZM254,120.4 252.8,120.8 252.2,119.9 251.6,118.6 249.2,118 246.9,118.8 246.9,121.4 248,122.8 248.8,123.9 249.8,123.4 249.4,124.4 250.5,124.5 252.4,123.4 254.4,121.9 255.3,120.7ZM246.6,120.8 245.3,120.3 245.9,121.2 247,122.1Z", "M582,371.5 585.3,375.7 585.6,377.9 583.3,380.9 584.6,385.6 583.9,388 586.1,391.1 590.9,391.8 597.1,401 603.7,403.7 606.6,399.6 609.3,397.3 618,394.5 619.7,395 623.7,401.8 626.5,403.8 627.3,406.4 626.4,408.2 628.6,417.2 629.1,421.7 631,423.9 635,425.7 642.7,422.5 644.1,423.3 643.3,425.3 644.1,426 651.3,427 653.7,430.3 654.9,443.8 657.2,446 659.6,441.9 661,440.9 666.6,441 670.3,443.1 677.4,441.1 683.7,446.3 685.5,450.4 686.7,450.9 687.1,449 690.3,450.3 690.5,451.9 687.3,455.9 685.5,464 689.1,464.1 691.1,471.2 686.2,475 685.6,477 686.4,480.2 690.5,482.6 695.5,481.8 705.9,484.8 707.9,484.4 720.6,478.8 721.6,475.9 722.2,468.7 729.3,461.4 731.1,460.5 731.3,462.1 734.2,461.9 734.8,462.8 734.2,468.7 733,468 731.8,470.8 731.8,473.8 728.9,482.1 729.8,483.5 733,484.8 734,486.8 733.9,489 732.3,493.2 733.2,495.4 733.2,499.4 735.5,500.5 741.3,499.1 744.9,502.3 748.6,503.8 754.4,510.8 760.3,510.4 762.9,513.4 763.4,514.9 763.4,515 801.5,515 801.3,513.9 799,512.9 799.8,509.4 799.3,507.9 796.3,507.1 796.1,504.8 794.5,501.7 791.2,498.8 790.7,496.1 791.8,494.7 791.5,492.4 793.2,492.7 790.4,490.1 793.6,483.2 796.9,479.9 796.2,477.4 798.4,475.6 798.5,472.6 800.2,470.5 800.8,467.3 805,464.2 805,398 795.5,397.9 792.8,395.7 791.2,397.7 789.9,397.7 788.6,396.9 789.4,393.2 785.5,391.2 784.4,389.6 784.3,387.2 789,381.8 790.9,380.9 793.6,375.9 790.9,375.9 794.5,369.1 793.6,367.9 794.1,365.5 795.9,365.1 796.8,362.9 796.3,361.3 799,360.7 797.5,359 798.7,356.9 797.9,355.1 794.7,355.5 791.4,352.1 786.7,352.6 784.5,350.7 780.7,349.6 779.2,348.3 778.5,343.8 775.7,341.2 774.4,341.1 768.9,344.1 757.4,344.1 757.4,340.4 756.2,339 751.3,338.4 750,334.4 747.7,331.9 747.5,328.6 748.5,325.1 747.2,322.6 745,321 744,321.4 740.4,328 737.3,330 727.5,327.8 728.6,326.4 731.5,327.7 731,325.9 731.6,321.1 728.6,319.1 725.4,320.1 720.4,326.4 718.8,327.3 712.9,327.1 711.7,326.1 712.4,322 711.9,321.1 705.5,322.6 702.1,324.6 702.9,325.5 702.3,328.1 704.7,332 704.3,333.8 700,334.3 694.4,332.5 695.9,334.5 696.3,338.8 699,340.2 697.5,342.9 697.5,341.5 697.2,340.2 694.1,336.8 693.1,333.8 691.8,332.6 690.9,336.5 688.4,340.1 672.4,349.8 664.6,349.9 662.7,348.3 662.4,344.6 651.5,340.9 645.1,341.8 644.4,342.6 644.3,346.2 641.2,346.6 637.1,345.4 635.4,343.7 634.5,341 634.8,335.9 634.2,331.9 619.5,336.6 579.7,362.3ZM249.4,292.8 255.9,289.7 255.5,292.1 250.5,294.6 244.5,301.7 235.3,317.2 228.5,320.4 220.4,329.8 216.8,330.9 217.8,332 215.7,337.5 213.7,337.4 215.2,346.9 213.7,351.2 213.3,348.3 189.8,351.9 186.6,349.3 164.4,345.3 134.1,351.2 135,355.5 132.3,355.5 135.5,363.5 126.9,371.9 114.5,370 114.7,374.5 112.6,382.4 112.9,391.7 111.1,395.5 105.8,402.2 99.6,406.6 99.8,409.3 96.9,414.5 88.4,415.2 88.3,418.8 93.4,423.1 87.6,422.5 86.7,418 82.1,420.6 79.9,432.1 73,435.3 73.3,440.5 62.4,450.7 57.6,452.2 54.3,457 49.5,454.4 38,460.4 36.4,463.5 36.7,472.1 46,471.2 47.9,468.9 47.5,465.6 51.9,463.8 63.1,469.1 66.5,474.6 67,478.3 70.6,481.9 73.6,476.4 76.7,476.1 79.4,471.1 78.5,468.1 74.9,467.4 80.4,462.3 78.9,460.9 79.7,456.8 81.9,457.2 83.1,462.3 86.7,456.5 93.1,452.7 96.4,453.2 99.4,445.6 98.8,443.5 103.4,441.2 104.8,444.2 116.5,442.8 126.9,438.3 132.6,439.9 136.4,443.5 137.3,439.9 134.1,438.3 136.4,437.6 130.1,435.5 134.1,435.5 134.9,433.5 133.7,431.2 135.9,428.9 138.6,428.9 136.6,433.3 137.9,437 142.3,438.3 142.1,441.9 145.6,445.8 151.8,443.5 163.1,455.1 171.6,454.2 173.5,444.5 177.1,442.2 177.5,439.9 180.4,440.5 183.1,434.7 178.5,431.8 183.1,428.9 181.8,422.4 186.6,412.9 184.6,405.6 187.4,410.9 190.9,412.2 195.7,410 198,406.1 224.1,399.8 235.5,404.1 249.3,415.1 251.3,421.6 252.9,418.5 250.4,415.6 250.8,413.3 252.4,410 254.9,409.1 276.9,414.4 283.5,413.8 285.7,409.3 284.3,408.5 284.3,405.8 281,405.4 278.8,402 275.7,403.5 278.6,399.2 279.7,401.3 284.6,402 285.2,404.4 290.6,400.5 296.2,401.3 301.5,399.2 310.2,401.4 312.6,396.9 326.3,392.8 325.9,390 316.4,380.3 337.2,394.8 338.9,394 339,390.8 336.3,388.1 342.6,388.1 340.4,393.3 341.7,394.8 343.5,394.6 345.8,388.1 351.2,388.2 352.5,389 351.9,390.4 356.2,392 353.4,394.1 353.5,395.8 361.1,400.2 363.2,395.2 386.9,392.6 395.4,389.5 431.1,398.4 437.3,390.8 454.4,386.5 463.5,378.9 477.9,380.3 477,373.4 483.6,364.8 491.9,362.8 504.5,355.5 506.5,348.1 504.1,337 507.2,336.3 508.8,331 485.9,332.1 477.7,334.6 463.6,333 461.1,327.2 459.4,328.1 460.3,330.9 451.9,330.2 449.8,327.9 455.5,324.5 460.9,324.2 459.1,321 448.5,319.4 438.6,323.6 441.4,322.1 443.3,318 450.8,317.8 456.2,314.8 464.1,315.6 474.2,309.3 476,306.2 473.3,305.5 476,299.7 474.6,292.7 463.4,298.1 459.3,295.3 470.9,292.4 471.7,288.7 476.7,285.3 477.9,282.1 483.5,289.5 490.3,287.9 497.4,282 498.1,278.1 496.6,280 492.4,278.5 497.8,271.2 483.8,270.6 497.3,269.7 497.1,267.5 489.6,262.5 496.6,266.2 501.1,272 510.4,259.7 517.6,257 520.8,244.4 520.8,237 524.3,231.1 530.1,214.1 528.6,209.1 528.5,199.4 525.2,188.1 521.7,183.3 497.4,167.1 477,162.4 480.1,163.8 477.1,165.2 458.4,161.1 450.8,162.9 445.3,166.7 442.2,176.5 438.2,181.8 438.6,184.2 434.7,180.5 429.5,181.2 424.5,174.2 420.2,171.4 413.9,171.7 423.8,158.6 435,150.5 436.8,144.1 435.8,135.6 427.7,115.1 424.8,113.2 423.2,109.1 400.7,93.9 394.8,84.7 378.2,87.7 372.3,84.1 367.5,86.8 365.3,85.3 371.2,82 377.3,84.4 396,81.7 407.1,92.7 415.5,91.1 421.1,94.1 422.2,94.8 420.5,99.9 421.8,98.9 423,94.9 422,91.4 403.2,64.3 398.7,51.2 402.4,44.8 408.2,41.7 397.8,36.6 394.9,30.5 388.8,27.3 383.6,14.1 378.9,9.1 378.7,6.2 376,3 362.7,-5 175,-5 173.4,-0.8 187.9,17.2 188.3,24.1 194.9,33.2 199.9,32.1 200,27.4 201.5,25.7 201,34.5 198.8,35.2 199.8,36.7 199.3,41.7 205.6,46.8 205.6,43 211.2,36.4 212,30.1 214.2,31.1 215.3,36.6 219.2,37.2 228.7,27.2 227.7,31.1 224.8,33 228.7,40.4 220.6,50 222.1,53.4 226.4,51.9 223.8,55.8 224.6,57 222.5,59.3 214,60.8 211.4,63.6 212,78 216.2,81.6 221.9,81.7 213.7,90.4 208.5,100.5 216.5,117.9 220.2,122.5 228.4,125.6 235,122.3 232.2,123.7 231.8,126.7 230,127.8 223.1,129.1 218.3,125.3 212.8,113.6 202.9,117.9 209.6,132.1 213.9,133.4 220.6,139.6 220.9,141.6 218,144.3 222,148.8 227.2,160.8 233.2,163.2 233.9,167.4 229.8,170.1 224.9,166.1 215.7,164.6 206.8,171.8 207.1,175 205.2,177.6 206,181.2 217.8,188.1 214.3,190.6 212.8,196.8 207.1,204 207.6,209.5 214.2,205.4 216.8,208.1 213.6,212.6 202.7,215.9 201,219.2 202.1,221.8 210.5,228.8 218,229.5 215.3,234.2 218.1,237.6 211.8,240.9 208.1,247.3 210.2,249.4 207,251.9 208.5,253.7 207.1,257.9 217.8,275 223.5,273.1 232.7,282.6 238.5,284.5 236.3,289.8 237.5,300.4 236.1,301.4 237.3,306.2ZM326.1,395.8 320.7,401.1 319.1,401.3 319.5,399.8 313.8,402.6 309.6,407.9 315.1,406.7 328.8,415.8 336.1,413.7 336.9,408.6 343.1,405 341.7,402ZM463.8,324.1 461.6,327.9 465.7,332.3 475,332.3 473.3,327.9ZM540,371.9 517.5,385.5 519.2,393.9 516.4,405.7 519.5,419.5 517.4,421.1 515.8,434.7 519.5,438.3 515.6,440.6 515,448.1 523.6,457.1 513.6,454.8 509.3,464.5 493.8,479.8 452.6,492.8 428.8,506.3 424.5,510.2 422.7,515 331.4,515 329.8,509.8 320.2,508.1 307.1,514.7 285.5,506.9 284.8,511.7 289.8,513.4 290.5,515 762.9,515 762.9,513.4 760.3,510.4 754.4,510.8 741.3,499.1 733.2,499.4 734,486.8 728.9,482.1 734.8,462.8 731.1,460.5 722.2,468.7 719.8,479.3 705.9,484.8 685.9,480.2 686.2,475 691.1,471.2 689.1,464.1 685.5,464 690.3,450.3 685.5,450.4 677.4,441.1 661,440.9 657.2,446 654.9,443.8 653.7,430.3 651.3,427 644.1,426 642.7,422.5 635,425.7 629.1,421.7 626.5,403.8 619.7,395 609.3,397.3 603.7,403.7 597.1,401 590.9,391.8 583.9,388 583.3,380.9 585.3,375.7 579.7,362.3ZM805,285 804.6,285.1 805,285.8 805,368.3 799.4,367 799.8,369.6 801,375.3 805,374.9ZM-5,243 -3.8,240.1 -5,238.6 -5,220.3 3.4,207.7 3,195 7.4,186.5 7,184.2 8.6,179.1 13,173.9 14.7,168.1 17.6,164.2 13.8,158.6 15.2,147.8 12.1,142 12.5,140.1 10.3,135.3 10.8,129.3 7,127.9 2.8,122.8 8.5,118 13.1,120.7 13.8,118.8 8.8,117.3 9.7,115.8 8.6,112.6 4.3,110.7 6.8,109.5 8.4,110.7 11.8,103.8 12.1,100.8 11.1,98.4 6,95.4 2,90 0.8,79.5 1.2,76.6 2.5,75.2 0.4,72.5 1.2,67.9 -5,66.4 -5,52.4 6.6,56.4 10.1,52.1 -1.6,42.5 -4.4,43.2 -5,42.7ZM110.2,44 112.9,42.9 114.3,41 117.9,38.7 117.9,37.4 123.4,32.9 122.9,30.1 125,28.7 126.2,26 128.6,23.2 127.8,20.7 125.6,19.9 124.4,16.7 124.3,15.2 126,9.7 124.9,9.2 120,10.8 114.2,14.8 109.7,24.2 105.4,28.8 102.3,30.2 100.6,40.4 98.3,43.3 98.4,45.4 97.1,46.1 98.6,47.3 102.7,44.6 105.9,46.8 108.2,46.2 108.8,47.6ZM805,515 805,464.2 800.8,467.3 800.2,470.5 798.5,472.6 798.4,475.6 796.2,477.4 796.1,478.8 796.9,479.9 796.1,481.4 793.6,483.2 790.7,489.2 793.2,492.7 791.5,492.4 791.2,494 790.7,496.1 791.2,498.8 791.9,500 794.5,501.7 796.1,504.8 796.3,507.1 799.3,507.9 799.8,509.4 798.8,512.2 801.3,513.9 801.5,515ZM805,117.8 789.1,124.6 786.8,126.5 782.3,127.5 772.7,136.2 768.2,149.3 763.9,150.8 748.3,164.5 741.7,166.4 737.5,169.6 734.9,169.8 732.2,169 730.6,167 731.6,163.8 726.4,163 725.1,166.2 724.2,174.1 721.4,181.1 716.6,211.9 710.7,230 704.1,242 696,253.6 686.6,265 684.3,266.4 678.3,266.9 680,275.2 679.3,278.1 682.3,282.1 680.4,283.2 674.8,281.8 668.1,285.1 668.8,288.1 675.9,285.7 679.4,288.5 682,295.6 686.5,297 688.9,298.9 684.7,300.5 684.7,303.9 686.2,305.9 689.7,306.2 690.9,309.1 687.6,307.2 681.7,306.8 676.4,309.1 683.2,314.9 687.3,314.9 694.9,317.8 696.8,321.7 695.9,324.1 690.4,325 684.1,324.3 681,317.8 678.3,315.3 668.8,313.4 671,311.3 669.4,308.4 667.4,306.8 648.2,308.5 641.4,312.8 640.7,313.7 641,315.4 646.5,322.9 651.5,324.4 656.7,323.5 665.8,330.2 670.7,328.7 674.4,323.3 677.1,323.6 684.5,328.5 690.5,328.7 692.7,327.2 694.4,332.5 703.1,334.5 704.3,333.8 704.7,332 702.3,328.1 702.9,325.5 702.1,324.6 709.1,321.4 711.9,321.1 712.4,322 711.7,326.1 712.9,327.1 718.8,327.3 725.4,320.1 728.6,319.1 731.6,321.1 731,325.9 731.5,327.7 728.6,326.4 727.5,327.8 737.3,330 740.4,328 744,321.4 745,321 747.2,322.6 748.5,325.1 747.5,328.6 747.7,331.9 750,334.4 751.3,338.4 756.2,339 757.4,340.4 757.4,344.1 768.9,344.1 774.4,341.1 775.7,341.2 778.5,343.8 779.2,348.3 780.7,349.6 786.7,352.6 791.4,352.1 794.7,355.5 797.9,355.1 798.7,356.9 797.5,359 799,360.7 796.3,361.3 796.8,362.9 795.9,365.1 794.1,365.5 793.6,367.9 794.5,369.1 790.9,375.9 793.6,375.9 790.9,380.9 789,381.8 784.3,387.2 784.4,389.6 785.5,391.2 789.4,393.2 788.6,396.9 789.9,397.7 791.2,397.7 792.8,395.7 795.5,397.9 805,398 805,374 804.4,373.9 801,375.3 799.4,367 801.3,366.1 803.9,368.4 805,368.3 805,286.9 804.4,286.1 804.6,285.1 805,284.9ZM634.8,335.9 634.5,341 637.1,345.4 641.2,346.6 644.3,346.2 644.4,342.6 645.1,341.8 651.5,340.9 662.4,344.6 662.7,348.3 664.6,349.9 673.8,349.2 685.1,342.8 690.9,336.5 691.8,332.6 689.1,331.6 687.6,333.7 685.3,333.5 681.8,332.3 679.1,328.8 676.1,328.1 674.3,332.2 666.2,335.2 661.1,334.5 646.9,327.4 634.2,331.9ZM674.7,293.4 664.9,292.3 659.1,293.2 656.7,294.8 656.5,298.1 658.8,299.8 661.7,299.7 664.6,297.4 669.7,300.8 670.7,303.5 674.6,305.5 680.8,304.5 683.7,302.3 683.6,300.6 679.6,298.9ZM737.3,147 737.3,145.3 735.7,142 735.9,140.4 733.6,139.7 730.4,145.5 725.6,150.7 723.9,156.6 725.2,159.3 727.5,160.2 729.7,159.6 731.2,156.7 736.1,151.5 737.5,148.5 736.1,147.8ZM759.7,116.6 755,118.8 754.3,120.6 755.1,122.2 756.9,122.2 774.2,116.2 774.5,114.3 780.3,113.6 781.8,111.5 771.2,114ZM785.6,110.5 785.2,112 788,114 792.9,112.2 799.7,112.2 805,111 805,110.1 803.5,109.4 787.7,110ZM737.3,137.1 745.6,128.6 750.1,126.7 746.8,126.3 742.3,128.9 735.2,136.2ZM-5,-5 -5,42.7 -4.4,43.2 -1.6,42.5 -0.6,43.2 4.9,43.7 5.7,45.8 11.6,47.6 9.7,48.3 11.9,49.9 15.4,49.4 24.2,42.5 25.8,36.5 26.3,29.1 34.6,27.2 38.4,27.5 39.9,29.2 41,28.7 41.4,26.5 42.7,26.5 46.7,21.9 47.5,18.9 46.8,14.9 44.9,12.9 36.4,16.3 39.6,13.3 41.9,6.9 41.9,4.7 40.6,3.6 41,1 39,-0 41.9,-1.1 35.9,-3.3 37.2,-4.8 37.2,-5 42.4,-5 45.2,-2.5 46.4,-0.7 47.3,5.1 47,6.6 45.4,8.4 45.1,10.9 47.1,13.4 48.4,17 49.1,17.8 51.9,15.5 50.9,14.4 52.8,12 53,10.2 52.6,8.6 54.6,4.7 54.3,3.1 54.8,2.2 52.2,-1.1 51.8,-5ZM249.4,292.8 255.9,289.7 244.5,301.7 235.3,317.2 216.8,330.9 215.7,337.5 213.7,337.4 215.2,346.9 213.7,351.2 213.3,348.3 189.8,351.9 164.4,345.3 134.1,351.2 135,355.5 132.3,355.5 135.5,363.5 126.9,371.9 114.5,370 112.9,391.7 111.1,395.5 99.6,406.6 96.9,414.5 88.4,415.2 88.3,418.8 93.4,423.1 87.6,422.5 86.7,418 82.1,420.6 79.9,432.1 73,435.3 73.3,440.5 62.4,450.7 57.6,452.2 54.3,457 49.5,454.4 38,460.4 36.4,463.5 36.7,472.1 46,471.2 47.9,468.9 47.5,465.6 51.9,463.8 63.1,469.1 70.6,481.9 79.4,471.1 78.5,468.1 74.9,467.4 80.4,462.3 78.9,460.9 79.7,456.8 81.9,457.2 83.1,462.3 86.7,456.5 96.4,453.2 98.8,443.5 103.4,441.2 104.8,444.2 116.5,442.8 126.9,438.3 136.4,443.5 137.3,439.9 134.1,438.3 136.4,437.6 130.1,435.5 134.1,435.5 133.7,431.2 135.9,428.9 138.6,428.9 136.6,433.3 137.9,437 142.3,438.3 142.1,441.9 145.6,445.8 151.8,443.5 163.1,455.1 171.6,454.2 173.5,444.5 177.5,439.9 180.4,440.5 183.1,434.7 178.5,431.8 183.1,428.9 181.8,422.4 186.6,412.9 184.6,405.6 187.4,410.9 190.9,412.2 198,406.1 224.1,399.8 235.5,404.1 249.3,415.1 251.3,421.6 252.9,418.5 250.8,413.3 254.9,409.1 283.5,413.8 285.7,409.3 284.3,405.8 278.8,402 275.7,403.5 278.6,399.2 285.2,404.4 290.6,400.5 301.5,399.2 310.2,401.4 312.6,396.9 326.3,392.8 316.4,380.3 337.2,394.8 339,390.8 336.3,388.1 342.6,388.1 340.4,393.3 341.7,394.8 345.8,388.1 351.2,388.2 356.2,392 353.5,395.8 361.1,400.2 363.2,395.2 395.4,389.5 431.1,398.4 437.3,390.8 454.4,386.5 463.5,378.9 477.9,380.3 477,373.4 483.6,364.8 504.5,355.5 506.5,348.1 504.1,337 507.2,336.3 508.8,331 477.7,334.6 463.6,333 461.1,327.2 459.4,328.1 460.3,330.9 449.8,327.9 460.9,324.2 459.1,321 448.5,319.4 438.6,323.6 443.3,318 464.1,315.6 474.2,309.3 476,306.2 473.3,305.5 476,299.7 474.6,292.7 463.4,298.1 459.3,295.3 470.9,292.4 477.9,282.1 483.5,289.5 490.3,287.9 497.4,282 498.1,278.1 492.4,278.5 497.8,271.2 483.8,270.6 497.3,269.7 489.6,262.5 496.6,266.2 501.1,272 510.4,259.7 517.6,257 520.8,244.4 520.8,237 530.1,214.1 528.5,199.4 525.2,188.1 521.7,183.3 497.4,167.1 477,162.4 480.1,163.8 458.4,161.1 450.8,162.9 445.3,166.7 438.6,184.2 434.7,180.5 429.5,181.2 420.2,171.4 413.9,171.7 423.8,158.6 435,150.5 436.8,144.1 435.8,135.6 427.7,115.1 423.2,109.1 400.7,93.9 394.8,84.7 378.2,87.7 372.3,84.1 365.3,85.3 371.2,82 377.3,84.4 396,81.7 407.1,92.7 415.5,91.1 421.1,94.1 420.5,99.9 421.8,98.9 422,91.4 403.2,64.3 398.7,51.2 402.4,44.8 408.2,41.7 397.8,36.6 394.9,30.5 388.8,27.3 383.6,14.1 376,3 359.2,-5 175,-5 173.4,-0.8 187.9,17.2 188.3,24.1 194.9,33.2 199.9,32.1 201.5,25.7 201,34.5 198.8,35.2 199.3,41.7 205.6,46.8 205.6,43 211.2,36.4 212,30.1 214.2,31.1 215.3,36.6 219.2,37.2 228.7,27.2 224.8,33 228.7,40.4 220.6,50 222.1,53.4 226.4,51.9 224.6,57 211.4,63.6 212,78 216.2,81.6 221.9,81.7 213.7,90.4 208.5,100.5 220.2,122.5 228.4,125.6 235,122.3 230,127.8 223.1,129.1 218.3,125.3 214.4,115.4 211.4,113.5 202.9,117.9 209.6,130.5 209.4,134.7 193.4,122.3 175.5,129 167.9,129.2 157.3,123.8 160.4,129 137.5,136.5 128,148.8 126.7,147.6 125.6,156.6 109.9,167.2 98.8,182 109.9,179 115.1,182 117.4,175.4 122.3,170.9 144.1,167.3 140.6,171.4 141.5,177.5 139.4,179.5 146,189.1 150,187.8 145.4,191.3 140.9,201.6 145.7,208.1 152.7,207.4 145.4,209.5 141.9,226.9 136.2,236 128.3,242.7 116.1,251 107.1,251 104.6,252.1 104.8,255.3 101.7,253.6 93.9,260.4 93.7,264 78.6,262.8 75.3,269.9 63.5,275 62.7,280 74.9,280.9 75.9,289 66.7,293.8 71.1,298.6 73.4,295.5 89.1,295.5 89.7,290.8 87.6,289.5 94.8,287.2 91.2,290.8 93.4,295.9 75.3,299.7 87.1,308.3 92.2,303.3 102.2,302.7 106.6,294 118.8,293.6 121,292.4 119.8,289.7 122.9,290.8 125.1,288 125.2,292.8 128.7,293.8 124.2,294.5 128.4,299.8 144.5,299.9 143.2,303.8 134.6,305.5 133.7,303.2 130.1,306.2 130.1,312.7 147.4,312.9 150.8,311.9 149.2,309 150.7,306.7 159.6,305.7 164.4,311.9 166.5,319.6 171.4,321.1 179.6,329.3 203,329.4 203.8,323.6 216.8,311.9 224.5,313.7 237.3,306.2ZM-5,-5 -5,42 4.9,43.7 11.9,49.9 24.2,42.5 26.3,29.1 34.6,27.2 39.9,29.2 46.7,21.9 46.8,14.9 44.9,12.9 36.4,16.3 41.9,6.9 41,1 39,-0 41.9,-1.1 35.9,-3.3 36.3,-5 40.6,-5 46.4,-0.7 47.3,5.1 45.1,10.9 49.1,17.8 51.9,15.5 54.6,4.7 52,-5ZM135.8,128 130.9,117.1 127.8,115.1 121.2,114.3 111.5,117.9 111.5,130.5 116.5,140.5 119.6,142.7 123.8,140.3 122.3,145.7 134.5,140.3 146.4,127.5 142.7,126.7ZM326.1,395.8 320.7,401.1 313.8,402.6 309.6,407.9 315.1,406.7 328.8,415.8 336.1,413.7 336.9,408.6 343.1,405 341.7,402ZM463.8,324.1 461.6,327.9 465.7,332.3 475,332.3 473.3,327.9ZM107.9,125.6 103.4,126.7 112,133.9 111.1,130.8ZM209.4,134.7 207.1,131.8 193.4,122.3 190.6,122.4 175.5,129 167.9,129.2 164.4,125.8 163,125.4 161.7,126 159.7,124.3 157.3,123.8 159.7,127.1 160.4,129 158.1,129 150.8,131.8 144.8,135.3 143.2,134.7 139.2,135.4 135.9,138.3 133.7,142.2 131.8,143.2 129.1,146.4 128,148.8 127.6,147.4 126.4,153.3 125.6,156.6 121.2,159.3 120,161.5 114.6,165.5 109.9,167.2 100.7,177.6 98.8,182 99.9,182.6 102.7,180.5 106.4,180.8 109.9,179 115.1,182 116.9,180.5 116.1,179.3 116.1,177.9 117.9,176.1 122.3,170.9 127,171 134.1,168.2 139.7,168.6 141.3,167.3 142.6,168.7 144.1,167.3 145,168.2 140.6,171.4 140.5,173.6 141.5,177.5 139.6,178.7 140.9,183.1 146,189.1 150,187.8 145.4,191.3 145,193.2 142.2,196.3 141.1,198.9 140.9,201.6 145.7,208.1 150.9,206.6 152.7,206.6 148.1,210.3 145.4,209.5 145,211.6 145.4,213.9 144,217.6 141.9,226.9 136.2,236 128.3,242.7 123.7,244.1 120.5,247.6 117.3,249.1 116.1,251 107.1,251 104.6,252.1 104.8,255.3 101.7,253.6 97.9,258.7 93.9,260.4 94.3,263.6 88.4,262.5 88.9,264 85.7,264.8 81.4,262.7 78.6,262.8 78.5,265.4 77.4,268.1 75.3,269.9 70.6,271.2 67.8,273.8 64.1,274.4 64,276.4 63.2,277.8 63.6,279.4 62.7,280 68.5,278.5 73.6,280.8 74.9,280.9 75.7,283.7 75.9,289 74.9,290.1 71.5,291 69.1,293.6 66.7,293.8 71.3,296.8 71.1,298.6 72.8,297.6 72.2,295.9 73.4,295.5 84,296.7 89.1,295.5 90.1,294.4 90.3,293.3 89.4,292.4 89.5,289.9 87.6,289.5 94.8,287.2 92.2,288.7 91.2,290.8 91.6,293.4 93.4,295.9 91.9,295.6 84,298.9 80.4,298.1 80.8,299.7 75.7,299 76.6,301.1 79.8,302 80.8,304.1 80.2,305.1 87.1,308.3 92.2,303.3 99.1,303.2 100.7,301.7 102.2,302.7 103.5,298.5 104.5,295.6 106.6,294 111.3,293.1 118.8,293.6 121,292.4 119.6,290.4 121,289.5 122.9,290.8 125.1,288 125.6,289.7 124.6,291.6 125.2,292.8 128.7,293.8 128.1,294.8 124.2,294.5 125,296.6 128.4,299.8 129.8,300.4 135.9,298.9 139.6,300.9 142.1,301.2 144.5,299.9 144.6,301.4 143.2,303.8 134.6,305.5 133.7,304.7 133.7,303.2 132.3,305.5 130.1,306.2 130.9,310.3 129.6,311.3 130.1,312.7 135.9,314.5 136.2,313.4 138.2,314 141.1,311.6 144.6,312.7 146.2,311.4 147.4,312.9 148.1,311.9 150.8,311.9 149.2,309 149.9,307.3 151.7,306.3 158.8,305.5 160.2,306.3 164.4,311.9 166.2,317.8 166.5,319.6 169.3,321.6 171.4,321.1 175.3,324.3 178.4,328.7 196.1,330.9 200.7,328.9 203,329.4 204.2,328.1 204.6,325.8 203.8,323.6 205.6,322.8 206.5,320.7 208.2,318.9 214.1,315.2 216.8,311.9 219,314 224.5,313.7 235.4,308.4 237.3,306.2 236.1,301.4 237.5,300.4 236.1,295.1 236.9,292.7 236.3,289.8 238.5,284.5 234.8,282.7 232.7,282.6 230,278.9 223.5,273.1 219.5,275.2 217.8,275 211.8,267.4 209.9,263.8 209.4,260.1 207.1,257.9 207.7,254.8 208.5,253.7 207,251.9 209.5,250.7 210.2,249.4 208.7,248.9 208.1,247.3 211.8,240.9 214.4,238.6 218.1,237.6 215.7,235.9 215.3,234.2 215.8,232.7 218,230.8 218,229.5 210.5,228.8 202.1,221.8 201,219.2 201.1,217.9 202.7,215.9 208.1,213.2 213.6,212.6 216.8,208.1 214.2,205.4 209.5,209.5 207.6,209.5 208.1,207.8 207,205.5 207.1,204 209.9,201.9 211,198 212.8,196.8 213.4,192.8 214.3,190.6 216.9,189.7 217.8,188.1 215.2,185.4 211.4,184.4 210.1,182.7 207.7,182.4 206,181.2 205.2,177.6 207.1,175 206.8,171.8 208.6,170.5 209.9,168.3 215.7,164.6 217.6,164.7 220.1,166.6 224.9,166.1 229.8,170.1 233.9,167.4 233.2,163.2 227.2,160.8 224.8,157.2 223.7,152.6 222,148.8 218,144.3 220.9,141.6 220.3,139.1 213.9,133.4 209.6,132.1ZM141.1,126 139.8,127.5 135.8,128 135,125.3 133.7,123.6 133.7,121.7 131.6,120.5 130.9,117.1 127.8,115.1 121.2,114.3 111.5,117.9 112.3,121.1 111.5,130.5 116.2,137.2 116.5,140.5 119.6,142.7 122.1,140.3 123.8,140.3 122,143.1 121.9,145 123.3,145 126.5,145.6 134.5,140.3 134.7,138.3 136.3,136.3 142.7,133.1 146.4,127.5 142.7,126.7ZM110.3,128 107.9,125.6 105.2,125.3 103.4,126.7 104.5,129.4 107.4,129.6 109.5,132.8 112,133.9 112.4,132.8 111.1,130.8Z"];

function regional10(r,langs){
 const uk=r.step===4, loc=(s,l)=>s.includes('|')?s.split('|')[['tr','en','es','de','fr'].indexOf(l)]:s;
 const intro=uk?'İngiltere|England|Inglaterra|England|Angleterre':'İtalya’dan Almanya’ya|From Italy to Germany|De Italia a Alemania|Von Italien nach Deutschland|De l’Italie à l’Allemagne';
 const keys=uk?'Kayıt, matbaa ve yerel üretim|Records, printing and local production|Registro, imprenta y producción local|Register, Buchdruck und Papierherstellung|Registre, impression et production locale':'Kâğıt ustaları Alpleri aşıyor|Papermakers cross the Alps|Los papeleros cruzan los Alpes|Papiermacher überqueren die Alpen|Les papetiers traversent les Alpes';
 const mill='Kâğıt değirmeni|Paper mill|Molino de papel|Papiermühle|Moulin à papier', press='Matbaa|Printing press|Imprenta|Druckerei|Imprimerie';
 const pins=uk?[
 [.4,52.75,660,115,'King’s Lynn','≈ 1300','Şehir defteri|Town register|Registro municipal|Stadtregister|Registre municipal'],
 [-.128,51.50,146,353,'Westminster','1476',press],
 [-.08,51.8,657,311,'Hertford','≈ 1495',mill]
 ]:[
 [-.52,38.99,126,378,'Şâtıbe · Xàtiva|Xàtiva|Xàtiva|Xàtiva|Xàtiva','1154','Kâğıt ihracatı|Paper exports|Exportación|Papierexport|Exportations'],
 [12.9,43.34,675,373,'Fabriano','1276','Kâğıt üretimi|Papermaking|Producción|Herstellung|Fabrication'],
 [4.07,48.3,126,238,'Troyes','1348',mill],
 [11.08,49.45,675,135,'Nürnberg|Nuremberg|Núremberg|Nürnberg|Nuremberg','1390',mill],
 [8.27,50,126,102,'Mainz|Mainz|Maguncia|Mainz|Mayence','≈ 1455','Gutenberg baskısı|Gutenberg Bible|Biblia de Gutenberg|Gutenberg-Bibel|Bible de Gutenberg']];
 const xy=(x,y)=>uk?[400+66*(x+.2),255+106*(52.1-y)]:[400+16*(x-5),238+22*(47.2-y)];
 const text=(x,y,s,n,c,b=630)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="'+n+'" fill="'+c+'" font-weight="'+b+'">'+safe(s)+'</text>';
 const cream='#fff9e8',navy='#122f41',gold='#ffdb88',teal='#0d514c';
 let routes='',blocks='',stars='';
 if(!uk)routes+='<path d="M518 323 Q421 282 497 188" stroke="#a55632" stroke-width="4" stroke-dasharray="7 6" fill="none"/>';
 pins.forEach(([lon,lat,cx,cy,name,date,kind],j)=>{
  const [x,y]=xy(lon,lat),edge=cx<400?cx+102:cx-102, strong=uk||j>2;
  routes+='<path d="M'+edge+' '+cy+' L'+x+' '+y+'" stroke="'+navy+'" stroke-width="2.1"/>';
  stars+='<circle cx="'+x+'" cy="'+y+'" r="10" fill="#fff8df" stroke="'+navy+'" stroke-width="1.7"/><circle cx="'+x+'" cy="'+y+'" r="6.5" fill="#a03a1b"/>';
  const fg=strong?cream:navy;
  blocks+='<g class="pin10" transform="translate('+cx+' '+cy+')"><rect x="-108" y="-54" width="216" height="108" fill="'+(strong?teal:cream)+'" rx="7" stroke="#bb9145" stroke-width="2"/>'+text(0,-28,loc(name,langs[0]),23,fg,730)+text(0,-1,date,25,strong?gold:'#963914',770)+langs.map((l,i)=>text(0,(langs.length===1?32:22+i*21),loc(kind,l),18,fg,560)).join('')+'</g>';
 });
 const translate=s=>[...new Set(langs.map(l=>loc(s,l)))].join('   ·   ');
 return '<svg class="paperMap10" viewBox="0 0 800 510" width="800" height="510" role="img" aria-label="'+safe(r[langs[0]])+'" style="font-family:var(--body)"><rect width="800" height="510" fill="#8ab9bd"/><path d="'+euroCoast10[+uk]+'" transform="translate(0 '+(uk?0:-17)+')" fill="#e9dcb6" stroke="#e9dcb6" stroke-width=".7"/>'+routes+stars+blocks+'<rect width="800" height="44" fill="'+navy+'"/>'+text(400,30,translate(intro),23,cream,680)+'<rect y="440" width="800" height="70" fill="'+navy+'"/>'+langs.map((l,i)=>text(400,langs.length===1?482:468+26*i,loc(keys,l),21,i?gold:cream)).join('')+'</svg>';
}

// Small, self-contained plates for the illustrated lexicon. Each shares the same local origin.
function wordMotif10(group,n){
 const ink='#173450',gold='#b38333',jade='#0f5c54',rust='#a53d24',white='#fffcf1',
       sun='#f7cb72',blue='#b9dfdb',pale='#fae7bf',rose='#ac1739',light='#ed9761';
 const p=(d,s=ink,w=2.35,f='none')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const e=(x,y,a,b,f,s=ink,w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const dot=(x,y,a,f,s=ink,w=2)=>e(x,y,a,a,f,s,w);
 const move=(x,y,v,t='')=>'<g transform="translate('+x+' '+y+') '+t+'">'+v+'</g>';
 const rep=(a,draw)=>Array.from({length:a},(_,i)=>draw(i)).join('');
 const star=(x,y,r,color=rust)=>move(x,y,p('M0-10L2-3L8-5L4 0L8 5L2 3L0 10L-2 3L-8 5L-4 0L-8-5L-2-3Z',color,1.6,sun),'scale('+r/10+')');
 const ground=()=>p('M-43 38H43M-30 43H18',gold,1.5);
 const leaf=(x,y,t)=>move(x,y,p('M0 0Q-17-5-10-28Q11-21 0 0Z',jade,2,'#8fbe96')+p('M0 0L-7-20',jade,1.6),'rotate('+t+')');
 function polar(){
  const side=n===0?-1:1;
  return dot(0,0,37,white,gold,1.8)+p('M-37 0A37 37 0 0 '+(side<0?1:0)+' 37 0',jade,2.5,'#d7ece4')+
   '<ellipse cx="0" cy="0" rx="41" ry="9" stroke="'+gold+'" stroke-width="1.6" fill="none" stroke-dasharray="3 4"/>'+
   p('M-48 0H48',ink,1.9)+p('M0-37V37',gold,1.6)+
   p('M0 0V'+side*29+' M-5 '+side*22+'L0 '+side*29+'L5 '+side*22,rust,3.3)+
   dot(0,0,4.6,ink,white,1.2)+dot(0,-37*side,3.6,white,jade,1.5)+star(0,37*side,10)+
   star(-20,-14,4,gold)+star(22,-9,3,gold)+star(14,-22,3,gold);
 }
 function compass(){
  return dot(0,0,42,white,ink,2.3)+dot(0,0,39,'none',gold,1.2)+
   rep(24,i=>move(0,0,p('M0-38V'+(i%3?'-35':'-32'),ink,i%3?1.2:2),'rotate('+i*15+')'))+
   p('M0-34L-5-5L-30 0L-5 5L0 31L5 5L29 0L5-5Z',jade,1.5,blue)+
   p('M0 0V-30A30 30 0 0 1 26-15Z',rust,1.5,sun)+p('M0 0L35-20M25-21L35-20L31-11',rust,3.2)+
   p('M-6-36L0-47L6-36Z',ink,1.5,ink)+dot(0,0,5,sun);
 }
 function still(){
  return ground()+p('M-45 37L-41 14H-6L-3 37Z',ink,2.2,light)+p('M-35 37V31A11 11 0 0 1-13 31V37Z',ink,2,ink)+
   p('M-24 35Q-32 34-28 26L-25 29L-21 22Q-14 34-24 35',sun,1.3,sun)+
   p('M-35-15V-9C-47-2-48 11-38 16H-9C0 9-1-3-12-9V-15Z',ink,2.3,sun)+
   p('M-34-6Q-41 0-39 7',white,3.2)+p('M-43-14Q-45-38-24-40Q-11-42 1-29L40-7L38-2L-5-18V-14Z',ink,2.5,light)+
   p('M-45-14H-4M-36-26Q-33-34-23-35',rust,2.5)+
   p('M26 7H41L39 11V18C54 24 50 37 41 37H24C14 37 14 24 28 18V11Z',ink,2.3,'#e4f4ed')+
   p('M19 28Q25 24 33 28T47 28Q49 36 40 36H26Q18 36 19 28',jade,1.3,blue)+dot(36,2,1.8,jade,jade,1);
 }
 function ash(){
  return ground()+leaf(-17,0,-34)+leaf(-20,-4,39)+p('M-13 6Q-19-4-20-31',jade,2.5)+
   p('M0-18C-9-31 10-30 3-42M14-10C7-19 22-23 17-33M27-6C21-16 34-16 31-25',gold,2)+
   e(0,9,45,10,pale)+p('M-41 10L-28 0L-18-2L-8-12L3-9L12-14L23-4L34-2L41 10Z',ink,2.2,'#98a6aa')+
   p('M-28 6L-19 4L-15 6M-5-7L0-3M8 1L14-5L19 0M25 4L30 6',white,2.2)+
   p('M-45 8Q0 20 45 8Q39 27 17 32V37H-17V32Q-39 27-45 8Z',ink,2.3,blue)+
   p('M-39 18Q0 28 39 18M-17 32H17',jade,2)+rep(5,i=>dot(-16+i*8,27-Math.abs(2-i),1.6,jade,jade,.8));
 }
 function syrup(){
  return ground()+leaf(15,35,38)+leaf(20,35,74)+
   p('M-26-40H-1L-4-26H-24Z',ink,2,light)+p('M-25-30V-17Q-38-13-38-4V30Q-38 37-31 37H4Q11 37 11 30V-4Q11-13-3-17V-30Z',ink,2.3,'#d9eee5')+
   p('M-34-3Q-22 0-13-3T7-3V29Q7 33 2 33H-29Q-34 33-34 29Z',rust,1.5,rose)+p('M-28-30H0M-24-24H-4',jade,3)+
   p('M-29 3V24',pale,3.2)+e(-11,14,12,11,pale,gold,1.5)+star(-11,14,7)+
   p('M34-28C34-20 44-14 44-7A10 10 0 0 1 24-7C24-14 34-20 34-28Z',rust,2,rose)+p('M28-8Q27-4 31-3',pale,2);
 }
 function scroll(){
  const cash=(x,y)=>move(x,y,dot(0,0,18,sun,ink,2.2)+dot(0,0,14,'none',rust,1.5)+star(0,0,10));
  return p('M-33-36H19Q27-36 27-27V22Q27 34 18 34H-38Q-47 34-43 21H-28V-22H-39Q-43-36-33-36Z',ink,2.3,pale)+
   p('M-37-22H16Q12-31 20-36M-28-22V23M-36 21H15Q12 32 18 34',ink,2)+
   p('M-19-12H-9M0-12H12M-19-4H-6M3-4H12M-19 4H-12M0 4H11M-17 13H9',jade,2.4)+cash(31,6)+cash(17,25);
 }
 function balance(){
  const pan=rep(2,i=>move(i?33:-33,-17,p('M-16 29L0 0L16 29',ink,1.7)+
    (i?p('M-11 20L-6 15H4L10 20L0 29Z',jade,1.5,blue)+p('M-11 20H10M-4 20L0 29L4 20',jade,1.3):p('M-9 29L-6 18H6L9 29Z',ink,1.5,light)+dot(0,16,3.5,sun))+
   p('M-18 29H18Q14 40 0 40Q-14 40-18 29Z',ink,2.1,sun)+dot(0,0,3.5,sun)));
  return ground()+p('M-4-27H4V28L20 33V37H-20V33L-4 28Z',ink,2,sun)+p('M-35-17Q0-33 35-17',ink,4)+pan+dot(0,-25,6.7,jade)+star(0,-38,8);
 }
 function stores(){
  const crate=(x,y,c)=>move(x,y,p('M-15 0H15V23H-15Z',ink,2,c)+p('M-11 3L11 20M11 3L-11 20',rust,2.3)+p('M-11 0V23M11 0V23',ink,1.6));
  return ground()+p('M-40 35V-13L0-38L40-13V35Z',ink,2.4,pale)+p('M-48-11L0-43L48-11L44-5L0-33L-44-5Z',ink,2,light)+
   p('M-29 36V-7H29V36Z',ink,2,jade)+p('M-31-9H31M-22-14H22',gold,2.4)+dot(0,-22,5,ink)+crate(-2,-12,sun)+crate(-19,12,pale)+crate(16,12,sun);
 }
 function cotton(){
  return p('M-19 43Q-4 29 0 5',jade,4)+leaf(-8,31,-49)+leaf(-5,27,72)+
   p('M-19 12C-40 12-44-16-24-22C-21-45 9-48 18-28C44-29 46 8 26 10C20 29-12 30-19 12Z',ink,2.5,white)+
   p('M-24-22Q-9-21-9-7M18-28Q5-22 7-10M-17 12Q-8 3 1 5Q9-1 19 2M-29-13Q-36-6-28 0',gold,1.8)+
   p('M0 22Q-25 23-37 5L-15 11L-4 20L3 6L9 17L34 6Q24 22 0 22Z',jade,2,'#9fc99e');
 }
 function tapestry(){
  const sprig=move(0,0,p('M0-12Q-12-4 0 2Q12-4 0-12ZM0 9Q-12 9-10 0Q-1 3 0 9Q12 9 10 0Q1 3 0 9',sun,1.4,sun)+dot(0,-4,2,jade,jade,.6));
  return p('M-37-38H37V31H-37Z',ink,2.4,jade)+p('M-31-34H31V27H-31Z',sun,1.4)+rep(4,i=>rep(1,()=>move(i%2?15:-15,i>1?12:-18,sprig)))+
   p('M-30-3Q-15-10 0-3T30-3M0-33Q-10-18 0-3T0 27',gold,1.8)+rep(11,i=>move(i*7-35,32,p('M0 0L-1 9M0 4L2 9',i%2?jade:gold,1.8)));
 }
 function dye(){
  return ground()+p('M-21 0L-42-29Q-44-35-37-36L-10 0',ink,2.4,sun)+p('M-42-3Q-38 30-16 33V37H16V33Q38 30 42-3Z',ink,2.5,light)+
   p('M-33 15Q0 26 33 15M-16 32H16',rust,2.6)+e(0,-3,42,11,pale)+e(0,-1,36,7,rose,rust,1.5)+
   p('M-9 0Q3-22 6-38Q14-44 35-35Q19-19 31 15L10 20Q2 4-9 0Z',ink,2.2,rose)+p('M13-35Q1-10 14 10M25-32Q15-18 21 5M12 15L27 11',pale,1.8)+dot(23,26,3.2,rose,rust,1);
 }
 const draw=[[polar,polar,compass],[still,ash,syrup],[scroll,balance,stores],[cotton,tapestry,dye]][group][n];
 return '<g stroke-linecap="round" stroke-linejoin="round">'+draw()+'</g>';
}

function wordPlate10(r,langs){
 const ink='#173450',rust='#9c3922',jade='#0d554e',gold='#b18a4b';
 const text=(x,y,val,size,color,face='var(--body)',weight=600)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-weight="'+weight+'" font-family="'+face+'" text-anchor="middle" font-size="'+size+'">'+safe(val)+'</text>';
 const head=[['العربية',254],['English',486],['Español',680]].map(([s,x],j)=>text(x,52,s,j?25:34,j===2?rust:ink,j?'var(--disp)':'Amiri,serif',700)).join('');
 let rows=r.entries.map(([en,es,ar,lat],n)=>{
 const y=137+139*n;
 return '<g transform="translate(0 '+y+')"><circle cx="78" r="61" fill="#fff9e9" stroke="'+gold+'" stroke-width="1.5"/><g transform="translate(78 0)">'+wordMotif10(r.group,n)+'</g>'+text(254,-4,ar,39,jade,'Amiri,serif',500)+text(254,34,lat,22,ink)+text(486,11,en,31,ink)+text(680,11,es,31,rust)+(n===2?'':'<path d="M147 70H780" stroke="'+gold+'" opacity=".52"/>')+'</g>';
 }).join('');
 return '<svg viewBox="0 0 800 510" width="800" height="510" class="words10" role="img" aria-label="'+safe(r.entries.map(v=>v.join(' · ')).join(' / '))+'"><rect x="1" y="3" width="798" height="500" rx="9" fill="#fffaf0" stroke="#c5aa77" stroke-width="1.5"/>'+head+'<path d="M148 64H780 M376 64V479 M585 64V479" fill="none" stroke="#d1b98e"/>'+rows+'</svg>';
}
function contents10(p,k,langs,mast,ribbon){
 const s=slides[p],r=s.rows[k];
 const duration={tr:'dk',en:'min',de:'Min.',fr:'min',es:'min'};
 const pair=langs.join('-');
 const items=chapters.map((c,j)=>{
  const a=j?c.start:2;
  return '<a data-chapter10="'+j+'" href="#'+pair+'/'+(a+1)+'/1"><b>'+c.roman+'</b><div>'+langs.map(l=>'<span lang="'+l+'">'+safe(c.title[l])+'</span>').join('')+'</div><small>'+c.minutes+' '+duration[langs[0]]+'</small></a>'
 }).join('');
 stage.innerHTML='<article class="paper10 graph10 contents10">'+mast+'<div class="tocFrame"><h2>'+langs.map(l=>'<span lang="'+l+'">'+safe(r.heading[l])+'</span>').join('')+'</h2><div class="tocItems">'+items+'</div></div>'+ribbon+'</article>';
 for(const el of stage.querySelectorAll('[data-chapter10]')){
  el.onclick=ev=>{
   ev.preventDefault();ev.stopPropagation();
   const j=Number(el.dataset.chapter10),a=j?chapters[j].start:2;
   if(document.body.classList.contains('viewer'))send('chapter10/'+j);
   else if(document.body.classList.contains('host'))go(a);
   else location.hash='#'+pair+'/'+(a+1)+'/1';
  }
 }
}
