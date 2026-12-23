(function(){
'use strict';
var d=document,root=d.documentElement;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Mobile menu */
var menu=d.querySelector('.menu'),nav=d.querySelector('.header nav');
if(menu&&nav){
  menu.addEventListener('click',function(){var open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')});
  nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')})});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}});
}

/* Header shrink, back-to-top, follow pill */
var header=d.querySelector('.header'),toTop=d.querySelector('.to-top'),pill=d.querySelector('.follow-pill'),hero=d.querySelector('.hero');
var pillDismissed=false;try{pillDismissed=sessionStorage.getItem('ms-pill')==='1'}catch(e){}
function onScroll(){
  var y=window.scrollY||0;
  if(header)header.classList.toggle('scrolled',y>40);
  if(toTop)toTop.classList.toggle('show',y>700);
  if(pill&&!pillDismissed){
    var past=hero?y>hero.offsetHeight-80:y>500;
    var contact=d.querySelector('#contact');var nearForm=false;
    if(contact){var r=contact.getBoundingClientRect();nearForm=r.top<window.innerHeight&&r.bottom>0}
    pill.classList.toggle('show',past&&!nearForm);
  }
}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
if(toTop)toTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:reduce?'auto':'smooth'})});
if(pill){var x=pill.querySelector('button');if(x)x.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();pill.classList.remove('show');pillDismissed=true;try{sessionStorage.setItem('ms-pill','1')}catch(err){}})}

/* Active section highlight in nav */
if('IntersectionObserver' in window&&nav){
  var links={};nav.querySelectorAll('a[href*="#"]').forEach(function(a){var id=a.getAttribute('href').split('#')[1];if(id&&d.getElementById(id))links[id]=a});
  var ids=Object.keys(links);
  if(ids.length){
    var spy=new IntersectionObserver(function(entries){entries.forEach(function(en){if(en.isIntersecting){Object.values(links).forEach(function(l){l.classList.remove('active')});links[en.target.id].classList.add('active')}})},{rootMargin:'-45% 0px -50% 0px'});
    ids.forEach(function(id){spy.observe(d.getElementById(id))});
  }
}

/* Scroll reveal (content stays visible without JS) */
if('IntersectionObserver' in window&&!reduce){
  root.classList.add('js');
  var io=new IntersectionObserver(function(entries){entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  d.querySelectorAll('.reveal,.stagger').forEach(function(el){io.observe(el)});
  setTimeout(function(){d.querySelectorAll('.reveal,.stagger').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<window.innerHeight)el.classList.add('in')})},60);
}

/* Gallery lightbox with arrows, keyboard and swipe */
var dialog=d.querySelector('#lightbox');
if(dialog&&typeof dialog.showModal==='function'){
  var large=d.querySelector('#lightbox-img'),caption=d.querySelector('#lightbox-caption'),count=d.querySelector('#lb-count');
  var items=[].slice.call(d.querySelectorAll('.gallery-item')),idx=0,origin;
  function show(i){idx=(i+items.length)%items.length;var b=items[idx],img=b.querySelector('img');large.style.opacity=0;var src=img.currentSrc||img.src;var n=new Image();n.onload=function(){large.src=src;large.alt=img.alt;large.style.opacity=1};n.src=src;caption.textContent=b.dataset.caption||img.alt;if(count)count.textContent=(idx+1)+' / '+items.length}
  items.forEach(function(b,i){b.addEventListener('click',function(){origin=b;show(i);dialog.showModal()})});
  var prev=d.querySelector('#lb-prev'),next=d.querySelector('#lb-next');
  if(prev)prev.addEventListener('click',function(){show(idx-1)});
  if(next)next.addEventListener('click',function(){show(idx+1)});
  d.querySelector('#close-lightbox').addEventListener('click',function(){dialog.close()});
  dialog.addEventListener('click',function(e){if(e.target===dialog)dialog.close()});
  dialog.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1)});
  dialog.addEventListener('close',function(){if(origin)origin.focus()});
  var sx=null;dialog.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  dialog.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>45)show(idx+(dx<0?1:-1));sx=null});
}

/* YouTube: click-to-play facades and modal player for showreel cards */
function embed(id){return 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0'}
d.querySelectorAll('.yt-facade').forEach(function(btn){btn.addEventListener('click',function(){var f=d.createElement('iframe');f.src=embed(btn.dataset.id);f.title=btn.getAttribute('aria-label')||'YouTube video';f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';f.allowFullscreen=true;btn.replaceWith(f)})});
var vm=d.querySelector('#video-modal');
if(vm&&typeof vm.showModal==='function'){
  var holder=vm.querySelector('.video-frame');
  d.querySelectorAll('[data-yt]').forEach(function(a){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();holder.innerHTML='<iframe src="'+embed(a.dataset.yt)+'" title="'+(a.dataset.title||'Video')+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';vm.showModal()})});
  vm.querySelector('.vm-close').addEventListener('click',function(){vm.close()});
  vm.addEventListener('click',function(e){if(e.target===vm)vm.close()});
  vm.addEventListener('close',function(){holder.innerHTML=''});
}

/* Booking form -> WhatsApp */
var form=d.querySelector('#booking-form');
if(form)form.addEventListener('submit',function(e){e.preventDefault();var val=function(id){var el=d.getElementById(id);return el?el.value.trim():''};var message=['Hello Mohit Shewani / Devansh Creative Arts,','I would like to enquire about a booking.','Name: '+val('name'),'Interested in: '+val('type'),'City / venue: '+val('city'),val('date')?'Event date: '+val('date'):'',val('details')?'Details: '+val('details'):''].filter(Boolean).join('\n');window.open('https://wa.me/917898018123?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');var st=form.querySelector('.form-status');if(st){st.hidden=false;st.textContent='Thank you. WhatsApp has opened with your enquiry. Press Send there and our team will reply. If WhatsApp did not open, call +91 78980 18123.'}});
})();
