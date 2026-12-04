/* Launchpad Kasku (gaya SAP Fiori). Simpan sebagai js/launchpad.js, lalu pasang satu baris di kasku.html, setelah semua skrip lain:
   <script src="js/launchpad.js"></script> */
(function(){
'use strict';
if(typeof ganti!=='function'||typeof render!=='function'||typeof JUDUL==='undefined'||typeof IZIN==='undefined'||typeof hitung!=='function'){console.warn('Launchpad: kode Kasku tidak ditemukan, Launchpad tidak dipasang.');return}
var $=function(i){return document.getElementById(i)};

/* ---------- gaya ---------- */
var st=document.createElement('style');
st.textContent='\
.lp-bar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:8px}.lp-bar .cari{flex:1;min-width:200px}\
.lp-g{margin:22px 0 10px;font-size:16px;font-weight:700}\
.lp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:16px}\
.tile{position:relative;display:flex;flex-direction:column;height:168px;padding:14px 16px;text-align:left;color:inherit;background:var(--kartu);border:1px solid transparent;border-radius:16px;box-shadow:var(--bayang);cursor:pointer;transition:transform .15s,border-color .15s}\
.tile:hover,.tile:focus-visible{transform:translateY(-2px);border-color:var(--utama);outline:none}\
.t-j{font-size:14px;font-weight:600}.t-s{font-size:12px;color:var(--abu);margin-top:2px}\
.t-n{margin-top:auto;font-size:34px;font-weight:300;letter-spacing:-.5px;line-height:1.1;white-space:nowrap}\
.t-n small{font-size:13px;font-weight:400;color:var(--abu);margin-left:6px;letter-spacing:0}\
.t-n.k-pos{color:var(--hijau)}.t-n.k-neg{color:var(--merah)}\
.t-c{font-size:12px;color:var(--abu);margin-top:4px;padding-right:30px}\
.t-ik{position:absolute;right:14px;bottom:12px;font-size:22px;opacity:.85}\
.t-aksi{font-size:44px;color:var(--utama)}\
.tile.t-off{opacity:.45}\
.t-ed{position:absolute;right:10px;top:10px;font-size:11px;background:var(--utama2);color:var(--utama);border-radius:10px;padding:2px 8px}\
.lp-kosong{color:var(--abu);padding:24px 0}';
document.head.appendChild(st);

/* ---------- elemen & izin ---------- */
var nav=document.querySelector('nav'),a=document.createElement('a');
a.id='nav-launchpad';a.onclick=function(){ganti('launchpad')};a.innerHTML='<i>🏠</i><span>Launchpad</span>';
nav.insertBefore(a,nav.firstChild);
var box=document.createElement('div');box.id='halamanLaunchpad';box.className='sembunyi';
box.innerHTML='<div class="lp-bar"><input id="lpCari" class="cari" type="search" placeholder="🔍 Cari aplikasi..."><button class="btn" id="lpEdit">✎ Atur tile</button></div><div id="lpIsi"></div>';
document.querySelector('.konten').appendChild(box);
Object.keys(IZIN).forEach(function(r){if(IZIN[r].indexOf('launchpad')<0)IZIN[r].unshift('launchpad')});
JUDUL.launchpad='Launchpad';

/* ---------- penyimpanan preferensi per pengguna ---------- */
function kunci(n){return 'kaskuLP_'+n+'_'+(typeof sesi!=='undefined'&&sesi?sesi.uid:'x')}
function muat(n,d){try{var v=localStorage.getItem(kunci(n));return v?JSON.parse(v):d}catch(e){return d}}
function simpan(n,v){try{localStorage.setItem(kunci(n),JSON.stringify(v))}catch(e){}}

/* ---------- data tile ---------- */
function fmt(n){var s=n<0?'-':'',v=Math.abs(n),f=function(x,d){return s+x.toLocaleString('id-ID',{maximumFractionDigits:d})};
 if(v>=1e9)return[f(v/1e9,1),'Rp M'];if(v>=1e6)return[f(v/1e6,1),'Rp jt'];if(v>=1e3)return[f(v/1e3,0),'Rp rb'];return[s+Math.round(v),'Rp']}
function M(n,c,k){var f=fmt(n);return{x:f[0],u:f[1],c:c,k:k||''}}
function lap(j){return function(){$('jenisLap').value=j;ganti('laporan')}}
function hit(){
 var now=kb(new Date()),bs=bulanData(),f=bs[0]||now,l=bs.length?bs[bs.length-1]:now,mx=l>now?l:now,J=bangunJurnal(mx);
 return{K:hitung(J,f,mx),Kb:hitung(J,now,now),n:data.length,bln:data.filter(function(t){return bulanTrx(t)===now}).length,nj:J.length}
}
var T=[
 {id:'dash',g:'Ringkasan & transaksi',j:'Dashboard',s:'Indikator utama dan arus kas',ik:'📊',iz:'dashboard',a:function(){ganti('dashboard')},v:function(H){return M(H.K.akhir.kas,'Saldo kas',H.K.akhir.kas<0?'neg':'')}},
 {id:'trx',g:'Ringkasan & transaksi',j:'Transaksi',s:'Daftar dan pencarian transaksi',ik:'🧾',iz:'transaksi',a:function(){ganti('transaksi')},v:function(H){return{x:H.n,u:'transaksi',c:H.bln+' pada bulan ini',k:''}}},
 {id:'baru',g:'Ringkasan & transaksi',j:'Transaksi baru',s:'Catat transaksi dengan jurnal otomatis',ik:'➕',iz:'tambah',a:function(){buka()},sym:'+'},
 {id:'ekspor',g:'Ringkasan & transaksi',j:'Ekspor CSV',s:'Unduh semua transaksi',ik:'⬇️',iz:'ekspor',a:function(){ekspor()},sym:'↓'},
 {id:'neraca',g:'Laporan keuangan',j:'Posisi Keuangan',s:'Aset, liabilitas, dan ekuitas',ik:'⚖️',iz:'laporan',a:lap('neraca'),v:function(H){var k=H.K.akhir;return M(k.kas+k.piutang+k.persediaan+k.dimuka+k.aset-k.akum,'Total aset')}},
 {id:'lr',g:'Laporan keuangan',j:'Laba Rugi',s:'Laba rugi dan penghasilan komprehensif',ik:'📈',iz:'laporan',a:lap('labarugi'),v:function(H){return M(H.K.laba,'Laba (rugi) · bulan ini '+fmt(H.Kb.laba).join(' '),H.K.laba>=0?'pos':'neg')}},
 {id:'eku',g:'Laporan keuangan',j:'Perubahan Ekuitas',s:'Modal, prive, dan saldo laba',ik:'🏛️',iz:'laporan',a:lap('ekuitas'),v:function(H){var k=H.K.akhir;return M(k.modal-k.prive+k.laba,'Total ekuitas')}},
 {id:'kas',g:'Laporan keuangan',j:'Arus Kas',s:'Operasi, investasi, pendanaan',ik:'💵',iz:'laporan',a:lap('aruskas'),v:function(H){return M(H.K.kasNet,'Kenaikan (penurunan) kas',H.K.kasNet>=0?'pos':'neg')}},
 {id:'calk',g:'Laporan keuangan',j:'Catatan Laporan',s:'Kebijakan akuntansi dan rincian akun',ik:'📝',iz:'laporan',a:lap('calk'),sym:'CaLK'},
 {id:'piut',g:'Akun & pendukung',j:'Piutang Usaha',s:'Penjualan kredit yang belum lunas',ik:'📥',iz:'laporan',a:lap('neraca'),v:function(H){return M(H.K.akhir.piutang,'Belum tertagih')}},
 {id:'utang',g:'Akun & pendukung',j:'Utang Usaha',s:'Pembelian kredit yang belum dibayar',ik:'📤',iz:'laporan',a:lap('neraca'),v:function(H){return M(H.K.akhir.utang_usaha,'Belum dibayar')}},
 {id:'pers',g:'Akun & pendukung',j:'Persediaan',s:'Nilai stok barang dagang',ik:'📦',iz:'laporan',a:lap('neraca'),v:function(H){return M(H.K.akhir.persediaan,'Nilai persediaan')}},
 {id:'jurnal',g:'Akun & pendukung',j:'Jurnal Umum',s:'Seluruh jurnal termasuk otomatis',ik:'📒',iz:'laporan',a:lap('jurnal'),v:function(H){return{x:H.nj,u:'baris jurnal',c:'Debit dan kredit',k:''}}},
 {id:'saldo',g:'Akun & pendukung',j:'Neraca Saldo',s:'Pemeriksaan debit sama dengan kredit',ik:'🧮',iz:'laporan',a:lap('saldo'),sym:'Σ'},
 {id:'atur',g:'Administrasi',j:'Pengaturan',s:'Profil usaha, pajak, kategori, pengguna',ik:'⚙️',iz:'pengaturan',a:function(){ganti('pengaturan')},v:function(){var n=typeof users!=='undefined'?users.length:0;return{x:n,u:'pengguna',c:'Akun terdaftar',k:''}}}
];
function byId(id){return T.filter(function(t){return t.id===id})[0]}

/* ---------- render ---------- */
var edit=false,cari='';
function tileHtml(t,H,off){
 var v='';
 if(t.v&&H){try{var d=t.v(H);v='<span class="t-n k-'+d.k+'">'+d.x+'<small>'+d.u+'</small></span><span class="t-c">'+d.c+'</span>'}catch(e){}}
 else if(t.sym)v='<span class="t-n t-aksi">'+t.sym+'</span>';
 return '<button class="tile'+(off?' t-off':'')+'" data-id="'+t.id+'" title="'+t.s+'"><span class="t-j">'+t.j+'</span><span class="t-s">'+t.s+'</span>'+v+'<span class="t-ik">'+t.ik+'</span>'+(edit?'<span class="t-ed">'+(off?'＋ tampilkan':'✕ sembunyikan')+'</span>':'')+'</button>'
}
function isi(){
 var H=null;try{H=hit()}catch(e){console.warn(e)}
 var hide=muat('hide',{}),rec=muat('recent',[]),q=cari.trim().toLowerCase(),out='';
 var ada=T.filter(function(t){return bisa(t.iz)&&(edit||!hide[t.id])&&(q===''||(t.j+' '+t.s).toLowerCase().indexOf(q)>=0)});
 if(q===''&&!edit){
  var r=rec.map(byId).filter(function(t){return t&&bisa(t.iz)&&!hide[t.id]});
  if(r.length)out+='<h2 class="lp-g">Terakhir dibuka</h2><div class="lp-grid">'+r.map(function(t){return tileHtml(t,H,false)}).join('')+'</div>';
 }
 var gr=[];ada.forEach(function(t){if(gr.indexOf(t.g)<0)gr.push(t.g)});
 gr.forEach(function(g){out+='<h2 class="lp-g">'+g+'</h2><div class="lp-grid">'+ada.filter(function(t){return t.g===g}).map(function(t){return tileHtml(t,H,!!hide[t.id])}).join('')+'</div>'});
 if(!ada.length)out+='<p class="lp-kosong">Tidak ada aplikasi yang cocok.</p>';
 $('lpIsi').innerHTML=out;
}
$('lpCari').addEventListener('input',function(){cari=this.value;isi()});
$('lpEdit').addEventListener('click',function(){edit=!edit;this.innerText=edit?'✔ Selesai':'✎ Atur tile';isi()});
$('lpIsi').addEventListener('click',function(e){
 var el=e.target.closest('.tile');if(!el)return;
 var t=byId(el.dataset.id);if(!t)return;
 if(edit){var h=muat('hide',{});if(h[t.id])delete h[t.id];else h[t.id]=1;simpan('hide',h);isi();return}
 var rc=muat('recent',[]).filter(function(x){return x!==t.id});rc.unshift(t.id);simpan('recent',rc.slice(0,5));
 t.a();
});

/* ---------- sambungkan ke navigasi lama ---------- */
var _ganti=ganti,_render=render,awal=false;
ganti=function(v){
 if(!awal&&typeof sesi!=='undefined'&&sesi){awal=true;if(bisa('launchpad'))v='launchpad'}
 _ganti(v);
 var aktif=tampilan==='launchpad';
 box.classList.toggle('sembunyi',!aktif);
 if(aktif){$('subjudul').innerText='Pilih aplikasi untuk memulai';isi()}
};
render=function(){_render();if(typeof tampilan!=='undefined'&&tampilan==='launchpad'){$('subjudul').innerText='Pilih aplikasi untuk memulai';isi()}};
if(typeof keluar==='function'){var _keluar=keluar;keluar=function(){awal=false;_keluar()}}
setInterval(function(){if(typeof sesi!=='undefined'&&!sesi)awal=false},1000);
})();
