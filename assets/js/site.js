(function(){
'use strict';
var d=document,h=d.documentElement;
function $(s,r){return (r||d).querySelector(s)}
function all(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}
function el(t,c,x){var n=d.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
function pad(n){return n?('000'+n).slice(-3):''}

/* 顶栏共用控件（全站一份）：主题色点 + 字号两档。
   旧页面 HTML 没有这些节点时由本脚本补上；新模板已带时不重复加。 */
var THEMES=[['eyeCare','#A8D58C','护眼绿'],['red','#E67A5C','热情红'],['orange','#F39C12','活力橙'],
 ['yellow','#F4D03F','明黄'],['green','#58B368','清新翠'],['cyan','#48C9B0','海蓝青'],
 ['blue','#5499C7','梦幻蓝'],['purple','#AA8ED6','梦幻紫']];
var top=$('.top');
function setTheme(id){
 if(!THEMES.some(function(t){return t[0]===id}))id='eyeCare';
 h.setAttribute('data-theme',id);store('book_theme',id);
 all('.theme-btn').forEach(function(b){var on=b.getAttribute('data-theme')===id;
  b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
 var dot=THEMES.filter(function(t){return t[0]===id})[0][1];
 all('.theme-toggle i').forEach(function(i){i.style.background=dot});
}
if(top){
 if(!$('.top-spacer',top))top.appendChild(el('span','top-spacer'));
 var dots=$('.theme-dots',top);
 if(!dots){dots=el('div','theme-dots');dots.setAttribute('role','group');
  dots.setAttribute('aria-label','切换主题');top.appendChild(dots)}
 if(!$('.theme-btn',dots))THEMES.forEach(function(t){var b=el('button','theme-btn');b.type='button';
  b.setAttribute('data-theme',t[0]);b.style.background=t[1];b.title=t[2];b.setAttribute('aria-label',t[2]);
  b.onclick=function(){setTheme(t[0]);top.classList.remove('theme-open')};dots.appendChild(b)});
 var tg2=$('.theme-toggle',top);
 if(!tg2){tg2=el('button','theme-toggle');tg2.type='button';tg2.setAttribute('aria-label','切换主题');
  tg2.appendChild(el('i'));top.appendChild(tg2)}
 tg2.onclick=function(e){e.stopPropagation();top.classList.toggle('theme-open')};
 d.addEventListener('click',function(){top.classList.remove('theme-open')});
 if(!$('.font-seg',top)){
  var seg=el('div','font-seg');seg.setAttribute('role','group');seg.setAttribute('aria-label','字号');
  [['s','字小'],['l','字大']].forEach(function(f){var b=el('button','',f[1]);b.type='button';
   b.setAttribute('data-fs',f[0]);seg.appendChild(b)});
  top.appendChild(seg);
 }
}
setTheme(store('book_theme')||'eyeCare');

/* 字号只有两档：18px ↔ 20px（顶栏共用，故事页不再单独加） */
function setFs(l){h.classList.toggle('fs-l',l);store('fs',l?'L':'S');
 all('[data-fs]').forEach(function(b){b.setAttribute('aria-pressed',String((b.getAttribute('data-fs')==='l')===l))})}
setFs(store('fs')==='L');
all('[data-fs]').forEach(function(b){if(!b.onclick)b.onclick=function(){setFs(b.getAttribute('data-fs')==='l')}});
all('.story .fonts').forEach(function(n){n.remove()});

/* 白话 / 原文 / 对照 */
var story=$('.story');
if(story){var mb=all('.btn[data-mode]',story);
 var mode=store('book_mode');
 if(mode==='baihua'||mode==='yuanwen'||mode==='duizhao'){
  story.setAttribute('data-mode',mode);
  mb.forEach(function(x){var on=x.getAttribute('data-mode')===mode;
   x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))});
 }
 mb.forEach(function(b){b.onclick=function(){var m=b.getAttribute('data-mode');
  story.setAttribute('data-mode',m);store('book_mode',m);
  mb.forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b))})}})}

/* 侧边栏展开/收缩：桌面收起让出阅读区并记住，手机为抽屉 */
var tg=$('.toggle'),mq=window.matchMedia('(max-width:768px)');
if(store('book_nav')==='closed')d.body.classList.add('nav-closed');
function syncToggle(){var open=mq.matches?d.body.classList.contains('drawer-open'):!d.body.classList.contains('nav-closed');
 tg.setAttribute('aria-expanded',String(open));tg.textContent='☰'}
syncToggle();
tg.onclick=function(){
 if(mq.matches)d.body.classList.toggle('drawer-open');
 else{var closed=d.body.classList.toggle('nav-closed');store('book_nav',closed?'closed':'open')}
 syncToggle()};
$('.scrim').onclick=function(){d.body.classList.remove('drawer-open');syncToggle()};
d.addEventListener('keydown',function(e){if(e.key==='Escape'){d.body.classList.remove('drawer-open');syncToggle()}});

/* 收藏 / 最近 / 常用（存本机）：故事页记录阅读，目录页 全部/常用/收藏/最近 筛选 */
function jstore(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');
 localStorage.setItem(k,JSON.stringify(v))}catch(e){}return null}
var favs=jstore('book_fav')||[],reads=jstore('book_read')||{};
function isFav(u){return favs.indexOf(u)>-1}
function toggleFav(u){var i=favs.indexOf(u);
 if(i>-1)favs.splice(i,1);else favs.push(u);jstore('book_fav',favs);return i<0}
function starBtn(u){var b=el('button','fav'+(isFav(u)?' on':''),isFav(u)?'★':'☆');
 b.type='button';b.setAttribute('data-fav',u);
 b.setAttribute('aria-label',isFav(u)?'取消收藏':'收藏');return b}
d.addEventListener('click',function(e){
 var b=e.target.closest?e.target.closest('[data-fav]'):null;if(!b)return;
 var on=toggleFav(b.getAttribute('data-fav'));
 all('[data-fav="'+b.getAttribute('data-fav')+'"]').forEach(function(x){
  x.classList.toggle('on',on);x.textContent=on?'★':'☆';
  x.setAttribute('aria-label',on?'取消收藏':'收藏')});
 if(window.__bookFilter)window.__bookFilter();
});
if(story){
 var u=location.pathname,title=($('h1',story)||{}).textContent||'';
 var r=reads[u]||{c:0};r.t=title;r.ts=Date.now();r.c++;reads[u]=r;jstore('book_read',reads);
 var tools=$('.tools',story);
 if(tools){var sb=starBtn(u);sb.style.fontSize='22px';tools.appendChild(sb)}
}
var isDir=$('.bookhead')||$('.ptitle');
if(isDir){
 var wrap=$('.wrap'),lis=all('.rows li',wrap).filter(function(li){return $('a',li)});
 lis.forEach(function(li){li.appendChild(starBtn($('a',li).getAttribute('href')))});
 var groups=all('.sec,.rows',wrap);
 var bar=el('div','filters');bar.setAttribute('role','group');bar.setAttribute('aria-label','目录筛选');
 var flat=el('ol','rows');flat.hidden=true;
 var note=el('p','empty-note');note.hidden=true;
 var cur='all',btns={};
 function match(kind,url){
  if(kind==='fav')return isFav(url);
  if(kind==='recent')return !!reads[url];
  if(kind==='common')return reads[url]&&reads[url].c>=2;
  return true;
 }
 function apply(){
  var counts={all:lis.length,common:0,fav:0,recent:0};
  lis.forEach(function(li){var url=$('a',li).getAttribute('href');
   ['common','fav','recent'].forEach(function(k){if(match(k,url))counts[k]++})});
  Object.keys(btns).forEach(function(k){
   btns[k].classList.toggle('on',k===cur);
   btns[k].innerHTML=btns[k].getAttribute('data-label')+'<small>'+counts[k]+'</small>'});
  if(cur==='all'){groups.forEach(function(g){
    var prev=g.previousElementSibling;
    g.hidden=!!(g.classList.contains('rows')&&prev&&prev.classList.contains('folded'))});
   flat.hidden=true;note.hidden=true;return}
  groups.forEach(function(g){g.hidden=true});
  var sel=lis.filter(function(li){return match(cur,$('a',li).getAttribute('href'))});
  sel.sort(function(x,y){var a=reads[$('a',x).getAttribute('href')]||{ts:0,c:0},
   b=reads[$('a',y).getAttribute('href')]||{ts:0,c:0};
   return cur==='common'?b.c-a.c:b.ts-a.ts});
  flat.innerHTML='';
  sel.forEach(function(li){flat.appendChild(li.cloneNode(true))});
  flat.hidden=!sel.length;
  note.hidden=!!sel.length;
  note.textContent=cur==='fav'?'还没有收藏，点篇名右边的 ☆ 就能收藏。':
   cur==='recent'?'还没有读过这一页的篇目，读过的会出现在这里。':
   '读过两次以上的篇目会出现在这里。';
 }
 [['all','全部'],['common','常用'],['fav','收藏'],['recent','最近']].forEach(function(f){
  var b=el('button');b.type='button';b.setAttribute('data-label',f[1]);
  b.onclick=function(){cur=f[0];apply()};btns[f[0]]=b;bar.appendChild(b)});
 /* 卷/部可折叠：标题右侧箭头收起/展开本组篇目，记住状态 */
 var folds=jstore('book_fold')||{};
 all('.sec',wrap).forEach(function(sec){
  var rows=sec.nextElementSibling;
  if(!rows||!rows.classList.contains('rows'))return;
  var key=location.pathname+'|'+sec.textContent.trim();
  var btn=el('button','sec-toggle','▾');btn.type='button';
  btn.setAttribute('aria-label','折叠或展开本组');
  function setFold(f){sec.classList.toggle('folded',f);rows.hidden=f;
   btn.setAttribute('aria-expanded',String(!f))}
  setFold(!!folds[key]);
  btn.onclick=function(){var f=!sec.classList.contains('folded');
   setFold(f);if(f)folds[key]=1;else delete folds[key];jstore('book_fold',folds)};
  sec.appendChild(btn);
 });
 var anchor=$('.sec',wrap)||$('.rows',wrap);
 wrap.insertBefore(bar,anchor);wrap.insertBefore(flat,anchor);wrap.insertBefore(note,anchor);
 window.__bookFilter=apply;apply();
}

/* 简短章节目录：侧栏只列 书 → 部/卷（带篇数），不铺全部篇目；搜索仍搜全站篇名。
   目录数据 toc.json 很小、每页加载；全站搜索索引 search.json 较大，
   只在用户第一次点搜索框时才加载，不拖慢每页打开。 */
var BOOK_COLORS=['#2F6B2F','#D4503A','#E67E22','#8B5CF6'];
var items=null,searchLoading=null;
function loadSearch(){
 if(items)return Promise.resolve(items);
 if(!searchLoading)searchLoading=fetch('/assets/search.json').then(function(r){return r.json()}).then(function(n){
  items=n.i.map(function(i){return{n:i[0],t:i[1],u:i[2],b:i[3],
   k:(pad(i[0])+' '+i[1]+' '+i[3]).toLowerCase()}});
  return items;
 }).catch(function(){searchLoading=null;return[]});
 return searchLoading;
}
fetch('/assets/toc.json').then(function(r){return r.json()}).then(function(n){
 var nav=$('#nav'),p=location.pathname.replace(/index\.html$/,''),toc=el('ul','toc');
 var mnum=p.match(/-(\d+)-/),num=mnum?parseInt(mnum[1],10):null;
 n.b.forEach(function(b,bi){
  var inBook=(p===b.u||p.indexOf(b.u)===0);
  var li=el('li','toc-book');li.style.setProperty('--c',BOOK_COLORS[bi%4]);
  var a=el('a','',b.t);a.href=b.u;a.appendChild(el('small','',b.n+' 篇'));
  if(inBook)a.className='cur';
  li.appendChild(a);
  var sub=el('ul','toc-sub');
  b.s.forEach(function(s){var sl=el('li'),sa=el('a','',s.t);sa.href=s.u;
   sa.appendChild(el('small','',s.n+' 篇'));
   var cur=(p===s.u)||(inBook&&num!==null&&s.r.some(function(r){return num>=r[0]&&num<=r[1]}));
   if(cur){sa.className='cur';sa.setAttribute('aria-current','page')}
   sa.onclick=function(){d.body.classList.remove('drawer-open');syncToggle()};
   sl.appendChild(sa);sub.appendChild(sl)});
  li.appendChild(sub);toc.appendChild(li);
 });
 var res=el('ul','res');res.hidden=true;
 nav.innerHTML='';nav.appendChild(toc);nav.appendChild(res);
 var q=$('#navq');
 function search(v,box,limit){
  box.innerHTML='';if(!v)return 0;
  if(!items){loadSearch().then(function(){if(box===res)q.oninput();else{var hq=$('#homeq');if(hq)hq.oninput()}});return 0}
  var m=items.filter(function(it){return it.k.indexOf(v)>-1}).slice(0,limit);
  if(!m.length){var e=el('li');e.appendChild(el('a','','没有找到相关篇目'));box.appendChild(e);return 0}
  m.forEach(function(it){var li=el('li'),a=el('a');a.href=it.u;
   a.appendChild(el('span','no',pad(it.n)));a.appendChild(el('span','',it.t));
   a.appendChild(el('span','bk',it.b));li.appendChild(a);box.appendChild(li)});
  return m.length;
 }
 q.onfocus=function(){loadSearch()};
 q.oninput=function(){var v=q.value.trim().toLowerCase();
  toc.hidden=!!v;res.hidden=!v;search(v,res,60);
  var hq=$('#homeq'),hr=$('#homeres');
  if(hq&&hq.value!==q.value){hq.value=q.value;search(v,hr,40)}};
 var hq=$('#homeq'),hr=$('#homeres');
 if(hq){hq.onfocus=function(){loadSearch()};
  hq.oninput=function(){search(hq.value.trim().toLowerCase(),hr,40)}}
}).catch(function(){});
})();
