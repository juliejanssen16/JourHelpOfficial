/* Journey through the existing guides without duplicating any clinical content.
   The chapter view reveals the same original section and live tools. */
(() => {
 'use strict';
 const groups = {
  ocd: {
   understand:['ocd-sec-what','ocd-sec-types','ocd-sec-symptoms','ocd-sec-faq'],
   daily:['ocd-sec-stories'],
   support:['ocd-sec-treatment','ocd-sec-tips','ocd-sec-community','ocd-sec-crisis'],
   research:[]
  },
  autism:{
   understand:['aut-sec-start','aut-sec-what','aut-sec-myths','aut-sec-chars','aut-sec-women','aut-sec-diagnosis','aut-sec-self-diagnosis','aut-sec-late','aut-sec-overlap','aut-sec-autism-glossary','aut-sec-signs','aut-sec-faq'],
   daily:['aut-sec-sensory','aut-sec-daily','aut-sec-hygiene','aut-sec-communication','aut-sec-life','aut-sec-relationships','aut-sec-trauma','aut-sec-autistic-joy','aut-sec-special-interests','aut-sec-stories'],
   support:['aut-sec-first-aid','aut-sec-overwhelm','aut-sec-burnout','aut-sec-support','aut-sec-tools','aut-sec-request-tools','aut-sec-accommodations','aut-sec-supporters','aut-sec-supporter-mistakes','aut-sec-tips','aut-sec-community'],
   research:['aut-sec-research-checklist','aut-sec-studies']
  },
  did:{
   understand:['did-sec-what','did-sec-signs','did-sec-parts','did-sec-myths','did-sec-faq'],
   daily:[],
   support:['did-sec-grounding','did-sec-support','did-sec-care','did-sec-community'],
   research:['did-sec-sources']
  }
 };
 const extras=[
  {topic:'ocd',category:'research',page:'ocd-resources'},
  {topic:'ocd',category:'understand',page:'ocd-compare'},
  {topic:'ocd',category:'understand',page:'ocd-quiz'},
  {topic:'autism',category:'research',page:'autism-resources'},
  {topic:'autism',category:'understand',page:'autism-quiz'},
  {topic:'autism',category:'support',page:'supporter-view'},
  {topic:'autism',category:'understand',page:'overlap-guide'}
 ];
 const categoryNames = {
  understand:['Understanding','Begrijpen'],daily:['Daily life & experiences','Dagelijks leven & ervaringen'],
  support:['Support & tools','Steun & hulpmiddelen'],research:['Research & resources','Onderzoek & bronnen']
 };
 const topicNames={ocd:['OCD','OCS'],autism:['Autism','Autisme'],did:['DID','DIS']};
 const topicOrder=['ocd','autism','did'];
 let filter='all', activeChapter=null;
 const tr=(en,nl)=>lang==='nl'?nl:en;
 const label=(a)=>tr(a[0],a[1]);
 const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const guideId=t=>t+'-home';
 const pageNode=page=>document.getElementById('page-'+page);
 function sectionItem(page,section) {
  const t=topicOrder.find(x=>guideId(x)===page);
  if(!t)return null;
  const category=Object.keys(groups[t]).find(k=>groups[t][k].includes(section));
  const el=document.getElementById(section);
  if(!category||!el||el.parentElement!==pageNode(page))return null;
  return {topic:t,category,page,section,el};
 }
 function itemTitle(item) {
  if(item.type)return item.type.title;
  const el=item.el||pageNode(item.page);
  const title=el?.querySelector('h1,h2,.crisis-title')?.textContent?.trim();
  return title||item.section||item.page;
 }
 function itemSummary(item) {
  if(item.type)return item.type.short;
  const el=item.el||pageNode(item.page);
  const text=el?.querySelector('p,.crisis-sub')?.textContent?.trim().replace(/\s+/g,' ')||'';
  return text.length>140?text.slice(0,137).replace(/\s+\S*$/,'')+'…':text;
 }
 function topicChapters(t) {
  return Array.from(pageNode(guideId(t))?.children||[]).map(el=>sectionItem(guideId(t),el.id)).filter(Boolean);
 }
 function allItems() {
  return [...topicOrder.flatMap(topicChapters),...extras.filter(x=>pageNode(x.page)),...OCD_TYPES[lang].map(type=>({topic:'ocd',category:'understand',page:'ocd-type',type}))];
 }
 function isChapter(page,section){return !!sectionItem(page,section)}
 function headingText(topic){return label(topicNames[topic])}
 function controls(){
  const lib=document.getElementById('page-library');
  if(!lib||lib.dataset.jhLibraryBound)return;
  lib.dataset.jhLibraryBound='true';
  lib.addEventListener('click',e=>{
   const topicButton=e.target.closest('[data-jh-lib-topic]');
   if(topicButton){filter=topicButton.dataset.jhLibTopic;renderLibrary();return;}
   const card=e.target.closest('[data-jh-open-page]');
   if(card){const p=card.dataset.jhOpenPage,s=card.dataset.jhOpenSection;if(card.dataset.jhOpenType)openOCDType(card.dataset.jhOpenType);else if(s)openChapter(p,s);else showPage(p,null);}
  });
  document.getElementById('jh-library-search')?.addEventListener('input',renderLibrary);
  document.getElementById('jh-library-category')?.addEventListener('change',renderLibrary);
 }
 function renderLibrary(){
  controls();
  const result=document.getElementById('jh-library-results'),count=document.getElementById('jh-library-count');
  if(!result||!count)return;
  const q=(document.getElementById('jh-library-search')?.value||'').trim().toLowerCase();
  const cat=document.getElementById('jh-library-category')?.value||'all';
  document.querySelectorAll('[data-jh-lib-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jhLibTopic===filter)));
  const items=allItems().filter(i=>(filter==='all'||i.topic===filter)&&(cat==='all'||i.category===cat)&&(!q||[headingText(i.topic),label(categoryNames[i.category]),itemTitle(i),itemSummary(i),i.el?.textContent].join(' ').toLowerCase().includes(q)));
  count.textContent=tr(`${items.length} ${items.length===1?'result':'results'}`,`${items.length} ${items.length===1?'resultaat':'resultaten'}`);
  if(!items.length){result.innerHTML=`<div class="jh-library-empty">${tr('No matching chapters. Try a different word or category.','Geen passende hoofdstukken. Probeer een ander woord of categorie.')}</div>`;return;}
  result.innerHTML=topicOrder.map(t=>{
   const subset=items.filter(i=>i.topic===t);
   if(!subset.length)return '';
   const cards=subset.map(item=>{
    const seq=item.section?topicChapters(t).findIndex(x=>x.section===item.section)+1:0;
    const type=seq?tr('Chapter','Hoofdstuk')+' '+String(seq).padStart(2,'0'):item.type?tr('OCD subtype','OCS subtype'):tr('Resource','Bron');
    return `<button class="jh-library-card" type="button" data-jh-open-page="${esc(item.page)}" data-jh-open-section="${esc(item.section||'')}" data-jh-open-type="${esc(item.type?.id||'')}"><span class="jh-card-meta"><span>${esc(type)}</span><span>${esc(label(categoryNames[item.category]))}</span></span><strong>${esc(itemTitle(item))}</strong><span class="jh-card-description">${esc(itemSummary(item))}</span><span class="jh-card-link">${seq?tr('Open chapter','Open hoofdstuk'):tr('Open resource','Open bron')} <span aria-hidden="true">↗</span></span></button>`;
   }).join('');
   return `<div class="jh-library-group"><h3>${esc(headingText(t))} <small>${subset.length}</small></h3><div class="jh-library-grid">${cards}</div></div>`;
  }).join('');
 }
 function openLibrary(topic='all'){
  filter=topicOrder.includes(topic)?topic:'all';
  showPage('library',null);
  const q=document.getElementById('jh-library-search'),cat=document.getElementById('jh-library-category');
  if(q)q.value='';if(cat)cat.value='all';renderLibrary();
 }
 function clearChapter(){
  if(!activeChapter)return;
  const page=pageNode(activeChapter.page);
  page?.classList.remove('jh-chapter-reading');
  page?.querySelector('.jh-chapter-current')?.classList.remove('jh-chapter-current');
  page?.querySelector('.jh-chapter-toolbar')?.remove();
  page?.querySelector('.jh-chapter-end')?.remove();
  activeChapter=null;
 }
 function current(){return activeChapter;}
 function updateChapterToolbar(){
  if(!activeChapter)return;
  const item=sectionItem(activeChapter.page,activeChapter.section);
  if(!item)return;
  const all=topicChapters(item.topic),pos=all.findIndex(x=>x.section===item.section);
  const page=pageNode(item.page);
  let bar=page.querySelector('.jh-chapter-toolbar');
  let end=page.querySelector('.jh-chapter-end');
  if(!bar){bar=document.createElement('header');bar.className='jh-chapter-toolbar';page.insertBefore(bar,page.firstChild);}
  if(!end){end=document.createElement('div');end.className='jh-chapter-end';item.el.after(end);}
  const title=itemTitle(item);
  bar.innerHTML=`<nav class="jh-chapter-crumb" aria-label="${tr('Chapter navigation','Hoofdstuknavigatie')}"><button type="button" onclick="openLibrary('${item.topic}')">${tr('Knowledge library','Kennisbibliotheek')}</button><span aria-hidden="true">/</span><span>${esc(headingText(item.topic))}</span><span aria-hidden="true">/</span><span>${tr('Chapter','Hoofdstuk')} ${pos+1}</span></nav><div class="jh-chapter-head"><div><p class="jh-kicker">${esc(label(categoryNames[item.category]))}</p><h1>${esc(title)}</h1><p class="jh-chapter-index">${tr('Chapter','Hoofdstuk')} ${pos+1} ${tr('of','van')} ${all.length} · ${tr('Read at your own pace','Lees in je eigen tempo')}</p></div><div class="jh-chapter-tools"><button class="btn-ghost" type="button" onclick="toggleSaveCurrent()" id="jh-save-chapter">${tr('Save chapter','Hoofdstuk opslaan')}</button><button class="btn-ghost" type="button" onclick="showPage('${item.page}',null);scrollSec('${item.section}')">${tr('Full guide','Volledige gids')}</button></div></div><div class="jh-chapter-progress" aria-hidden="true"><div style="width:${(pos+1)/all.length*100}%"></div></div>`;
  end.innerHTML=`<div class="jh-chapter-end-grid">${pos>0?`<button type="button" class="jh-chapter-next" onclick="openChapter('${item.page}','${all[pos-1].section}')"><small>${tr('Previous chapter','Vorig hoofdstuk')}</small><strong>${esc(itemTitle(all[pos-1]))}</strong></button>`:`<button type="button" class="jh-chapter-next" onclick="openLibrary('${item.topic}')"><small>${tr('Back to','Terug naar')}</small><strong>${tr('Library','Bibliotheek')}</strong></button>`}${pos<all.length-1?`<button type="button" class="jh-chapter-next next" onclick="openChapter('${item.page}','${all[pos+1].section}')"><small>${tr('Next chapter','Volgend hoofdstuk')}</small><strong>${esc(itemTitle(all[pos+1]))}</strong></button>`:`<button type="button" class="jh-chapter-next next" onclick="openLibrary('${item.topic}')"><small>${tr('Browse more','Bekijk meer')}</small><strong>${tr('Library','Bibliotheek')}</strong></button>`}</div>`;
  syncBookmark();
 }
 function syncBookmark(){
  const b=document.getElementById('jh-save-chapter');if(!b||!activeChapter)return;
  const saved=isSavedTarget({key:activeChapter.page+'|'+activeChapter.section});
  b.textContent=saved?tr('Saved chapter','Hoofdstuk opgeslagen'):tr('Save chapter','Hoofdstuk opslaan');
  b.setAttribute('aria-pressed',String(saved));
 }
 function openChapter(page,section){
  const item=sectionItem(page,section);
  if(!item){showPage(page,null);if(section)scrollSec(section);return;}
  showPage(page,null);activeChapter={page,section};const pg=pageNode(page);
  pg.classList.add('jh-chapter-reading');item.el.classList.add('jh-chapter-current');
  updateChapterToolbar();updateShareUrl(page,section);updateSaveButton();updateReadingProgress();
  updateNavigation(page);
  window.scrollTo({top:0,behavior:'instant'});
 }
 function updateNavigation(page){
  const isChapter=!!activeChapter;
  const navPage=isChapter||page==='library'||/^(ocd|autism|did)-/.test(page)||page==='glossary'||page==='overlap-guide'||page==='supporter-view'?'library':page==='calm-plan'||page==='toolbox'?'toolbox':page;
  document.querySelectorAll('[data-jh-primary]').forEach(el=>{
   const yes=el.dataset.jhPrimary===navPage;
   el.classList.toggle('active',yes);if(yes)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  });
  const more=document.getElementById('jh-more-nav');if(more)more.open=false;
 }
 function onPage(page){updateNavigation(page);if(page==='library')renderLibrary();}
 function refresh(){if(document.getElementById('page-library')?.classList.contains('active'))renderLibrary();if(activeChapter)updateChapterToolbar();}
 function scrollWithinChapter(id){
  if(!activeChapter)return false;
  const target=document.getElementById(id);if(!target)return false;
  const selected=document.getElementById(activeChapter.section);
  if(selected?.contains(target)||target===selected)return false;
  const top=target.closest('.section[id],.crisis-box[id]');
  if(top&&isChapter(activeChapter.page,top.id)){openChapter(activeChapter.page,top.id);if(id!==top.id)setTimeout(()=>scrollSec(id),60);return true;}
  return false;
 }
 window.JHHub={current,clearChapter,onPage,refresh,isChapter,syncBookmark,scrollWithinChapter,renderLibrary,allItems};
 window.openLibrary=openLibrary;
 window.openChapter=openChapter;
})();
