/* Menu Luyện đề: máy có chuột thì rê là hiện, màn hình chạm thì chạm lần đầu mở, chọn Reading hoặc Listening rồi mới đi */
(()=>{const d=document.querySelector('.tkd'),a=d&&d.querySelector('a'),m=d&&d.querySelector('.tks');if(!d)return;let ch=false;
for(const x of document.querySelectorAll('.tkm>a,.tkd>a'))x.addEventListener('pointerenter',()=>x.title=parseFloat(getComputedStyle(x).fontSize)?'':x.textContent);
const mo=on=>{d.classList.toggle('mo',on);a.setAttribute('aria-expanded',on)};a.setAttribute('aria-expanded','false');a.setAttribute('aria-controls','tks');
a.addEventListener('pointerdown',e=>{ch=e.pointerType!=='mouse';d.classList.remove('dong')});
a.addEventListener('click',e=>{if(ch&&!m.hidden){e.preventDefault();const on=!d.classList.contains('mo');mo(on);if(!on){a.blur();d.classList.add('dong')}ch=false}});
m.addEventListener('click',e=>{if(e.target.closest('a')){mo(false);document.activeElement.blur();d.classList.add('dong')}});
d.addEventListener('pointerleave',()=>d.classList.remove('dong'));d.addEventListener('focusin',()=>d.classList.remove('dong'));
document.addEventListener('pointerdown',e=>{if(!d.contains(e.target))mo(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(d.classList.contains('mo')||d.contains(document.activeElement))){mo(false);d.classList.add('dong')}})})();
/* ngày có luyện nghe chép: phần trăm tăng thì đánh dấu hôm nay, cho lịch trong Lộ trình của tôi */
(()=>{const tong=()=>{let s=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^nghe-.+-v2$/.test(k))for(const v of Object.values((JSON.parse(localStorage.getItem(k))||{}).pc||{}))s+=+v||0}}catch(e){}return s};let cu=tong();
const ghi=()=>{const m=tong();if(m<=cu){cu=m;return}cu=m;try{const d=new Date(),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),L=JSON.parse(localStorage.getItem('ht-ngay'))||[];if(!L.includes(k))localStorage.setItem('ht-ngay',JSON.stringify([...L,k].slice(-730)))}catch(e){}};
setInterval(ghi,5000);addEventListener('pagehide',ghi);document.addEventListener('visibilitychange',ghi)})();
