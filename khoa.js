/* Mã lớp. bai/lop.json giữ chìa của từng band, mỗi lớp một dòng, khóa bằng mã của lớp đó.
   Band chưa tới lịch thì không có chìa hoặc chưa tới ngày mở. Ngày lấy từ máy chủ, không lấy từ máy học sinh */
const KHOA=(()=>{const K='ht-ma-lop',L='ht-lop',S=crypto.subtle,un=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16)),hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),nz=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const h=/^#ma=([\w-]+)$/.exec(location.hash);if(h){try{localStorage.setItem(K,nz(h[1]));localStorage.removeItem(L)}catch(e){}history.replaceState(null,'',location.pathname+location.search+(document.getElementById('app')?'':'#reading'))}
const dang=mo=>Object.keys(mo).filter(x=>+x).sort((a,b)=>b-a)[0]||'';
const giai=async(k,b)=>S.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await S.importKey('raw',k,'AES-GCM',false,['decrypt']),b.slice(12));
const get=()=>{try{return localStorage.getItem(K)||''}catch(e){return''}},lop=()=>{try{return JSON.parse(localStorage.getItem(L))}catch(e){return null}};
async function vao(code){code=nz(code);if(!code)throw Error('ma');let r,D;try{r=await fetch('bai/lop.json',{cache:'no-store'});if(!r.ok)throw 0;D=await r.json()}catch(e){throw Error('net')}
const day=new Date(r.headers.get('date')||Date.now()).toLocaleDateString('sv',{timeZone:'Asia/Ho_Chi_Minh'}),b=new Uint8Array(await S.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:310000,salt:un('1a219b44cc68f061fe31f818a81410c2')},await S.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']),384)),e=D.find(x=>x.i===hex(b.slice(32)));
if(!e){if(get()===code)thoat();throw Error('ma')}
const o=JSON.parse(new TextDecoder().decode(await giai(b.slice(0,32),un(e.d)))),mo={};for(const x in o.k)if(o.k[x][0]<=day)mo[x]=o.k[x][1];
try{localStorage.setItem(K,code);localStorage.setItem(L,JSON.stringify({lop:o.lop,mo:Object.keys(mo),dang:dang(mo)}))}catch(e){}return{lop:o.lop,mo,dang:dang(mo)}}
/* bài nằm ngoài tiến độ: thay ô nhập mã bằng ô Giới hạn truy cập */
const chan=(el,e)=>{let en=0;try{en=JSON.parse(localStorage.getItem('ht-caidat')).lang==='en'}catch(x){}const es=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),v=(a,b)=>en?b:a,nghe=/^nghe-|listening/.test(location.pathname.split('/').pop());
el.innerHTML=`<div style="display:flex;align-items:center;gap:16px"><span style="flex:none;display:grid;place-items:center;width:60px;height:60px;border-radius:50%;background:#171313"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" style="fill:none;stroke:#ffe14d;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><rect x="5" y="10.500" width="14" height="9.500" rx="2"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/></svg></span><h2 style="margin:0">${v('Giới hạn truy cập','Access limited')}</h2></div><p style="margin:16px 0;line-height:1.55">${v(`Lớp ${es(e.lop)} đang học band ${es(e.dang)}. Chưa thể truy cập vào bài này được vì nằm ngoài tiến độ.`,`Class ${es(e.lop)} is studying band ${es(e.dang)}. You cannot open this lesson because it is outside your class schedule.`)}</p><p style="display:flex;flex-wrap:wrap;gap:10px;margin:0"><a class="big" style="display:grid;place-items:center;padding:0 22px;text-decoration:none" href="index.html#${nghe?'full-bai-lo-trinh':'reading-lo-trinh'}">${v('Về lộ trình học','Back to the course')}</a><button type="button" class="big alt" style="padding:0 22px">${v('Đổi mã','Change code')}</button></p>`;
el.querySelector('button').onclick=()=>{thoat();location.reload()};el.hidden=false};
const thoat=()=>{try{localStorage.removeItem(K);localStorage.removeItem(L)}catch(e){}};
/* mở một bài: trả về phần dữ liệu đã giải mã. Lỗi: ma (mã sai), band (lớp chưa tới band này), net (mạng) */
const bai=async(code,band,url)=>{const o=await vao(code),k=o.mo[band];if(!k){const e=Error('band');e.lop=o.lop;e.dang=o.dang;throw e}let b;try{const r=await fetch(url);if(!r.ok)throw 0;b=await r.arrayBuffer()}catch(e){throw Error('net')}return new TextDecoder().decode(await giai(un(k),b))};
/* tệp băng: chìa đã mở một lần thì giữ trong trang, khỏi tính lại */
let KM=null;const tep=async(code,band,url)=>{const o=await(KM??=vao(code).catch(e=>{KM=null;throw e})),k=o.mo[band];if(!k)throw Error('band');const r=await fetch(url);if(!r.ok)throw Error('net');return giai(un(k),await r.arrayBuffer())};
return{tep,get,lop,vao,bai,thoat,chan}})();

/* nút quay về dùng chung */
document.head.append(Object.assign(document.createElement('script'),{src:'ve.js'}));
