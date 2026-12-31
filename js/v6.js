(function(){
var G=window.gsap,ST=window.ScrollTrigger,P=window.PRODUCTS||[],$=function(s){return document.querySelector(s)};
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var src=function(p){return 'assets/'+(p.mode==='photo'?'orig/':'p/')+p.id+'.webp'};
var el=function(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild};
/* put each hanger hook on the garment's own neck */
var NECK={"01":[0.539,0.032],"02":[0.469,0.029],"03":[0.5,0.031],"04":[0.494,0.029],"05":[0.501,0.03],"06":[0.499,0.03],"07":[0.59,0.0],"08":[0.489,0.03],"09":[0.511,0.03],"10":[0.5,0.03],"11":[0.502,0.029],"12":[0.483,0.074],"13":[0.49,0.031],"14":[0.478,0.031],"15":[0.489,0.127],"16":[0.491,0.039],"17":[0.499,0.046],"18":[0.504,0.03],"19":[0.336,0.0],"20":[0.515,0.029],"21":[0.714,0.029],"22":[0.502,0.043],"23":[0.522,0.03],"24":[0.5,0.0],"25":[0.591,0.0],"26":[0.616,0.036],"27":[0.501,0.03],"28":[0.484,0.0],"29":[0.502,0.059],"30":[0.487,0.0],"hoodies-01":[0.523,0.032],"hoodies-02":[0.509,0.024],"hoodies-03":[0.527,0.024],"hoodies-04":[0.483,0.046],"hoodies-05":[0.511,0.024],"hoodies-06":[0.515,0.024],"hoodies-07":[0.427,0.0],"hoodies-08":[0.6,0.0],"hoodies-09":[0.408,0.0],"hoodies-10":[0.41,0.0],"hoodies-11":[0.476,0.0],"hoodies-12":[0.399,0.001],"hoodies-13":[0.513,0.005],"hoodies-14":[0.515,0.001],"hoodies-15":[0.556,0.063],"hoodies-16":[0.465,0.001],"hoodies-17":[0.543,0.038],"hoodies-18":[0.498,0.03],"hoodies-19":[0.492,0.0],"hoodies-20":[0.49,0.0],"jackets-01":[0.446,0.041],"jackets-02":[0.522,0.053],"jackets-03":[0.522,0.037],"jackets-04":[0.496,0.035],"jackets-05":[0.612,0.033],"jackets-06":[0.509,0.043],"jackets-07":[0.5,0.037],"jackets-08":[0.512,0.001],"jackets-09":[0.436,0.001],"jackets-10":[0.525,0.0],"jackets-11":[0.449,0.001],"jackets-12":[0.504,0.034],"jackets-13":[0.521,0.001],"jackets-14":[0.425,0.0],"jackets-15":[0.309,0.0],"jackets-16":[0.506,0.027],"jackets-17":[0.472,0.045],"jackets-18":[0.502,0.026],"jackets-19":[0.458,0.064],"jackets-20":[0.485,0.072],"sweatshirts-01":[0.546,0.045],"sweatshirts-02":[0.552,0.052],"sweatshirts-03":[0.547,0.052],"sweatshirts-04":[0.482,0.255],"sweatshirts-05":[0.256,0.076],"sweatshirts-06":[0.501,0.027],"sweatshirts-07":[0.472,0.0],"sweatshirts-08":[0.501,0.025],"sweatshirts-11":[0.686,0.054],"sweatshirts-12":[0.412,0.0],"sweatshirts-13":[0.541,0.027],"sweatshirts-14":[0.499,0.026],"sweatshirts-15":[0.495,0.029],"sweatshirts-16":[0.482,0.0],"sweatshirts-18":[0.513,0.029],"sweatshirts-19":[0.509,0.026],"sweatshirts-20":[0.497,0.032],"tshirts-01":[0.613,0.0],"tshirts-02":[0.649,0.0],"tshirts-03":[0.309,0.045],"tshirts-04":[0.583,0.02],"tshirts-05":[0.518,0.002],"tshirts-06":[0.307,0.002],"tshirts-07":[0.561,0.049],"tshirts-08":[0.493,0.025],"tshirts-09":[0.497,0.026],"tshirts-10":[0.491,0.025],"tshirts-11":[0.501,0.05],"tshirts-12":[0.45,0.0],"tshirts-13":[0.445,0.0],"tshirts-14":[0.162,0.0],"tshirts-15":[0.52,0.001],"tshirts-16":[0.339,0.0],"tshirts-17":[0.425,0.0],"tshirts-18":[0.277,0.0],"tshirts-19":[0.503,0.0],"tshirts-20":[0.489,0.046]},rail=$('#hangers');
function fit(){[].forEach.call(rail.children,function(h){var i=h.querySelector('img'),n=NECK[h.dataset.id];if(!i||!n)return;
  function go(){var W=i.clientWidth,k=Math.min(W/i.naturalWidth,i.clientHeight/i.naturalHeight),w=i.naturalWidth*k;h.style.setProperty('--hx',(W-w)/2+n[0]*w+'px');i.style.marginTop=-n[1]*i.naturalHeight*k+'px'}
  i.complete&&i.naturalWidth?go():i.addEventListener('load',go,{once:true})})}
new MutationObserver(fit).observe(rail,{childList:true});addEventListener('resize',fit);fit();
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
