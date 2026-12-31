(function(){
var G=window.gsap,ST=window.ScrollTrigger,P=window.PRODUCTS||[],$=function(s){return document.querySelector(s)};
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var src=function(p){return 'assets/'+(p.mode==='photo'?'orig/':'p/')+p.id+'.webp'};
var el=function(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild};
/* outfit builder */
var sec=el('<section class="fit" id="outfit"><h2>Build your fit.</h2><div class="fit-stage"></div><p class="fit-total"></p></section>');
$('#collection').before(sec);
var pick=[];
[['Jacket',['Jackets']],['Top',['T-Shirts','Sweatshirts','Hoodies']],['Bottom',['Pants','Shorts']]].forEach(function(s,i){
  var list=P.filter(function(p){return s[1].indexOf(p.cat)>-1});if(!list.length)return;
  var row=el('<div class="fit-row"><button type="button" aria-label="Previous '+s[0]+'">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" aria-label="Next '+s[0]+'">›</button></div>');
  var n=0,img=row.querySelector('img');
  function show(d){n=(n+d+list.length)%list.length;var p=list[n];pick[i]=p;img.src=src(p);row.querySelector('figcaption').textContent=s[0]+' · '+p.name;
    sec.querySelector('.fit-total').textContent='Total EGP '+pick.reduce(function(t,x){return t+(x?x.price:0)},0).toLocaleString('en-US');
    if(G&&d)G.fromTo(img,{x:d*90,rotation:d*8,opacity:0},{x:0,rotation:0,opacity:1,duration:.6,ease:'back.out(1.6)'})}
  var b=row.querySelectorAll('button');b[0].onclick=function(){show(-1)};b[1].onclick=function(){show(1)};
  sec.querySelector('.fit-stage').appendChild(row);show(0);
});
/* magnifier */
var lens=el('<div class="lens"></div>');document.body.appendChild(lens);
['#wrImg'].forEach(function(id){var i=$(id);
  i.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var r=i.getBoundingClientRect(),k=Math.min(r.width/i.naturalWidth,r.height/i.naturalHeight),w=i.naturalWidth*k,h=i.naturalHeight*k,x=e.clientX-r.left-(r.width-w)/2,y=e.clientY-r.top-(r.height-h)/2;
    lens.style.cssText='display:block;left:'+(e.clientX-90)+'px;top:'+(e.clientY-90)+'px;background-image:url("'+i.src+'");background-size:'+w*2.5+'px '+h*2.5+'px;background-position:'+(90-x*2.5)+'px '+(90-y*2.5)+'px'});
  i.addEventListener('pointerleave',function(){lens.style.display='none'})});
if(!G||calm)return;
/* card grows into the product page */
$('#grid').addEventListener('click',function(e){var card=e.target.closest('.card');if(!card)return;var i=card.querySelector('img'),r=i.getBoundingClientRect();
  var c=i.cloneNode();c.className='fly';c.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';document.body.appendChild(c);
  G.set('#pdpImg',{opacity:0});
  setTimeout(function(){var t=$('#pdpSizer').getBoundingClientRect();G.to(c,{left:t.left,top:t.top,width:t.width,height:t.height,duration:.75,ease:'expo.inOut',onComplete:function(){G.set('#pdpImg',{opacity:1});c.remove()}})},60)},true);
/* smooth scroll */
['#cart','#pdp'].forEach(function(s){$(s).setAttribute('data-lenis-prevent','')});
if(!ST)return;G.registerPlugin(ST);
/* cards drop in one by one */
var trig=[];
function cards(){trig.forEach(function(t){t.kill()});G.set('#grid .card',{opacity:0});trig=ST.batch('#grid .card',{start:'top 92%',once:true,onEnter:function(b){G.fromTo(b,{y:90,rotation:-4,opacity:0},{y:0,rotation:0,opacity:1,duration:.8,stagger:.08,ease:'back.out(1.4)',clearProps:'transform'})}})}
new MutationObserver(cards).observe($('#grid'),{childList:true});cards();
addEventListener('load',function(){ST.refresh()});
})();
