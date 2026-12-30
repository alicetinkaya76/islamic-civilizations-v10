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
 const source=stage.querySelector('.canvas10,.folioPiece,.exhibit6,.stele');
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
 const e=stage.querySelector('.paper10');if(!e)return;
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
 const figure=r.figure==='building'?building10(r,langs):r.figure==='base'?temel10(r,langs):r.figure==='science'?ilm10(r,langs):'';
 const folio=figure?' graph10':(r.gate?' gate10':r.cover10?' cover10':(p%2===0?' invert10':''));
 const header=langs.map(a=>'<div lang="'+a+'">'+safe(titles[a])+'</div>').join('');
 const seal=r.seal?'<span class="seal10" lang="ar" dir="rtl">'+safe(r.seal)+'</span>':'';
 const rail=chapters.map((a,j)=>'<span class="'+(j===s.ch?'selected':j<s.ch?'done':'')+'">'+a.roman+'</span>').join('');
 const src=r.source?'<a target="_blank" rel="noopener noreferrer" href="'+safe(r.source)+'">'+safe(labels4[l][5])+' ↗</a>':'';
 const ribbon='<div class="bottom10"><div class="numbers10">'+rail+'</div>'+src+'<span>'+count(p+1)+' &nbsp;/&nbsp; '+slides.length+'</span></div>';
 const mast='<div class="top10"><img src="rosette.svg" alt=""><b>Feel the Islamic Spirit</b><span>'+(r.gate?safe(slides[0].title[l]):ch.roman+' &nbsp; · &nbsp; '+safe(ch.title[l]))+'</span></div>';
 const visual=figure?'<div class="canvas10"><div>'+figure+'</div></div>':'<div class="photo10"><img alt="" src="art/'+safe(s.pics[k])+'">'+seal+(r.caption10?'<small class="label10">'+safe(r.caption10[l])+'</small>':'')+(r.gate?'<div class="phase10">'+ch.roman+'</div>':'')+'</div>';
 const body=langs.map(a=>'<section lang="'+a+'"><b>'+langNames[a]+'</b><p>'+safe(r[a])+'</p></section>').join('');
 const author=r.cover10?'<div class="signature10">Dr. Ali Çetinkaya <i>·</i> Konya</div>':'';
 const title10=r.cover10?'<div class="brand10" lang="en">Feel the Islamic Spirit</div>':'';
 const step=repeated(s.rows.length,n=>'<i class="'+(n===k?'lit':n<k?'past':'')+'"></i>');
 stage.innerHTML='<article class="paper10'+folio+'">'+(r.cover10?'':mast)+visual+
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
 const emblems=['M-42 -8V42Q-18 36 0 48Q16 36 42 42V-8Q20 -14 0 -1Q-19 -14 -42 -8ZM0 -1V48M-35 3L-12 8M-35 15L-12 20M12 8L35 3M12 20L35 15','M-40 46H42M-35 39A35 35 0 0 1 35 39ZM0 38V-17M-42 -6 42 22M-14 -16 1 -11M-21 -4L-20 1M29 -13V0M23 -7H35','M-38 45V2H-18V-16H18V2H38V45ZM-13 45V27Q0 5 13 27V45M-27 11V21M27 11V21M0 -9V6M-7 -2H7'];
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
    history:'M-20-22C-20-30-30-30-30-22V-14H-20M-25-28H16Q22-28 22-22V13M-20-22V19Q-20 26-13 26Q-6 26-6 19V13H29V19Q29 26 22 26H-13M-11-16H13M-11-7H13M-11 2H7'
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
      ['İbn Haldûn','Ibn Khaldun','history','Tarih|History|Historia|Geschichte|Histoire'],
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

