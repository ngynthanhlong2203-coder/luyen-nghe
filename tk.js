/* Tài khoản học sinh: đăng nhập Google, gửi kết quả làm bài về Firebase để giáo viên theo dõi.
   Bài vẫn chạy bình thường khi không đăng nhập hoặc Firebase lỗi. Kết quả đọc từ các khóa "<bài>-log" trên máy,
   mỗi dòng: [điểm, giây, lúc, _, _, câu sai]. Chỉ gửi những lượt làm sau lúc đăng nhập. */
window.HTTK||(window.HTTK=(()=>{
if(window!==top)return{};
const MO=true; /* Mr bật cho mọi người 2/1/2027; false thì chỉ máy nào mở ?taikhoan mới thấy nút */
const V='https://www.gstatic.com/firebasejs/13.5.1/firebase-',CFG={apiKey:'AIzaSyDcIk1mkasaacos0rk6sLcwU2L48A8ypGk',authDomain:'hothanh-luyende.firebaseapp.com',projectId:'hothanh-luyende',appId:'1:378587076228:web:80a020dcf0564268d094d1'};
const doc_=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},ghi=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
if(/[?&]taikhoan\b/.test(location.search))ghi('ht-tk-thu',1);
let F;const fb=()=>F||(F=Promise.all(['app','auth','firestore-lite'].map(m=>import(V+m+'.js'))).then(([a,u,d])=>{const app=a.initializeApp(CFG),auth=u.getAuth(app);return{u,d,auth,db:d.getFirestore(app)}}).catch(e=>{F=null;throw e}));
const nguoi=async()=>{const f=await fb();await f.auth.authStateReady();return f};

/* ---------- gửi kết quả ---------- */
const bo=new Set();let dang=false;
const cho=()=>{const t=doc_('ht-tk');if(!t||!t.lop)return[];const da=new Set(doc_('ht-tk-da')||[]),ra=[],ten=[];
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.endsWith('-log'))ten.push(k.slice(0,-4))}}catch(e){}
  for(const bai of ten){const L=doc_(bai+'-log');if(!Array.isArray(L))continue;const me=/^(.+?)p[1-3]$/.exec(bai),cha=me&&doc_(me[1]+'-log');
    for(const x of L){if(!Array.isArray(x)||!(x[2]>=t.tu))continue;
      /* passage làm trong đề đủ đã được tính ở lượt của cả đề */
      if(Array.isArray(cha)&&cha.some(c=>Math.abs(c[2]-x[2])<20000))continue;
      const id=t.uid+'_'+bai+'_'+x[2];if(da.has(id)||bo.has(id))continue;
      ra.push([id,{uid:t.uid,lop:t.lop,bai,diem:x[0]|0,giay:x[1]==null?null:x[1]|0,luc:x[2],sai:Array.isArray(x[5])?x[5].map(Number).filter(Number.isInteger).slice(0,40):[]}])}}
  return ra};
async function gui(){if(dang)return;const ds=cho();if(!ds.length)return;dang=true;
  try{const{d,auth,db}=await nguoi();if(!auth.currentUser||auth.currentUser.uid!==doc_('ht-tk').uid)return;
    for(const[id,v]of ds){try{await d.setDoc(d.doc(db,'luot',id),v);ghi('ht-tk-da',[...(doc_('ht-tk-da')||[]),id].slice(-600))}catch(e){if(e.code==='permission-denied'||e.code==='invalid-argument')bo.add(id);else break}}
  }catch(e){}finally{dang=false}}
setTimeout(gui,1500);setInterval(gui,6000);document.addEventListener('visibilitychange',gui);

/* ---------- mã riêng: tra tên theo mã, rồi ghép tài khoản Google vào tên đó ---------- */
const sach=m=>String(m||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const moiVe=()=>{dispatchEvent(new Event('httk'));dispatchEvent(new Event('pageshow'))};
async function tra(ma){ma=sach(ma);const{d,db,auth}=await nguoi();if(ma.length!==8||!auth.currentUser)throw Error('ma');
  try{const s=await d.getDoc(d.doc(db,'ma',ma));if(!s.exists())throw Error('ma');return{...s.data(),ma}}catch(e){throw e.code==='permission-denied'?Error('ma'):e}}
async function ghep(v){const{d,db,auth}=await nguoi(),U=auth.currentUser;
  if(v.uid!==U.uid)try{await d.updateDoc(d.doc(db,'ma',v.ma),{uid:U.uid,email:U.email});v.uid=U.uid}catch(e){throw e.code==='permission-denied'?Error('ma'):e}
  await KHOA.vao(v.maLop);await d.setDoc(d.doc(db,'hocsinh',U.uid),{ten:v.ten,lop:v.lop,ma:v.maLop,email:U.email,tao:Date.now()});
  ghi('ht-tk',{uid:U.uid,ten:v.ten,lop:v.lop,tu:Date.now()});ghi('ht-cho',null);moiVe()}
async function thoat(){try{const{u,auth}=await nguoi();await u.signOut(auth)}catch(e){}
  if(doc_('ht-gv')?.mo)KHOA.thoat();for(const k of['ht-gv','ht-tk','ht-tk-da','ht-cho'])ghi(k,null);localStorage.removeItem('ht-anh');moiVe()}
/* thầy gỡ ghép thì lần mở trang sau tài khoản đó phải nhập mã lại */
async function conTrongLop(){const t=doc_('ht-tk');if(!t)return;try{const{d,db,auth}=await nguoi(),U=auth.currentUser;if(!U||U.uid!==t.uid)return;
  const s=await d.getDoc(d.doc(db,'hocsinh',U.uid));if(!s.exists()){ghi('ht-tk',null);ghi('ht-cho',{email:U.email});moiVe()}}catch(e){}}

/* ---------- nút và hộp đăng nhập, chỉ có ở trang chính ---------- */
const trang=()=>{const o=document.querySelector('header .tkt');if(!o||!/\/(index\.html)?$/.test(location.pathname)||!(MO||doc_('ht-tk-thu')||doc_('ht-tk')))return;
  const en=()=>(doc_('ht-caidat')||{}).lang==='en',T=(v,e)=>en()?e:v,es=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  document.head.insertAdjacentHTML('beforeend','<style>#tkb{min-height:40px;max-width:190px;padding:0 12px;border:2px solid currentColor;border-radius:10px;background:none;color:inherit;font:600 14px/1.2 inherit;font-family:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}#tkb:not(.tron){height:46px;padding:0 18px;border-color:#fff;border-radius:8px;background:#ffc400;color:#1d1313;font-size:15px;font-weight:700}#tkb:not(.tron):hover{background:#ffd84d}@media(max-width:479px){#tkb:not(.tron){padding:0 11px;font-size:14px}}#tkb.tron{width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;background:#171313;border-color:#fff;color:#fff}#tkb img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover}#tkd .anh{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin:0 0 14px}#tkd .anh img,#tkd .anh i{width:64px;height:64px;border-radius:50%;object-fit:cover;background:#171313;color:#fff;display:grid;place-items:center;font:700 20px inherit;font-style:normal}#tkd .anh label{display:inline-grid;margin:0;min-height:44px;place-items:center;padding:0 14px;border:2px solid var(--line);border-radius:10px;cursor:pointer;font-size:14px}#tkd .anh input{position:absolute;opacity:0;width:1px;height:1px;min-height:0}#tkd .anh label:focus-within{outline:3px solid #a3161b}#tkd .anh button{min-height:44px;border:0;background:none;color:var(--ink);text-decoration:underline;font:inherit;cursor:pointer}#tkd{width:min(420px,calc(100vw - 32px));padding:22px;border:1px solid var(--line);border-radius:16px;background:var(--card);color:var(--ink)}#tkd::backdrop{background:rgba(0,0,0,.55)}#tkd h2{margin:0 0 10px;font-size:21px}#tkd p{margin:0 0 14px;line-height:1.55}#tkd label{display:grid;gap:4px;margin:0 0 12px;font-weight:600}#tkd input{min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit;font-size:16px}#tkd .h{display:flex;flex-wrap:wrap;gap:10px}#tkd .h>*{min-height:44px;padding:0 18px;border:2px solid #a3161b;border-radius:10px;background:#a3161b;color:#fff;font:600 15px/40px inherit;font-family:inherit;text-decoration:none;cursor:pointer}#tkd .h>a{display:inline-grid;place-items:center}#tkd .h>.p{background:none;color:var(--ink)}#tkd .l{color:var(--no);font-weight:600}</style>');
  const b=document.createElement('button'),D=document.createElement('dialog');b.id='tkb';b.type='button';D.id='tkd';o.append(b);document.body.append(D);
  const chu=n=>String(n||'').trim().split(/\s+/).slice(-2).map(x=>x[0]||'').join('').toUpperCase();
  const nhan=()=>{const c=doc_('ht-cho'),t=doc_('ht-tk')||doc_('ht-gv')||(c&&{ten:c.email}),a=localStorage.getItem('ht-anh');b.classList.toggle('tron',!!t);b.setAttribute('aria-label',t?T('Hồ sơ của ','Profile of ')+t.ten:T('Đăng nhập','Sign in'));if(!t)b.textContent=T('Đăng nhập','Sign in');else if(a&&a.startsWith('data:image/'))b.innerHTML=`<img alt="" src="${es(a)}">`;else b.textContent=chu(t.ten)};nhan();fb().catch(()=>{});
  const ve=(h,n)=>{D.innerHTML=h+`<div class="h">${n}<button type="button" class="p" data-x>${T('Đóng','Close')}</button></div>`;D.querySelector('[data-x]').onclick=()=>D.close();D.open||D.showModal()};
  const loi=m=>{let p=D.querySelector('.l');if(!p){p=document.createElement('p');p.className='l';p.setAttribute('role','alert');D.querySelector('.h').before(p)}p.textContent=m};
  const app=/FBAN|FBAV|Messenger|Zalo|Instagram/i.test(navigator.userAgent);
  async function laGV(){try{const{d,db}=await nguoi();await Promise.any(['IE2601','IE2602','IE2603'].map(l=>d.getDocs(d.query(d.collection(db,'hocsinh'),d.where('lop','==',l),d.limit(1)))));return true}catch(e){return false}}
  /* giáo viên khỏi gõ mã: mã giáo viên cất ở giaovien/khoa, luật chỉ cho Gmail giáo viên đọc và ghi.
     Máy nào đang có sẵn mã thì gửi lên một lần, máy khác đăng nhập Gmail là tự mở hết bài. Luật chưa cho thì bỏ qua. */
  async function moKhoa(){try{const{d,db}=await nguoi(),r=d.doc(db,'giaovien','khoa'),l=KHOA.lop();
    if(l&&l.lop==='Mr'){await d.setDoc(r,{ma:KHOA.get()});return}
    const s=await d.getDoc(r);if(!s.exists())return;await KHOA.vao(s.data().ma);ghi('ht-gv',{...doc_('ht-gv'),mo:1});dispatchEvent(new Event('pageshow'))}catch(e){}}
  async function xong(){const t=doc_('ht-tk'),gv=await laGV(),anh=localStorage.getItem('ht-anh');ve(`<h2>${es(t?t.ten:T('Giáo viên','Teacher'))}</h2><p>${t?T(`Lớp ${es(t.lop)}. Kết quả làm bài từ giờ được gửi cho giáo viên.`,`Class ${es(t.lop)}. New results are sent to your teacher.`):T('Đã đăng nhập.','Signed in.')}</p>`+(t?`<div class="anh">${anh&&anh.startsWith('data:image/')?`<img alt="" src="${es(anh)}">`:`<i>${es(chu(t.ten))}</i>`}<label>${T('Đăng ảnh đại diện','Upload a photo')}<input type="file" accept="image/*" id="tka"></label>${anh?`<button type="button" data-bo>${T('Bỏ ảnh, dùng lại chữ cái','Remove photo')}</button>`:''}</div><p style="font-size:13px">${T('Ảnh chỉ lưu trên máy này, không gửi đi đâu.','The photo stays on this device only.')}</p>`:''),(gv?`<a href="gv.html">${T('Trang giáo viên','Teacher page')}</a>`:'')+`<button type="button" data-ra>${T('Đăng xuất','Sign out')}</button>`);
    const o=D.querySelector('#tka');if(o)o.onchange=()=>{const f=o.files[0];if(!f)return;const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const c=document.createElement('canvas'),m=Math.min(i.width,i.height);c.width=c.height=160;c.getContext('2d').drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,160,160);URL.revokeObjectURL(u);try{localStorage.setItem('ht-anh',c.toDataURL('image/jpeg',.85))}catch(e){return loi(T('Máy hết chỗ, chưa lưu được ảnh.','Not enough space to save the photo.'))}nhan();xong()};i.onerror=()=>{URL.revokeObjectURL(u);loi(T('Không đọc được ảnh này.','Could not read that image.'))};i.src=u};
    const x=D.querySelector('[data-bo]');if(x)x.onclick=()=>{localStorage.removeItem('ht-anh');nhan();xong()};
    D.querySelector('[data-ra]').onclick=async()=>{await thoat();D.close()}}
  async function hoSo(){const{d,db,auth}=await nguoi(),U=auth.currentUser;const s=await d.getDoc(d.doc(db,'hocsinh',U.uid));
    if(s.exists()){const v=s.data();ghi('ht-cho',null);ghi('ht-tk',{uid:U.uid,ten:v.ten,lop:v.lop,tu:Date.now()});nhan();return xong()}
    if(await laGV()){ghi('ht-cho',null);ghi('ht-gv',{ten:'Giáo viên'});nhan();await moKhoa();return xong()}
    ghi('ht-cho',{email:U.email});D.close();if(location.hash!=='#lo-trinh')location.hash='lo-trinh';moiVe()}
  async function mo(){let f;try{f=await nguoi()}catch(e){return ve(`<h2>${T('Chưa kết nối được','Cannot connect')}</h2><p>${T('Em vẫn làm bài bình thường, lúc khác đăng nhập lại nhé.','You can still do lessons. Try signing in later.')}</p>`,'')}
    if(f.auth.currentUser)return doc_('ht-tk')||doc_('ht-gv')?xong():hoSo();
    ghi('ht-cho',null);
    ve(`<h2>${T('Đăng nhập','Sign in')}</h2><p>${T('Trang lưu tên, email, lớp và kết quả làm bài để giáo viên theo dõi.','The site stores your name, email, class and results so your teacher can follow your progress.')}</p>`+(app?`<p class="l">${T('Trình duyệt trong Messenger hay Zalo không đăng nhập Google được. Em mở trang bằng Chrome hoặc Safari nhé.','Google sign-in does not work inside Messenger or Zalo. Open this page in Chrome or Safari.')}</p>`:''),`<button type="button" data-g>${T('Đăng nhập bằng Google','Sign in with Google')}</button>`);
    D.querySelector('[data-g]').onclick=()=>{const p=new f.u.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});f.u.signInWithPopup(f.auth,p).then(hoSo).catch(e=>loi(T('Chưa đăng nhập được','Sign-in failed')+' ('+(e.code||'?')+')'))}}
  b.onclick=mo;addEventListener('httk',nhan);conTrongLop();if(doc_('ht-gv'))nguoi().then(f=>f.auth.currentUser&&moKhoa()).catch(()=>{});document.getElementById('lang')?.addEventListener('click',()=>setTimeout(nhan))};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',trang):trang();
return{fb,nguoi,tra,ghep,thoat}})());
