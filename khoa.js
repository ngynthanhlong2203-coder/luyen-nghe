/* Mã lớp. bai/lop.json giữ chìa của từng band, mỗi lớp một dòng, khóa bằng mã của lớp đó.
   Band chưa tới lịch thì không có chìa hoặc chưa tới ngày mở. Ngày lấy từ máy chủ, không lấy từ máy học sinh */
const KHOA=(()=>{const K='ht-ma-lop',L='ht-lop',S=crypto.subtle,un=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16)),hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),nz=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const h=/^#ma=([\w-]+)$/.exec(location.hash);if(h){try{localStorage.setItem(K,nz(h[1]));localStorage.removeItem(L)}catch(e){}history.replaceState(null,'',location.pathname+location.search+(document.getElementById('app')?'':'#reading'))}
const giai=async(k,b)=>S.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await S.importKey('raw',k,'AES-GCM',false,['decrypt']),b.slice(12));
const get=()=>{try{return localStorage.getItem(K)||''}catch(e){return''}},lop=()=>{try{return JSON.parse(localStorage.getItem(L))}catch(e){return null}};
async function vao(code){code=nz(code);if(!code)throw Error('ma');let r,D;try{r=await fetch('bai/lop.json',{cache:'no-store'});if(!r.ok)throw 0;D=await r.json()}catch(e){throw Error('net')}
const day=new Date(r.headers.get('date')||Date.now()).toLocaleDateString('sv',{timeZone:'Asia/Ho_Chi_Minh'}),b=new Uint8Array(await S.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:310000,salt:un('1a219b44cc68f061fe31f818a81410c2')},await S.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']),384)),e=D.find(x=>x.i===hex(b.slice(32)));
if(!e){if(get()===code)thoat();throw Error('ma')}
const o=JSON.parse(new TextDecoder().decode(await giai(b.slice(0,32),un(e.d)))),mo={};for(const x in o.k)if(o.k[x][0]<=day)mo[x]=o.k[x][1];
try{localStorage.setItem(K,code);localStorage.setItem(L,JSON.stringify({lop:o.lop,mo:Object.keys(mo)}))}catch(e){}return{lop:o.lop,mo}}
const thoat=()=>{try{localStorage.removeItem(K);localStorage.removeItem(L)}catch(e){}};
/* mở một bài: trả về phần dữ liệu đã giải mã. Lỗi: ma (mã sai), band (lớp chưa tới band này), net (mạng) */
const bai=async(code,band,url)=>{const o=await vao(code),k=o.mo[band];if(!k){const e=Error('band');e.lop=o.lop;throw e}let b;try{const r=await fetch(url);if(!r.ok)throw 0;b=await r.arrayBuffer()}catch(e){throw Error('net')}return new TextDecoder().decode(await giai(un(k),b))};
return{get,lop,vao,bai,thoat}})();
