(function(){
var $=function(s){return document.querySelector(s)},G=window.gsap;
/* 3 the piece leaves the rail and lands in the big view */
$('#hangers').addEventListener('click',function(e){var h=e.target.closest('.hanger');if(!h||!G)return;var i=h.querySelector('img'),r=i.getBoundingClientRect(),c=i.cloneNode();
  c.style.cssText='position:fixed;z-index:200;pointer-events:none;object-fit:contain;object-position:top;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';document.body.appendChild(c);
  var t=$('#wrImg').getBoundingClientRect();G.set('#wrSizer',{opacity:0});
  G.to(c,{left:t.left,top:t.top,width:t.width,height:t.height,duration:.7,ease:'power3.inOut',onComplete:function(){G.set('#wrSizer',{opacity:1});c.remove()}})},true);
/* 5 night shop */
var b=document.createElement('button');b.type='button';b.className='night-btn';
function set(n){document.body.classList.toggle('night',n);b.textContent=n?'☀':'☾';b.setAttribute('aria-label',n?'Day mode':'Night mode')}
var saved=false;try{saved=localStorage.getItem('mm_night')==='1'}catch(e){}
set(saved);$('.tools').prepend(b);
b.onclick=function(){var n=!document.body.classList.contains('night');set(n);try{localStorage.setItem('mm_night',n?'1':'0')}catch(e){}};
})();
