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
