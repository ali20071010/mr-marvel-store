(function(){
var $=function(s){return document.querySelector(s)},G=window.gsap;
if(!G||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var hero=$('#hero'),img=$('#stageImg'),stage=$('#stage'),bg=$('#heroBg b'),rail=$('#hangers'),cab=$('#wrCabinet');
/* 6 spotlight */
hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();hero.style.setProperty('--mx',e.clientX-r.left+'px');hero.style.setProperty('--my',e.clientY-r.top+'px')});
/* 5 category name behind the piece */
function label(){var src=img.getAttribute('src')||'',p=(window.PRODUCTS||[]).find(function(x){return src.indexOf(x.id+'.')>-1});if(p&&bg){bg.textContent=p.cat.toUpperCase();G.fromTo(bg,{x:120,opacity:0},{x:0,opacity:1,duration:1,ease:'expo.out'})}}
new MutationObserver(label).observe(img,{attributes:true,attributeFilter:['src']});label();
/* 360 spin */
var b=document.createElement('button');b.type='button';b.className='spin-btn';b.textContent='360°';stage.appendChild(b);
b.onclick=function(){G.fromTo('#stageSizer',{rotationY:0},{rotationY:360,transformPerspective:900,duration:1.6,ease:'power2.inOut'})};
/* 2 wardrobe opening */
var open=cab.classList.contains('is-open');
new MutationObserver(function(){var now=cab.classList.contains('is-open');if(now&&!open){cab.classList.add('burst');setTimeout(function(){cab.classList.remove('burst')},1500);swing(14)}open=now}).observe(cab,{attributes:true,attributeFilter:['class']});
function swing(a){G.fromTo('#hangers .h-float',{rotation:a},{rotation:0,duration:2,stagger:.06,ease:'elastic.out(1,.25)',overwrite:true})}
/* 3 drag the rail */
var down=false,x=0,moved=0;
rail.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;x=e.clientX;moved=0});
addEventListener('pointermove',function(e){if(!down)return;var d=e.clientX-x;x=e.clientX;moved+=Math.abs(d);rail.scrollLeft-=d;G.to('#hangers .h-float',{rotation:Math.max(-12,Math.min(12,d*.6)),duration:.3,overwrite:true})});
addEventListener('pointerup',function(){if(down&&moved>5)swing(8);down=false});
rail.addEventListener('click',function(e){if(moved>5){e.stopPropagation();e.preventDefault();moved=0}},true);
/* 4 fly to bag */
[['#wrAdd','#wrImg'],['#pdpAdd','#pdpImg']].forEach(function(a){$(a[0]).addEventListener('click',function(){var s=$(a[1]),r=s.getBoundingClientRect(),t=$('#bagBtn').getBoundingClientRect(),c=s.cloneNode();c.removeAttribute('id');c.style.cssText='position:fixed;z-index:300;pointer-events:none;object-fit:contain;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';document.body.appendChild(c);G.to(c,{x:t.left+t.width/2-r.left-r.width/2,y:t.top+t.height/2-r.top-r.height/2,scale:.08,rotation:25,duration:.9,ease:'power3.in',onComplete:function(){c.remove();G.fromTo('#bagBtn',{scale:1.6},{scale:1,duration:.6,ease:'back.out(3)'})}})})});
/* 1 fitting-room curtain, once */
var io=new IntersectionObserver(function(en){if(!en[0].isIntersecting)return;io.disconnect();[0,1].forEach(function(i){var c=document.createElement('div');c.className='cloth';c.style[i?'right':'left']=0;document.body.appendChild(c);G.fromTo(c,{xPercent:i?101:-101},{xPercent:0,duration:.45,ease:'power2.in',onComplete:function(){G.to(c,{xPercent:i?101:-101,duration:.9,delay:.1,ease:'power3.inOut',onComplete:function(){c.remove()}})}})})},{threshold:.3});io.observe($('#wardrobe'));
/* menu links filter the collection */
document.querySelectorAll('.menu a[href="#collection"]').forEach(function(a){a.addEventListener('click',function(){var f=[].find.call(document.querySelectorAll('#filters button'),function(n){return n.textContent.indexOf(a.textContent)===0});if(f)f.click()})});
})();
