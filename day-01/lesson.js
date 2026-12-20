"use strict";
(() => {
const steps=[
 {file:"gio_hoc.py",name:"chay-ngay",doc:`tong = 60
da_xem = 15
toc_do = 1.5
can = (tong - da_xem) / toc_do
print("Cần", can, "phút")`,
 task:'Bấm <strong>Chạy</strong> để xem kết quả. Thử đổi tốc độ ở dòng 3 từ <code>1.5</code> thành <code>1</code> rồi chạy lại.',
 hint:'<p>Bài dài 60 phút, bạn đã xem 15 phút. Còn lại 45 phút nội dung. Ở tốc độ 1,5×, bạn cần 45 ÷ 1,5 = 30 phút. Ở 1×, bạn cần 45 phút.</p><p>Để hoàn thành bước này, chạy lần lượt hai tốc độ. Trong Python hãy gõ <code>1.5</code> với dấu chấm.</p>'},
 {file:"tu_go.py",name:"tu-go",doc:"",
 task:'Gõ <code>print(90)</code> rồi bấm <strong>Chạy</strong>. Thử thay 90 bằng phép tính <code>2 * 60 + 15 - 45</code>.',
 hint:'<p>Phim dài 2 phút 15 giây. Đã xem 45 giây. Thử gõ <code>print(2 * 60 + 15 - 45)</code> để tính số giây còn lại.</p><p>Cả hai lần đều in 90. Thay 45 bằng 60 trong phép tính để thấy sự khác biệt. Bước này ghi nhận khi bạn tự gõ phép tính ra 90.</p>'},
 {file:"thu_tua.py",name:"thu-tua",doc:`tong = 2 * 60 + 15
da_xem = 45
con_lai = tong - da_xem
print(con_lai)`,
 task:'Thử tua bằng cách đổi <code>da_xem</code> thành <code>0</code>, <code>134</code> và <code>135</code>. Đoán số giây còn lại trước mỗi lần chạy.',
 hint:'<p>Ở đầu phim còn 135 giây, ở giây 134 còn 1 giây, ở cuối còn 0 giây. Hãy chạy cả ba vị trí để tự kiểm.</p><p>Đổi chỗ dòng 2 và 3 rồi chạy lại. Máy cần biết <code>da_xem</code> trước khi làm phép trừ, nếu không sẽ báo <code>NameError</code>.</p>'},
 {file:"lich_cua_toi.py",name:"lich-cua-toi",doc:`tong = 90
da_xem = 15
toc_do = 1.5
phut_ranh = 45
can = (tong - da_xem) / toc_do
du = phut_ranh - can
print("Cần", can, "phút")
print("Dư", du, "phút")`,
 task:'Bấm <strong>Chạy</strong> với mẫu rồi thay bốn số đầu bằng lịch của bạn. Trừ thời gian nghỉ khỏi số phút rảnh.',
 hint:'<p>Ở mẫu này, bạn cần 50 phút nên còn thiếu 5 phút. Đổi <code>phut_ranh</code> thành <code>50</code> thì vừa đủ.</p><p>Hãy thử với dữ liệu của bạn để hoàn thành. Dùng phút cho ba dòng thời gian, tốc độ phải dương. Khi số dư âm, bạn cần thêm thời gian.</p>'}
];
const $=id=>document.getElementById(id);
const key="bigba:100:day-01:study-time:v1";
const buttons=[...document.querySelectorAll('[role=tab]')];
const answer=[['fast','normal'],['calc'],['0','134','135'],['custom']];
let previous={};
try {previous=JSON.parse(localStorage.getItem(key))||{}} catch {}
const drafts=steps.map((s,i)=>typeof previous.drafts?.[i]==="string"?previous.drafts[i]:s.doc);
const marks=steps.map((s,i)=>new Set(answer[i].filter(k=>previous.marks?.[i]?.includes?.(k))));
const done=i=>answer[i].every(k=>marks[i].has(k));
let idx=0, editor, frame, engine, serial=0, timer, running=false, saveTimer;
const completed=()=>steps.filter((s,i)=>done(i)).length;
function persist(){
  try{localStorage.setItem(key,JSON.stringify({drafts,marks:marks.map(x=>[...x]),step:idx}))}
  catch{$('storage').textContent="Trình duyệt chưa lưu được. Hãy tải mã .py để giữ bài."}
}
function progress(){
 const total=completed();
 $('bar').value=total;$('progress').textContent=total+"/4 bước";
 buttons.forEach((b,i)=>{
   b.classList.toggle('done',done(i));
   b.querySelector('.num').textContent=done(i)?"✓":String(i+1);
   b.setAttribute('aria-label','Bước '+(i+1)+' · '+b.lastElementChild.textContent+(done(i)?' · đã làm xong':''));
 });
 $('next').firstElementChild.textContent=idx<3?"Bước tiếp theo":total===4?"Xem lộ trình":"Ôn bước chưa xong";
}
function state(txt,kind=''){$('status').textContent=txt;$('status').dataset.kind=kind}
function empty(title,info){
 $('out').hidden=true;$('response').hidden=true;$('empty').hidden=false;
 $('emptyTitle').textContent=title;$('emptyText').textContent=info
}
function show(out,heading,note='',err=false){
 $('empty').hidden=true;$('out').hidden=!out;
 $('out').className=err?'error':'';$('out').textContent=out;
 const h=document.createElement('strong');h.textContent=heading;
 $('response').replaceChildren(h,document.createTextNode(note));$('response').hidden=!heading&&!note
}
function resetRun(){
 clearTimeout(timer);running=false;
 $('run').classList.remove('busy');$('run').querySelector('span').textContent='Chạy'
}
function stop(){
 ++serial;
 if(running){frame?.contentWindow?.postMessage({cancel:true},'*');resetRun()}
}
function edit(value){
 stop();drafts[idx]=value;
 state('Đã sửa');empty('Mã vừa thay đổi','Chạy lại để xem kết quả mới.');
 clearTimeout(saveTimer);saveTimer=setTimeout(persist,160)
}
function select(i,nav=true){
 stop();idx=i;
 if(nav)history.replaceState(null,'','#'+steps[idx].name);
 buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1});
 $('lab').setAttribute('aria-labelledby','tab'+i);
 $('task').innerHTML=steps[i].task;$('tip').innerHTML=steps[i].hint;
 $('filename').textContent=steps[i].file;$('explain').open=false;
 editor?.destroy();$('editor').replaceChildren();
 if(window.labEditor)editor=window.labEditor($('editor'),drafts[i],edit,run);
 else{
   const el=document.createElement('textarea');el.id='fallback';el.setAttribute('aria-label','Mã Python');
   el.setAttribute('autocapitalize','off');el.spellcheck=false;
   el.value=drafts[i];el.oninput=()=>edit(el.value);$('editor').append(el)
 }
 state('Sẵn sàng');empty('Đến lượt bạn','Bấm Chạy để xem kết quả ở đây.');
 progress();persist()
}
function ready(){
 if(!engine){
   const host=new Promise((resolve,reject)=>{
     frame=document.createElement('iframe');frame.hidden=true;
     frame.title='Môi trường chạy mã';frame.sandbox='allow-scripts';
     frame.onload=resolve;frame.onerror=reject;frame.src='../assets/sandbox.html';
     document.body.appendChild(frame)
   });
   const urls=['vendor/skulpt.min.js','vendor/skulpt-stdlib.js','worker.js'];
   engine=Promise.all([host,...urls.map(async path=>{
     const r=await fetch('../assets/'+path);if(!r.ok)throw Error(path);return r.text()
   })]).then(x=>x.slice(1).join('\n;\n')).catch(e=>{engine=null;frame?.remove();throw e})
 }
 return engine
}
function problem(msg){
 state('Cần sửa','err');
 const cases=[
   [/NameError/,'Kiểm tra tên biến và dấu gạch dưới. Đặt dòng gán giá trị trước dòng dùng biến.'],
   [/ZeroDivision/,'Bạn đang chia cho 0. Hãy đặt tốc độ lớn hơn 0, chẳng hạn 1.5.'],
   [/SyntaxError|IndentationError|ParseError/,'Kiểm tra dấu ngoặc, dấu nháy và khoảng trắng đầu dòng. Dùng dấu chấm khi nhập số thập phân.'],
   [/TimeLimit|Timeout|too long/,'Mã chạy quá lâu nên đã dừng. Kiểm tra xem vòng lặp có điểm dừng chưa.'],
   [/TypeError/,'Kiểm tra kiểu dữ liệu. Hãy viết 1.5 thay vì 1,5 và bỏ dấu nháy quanh giá trị số.'],
   [/OutputLimit/,'Kết quả quá dài. Hãy giảm số dòng in ra.']
 ];
 const hint=cases.find(([pattern])=>pattern.test(msg));
 show(msg,'Thử lại nhé',hint?.[1]||'Kiểm tra dòng báo lỗi, hoặc bấm Khôi phục mẫu để thử lại.',true)
}
const approx=(x,y)=>Math.abs(x-y)<1e-7;
const number=x=>Number(x.toFixed(2)).toLocaleString('vi-VN');
function interpret(code,out,n){
 const {tong,da_xem,toc_do,can,du,phut_ranh,con_lai}=n;
 const valid=(...nums)=>nums.every(Number.isFinite);
 const numeric=out.trim()!==''?Number(out.trim()):NaN;
 let title='',msg='';
 if(!out.trim())return ['Chưa có dòng nào được in.','Thêm print(90) hoặc dùng print với tên biến bạn vừa gán.'];
 if(idx===1){
    if(numeric===90){
      if(/\d\s*[-+*/]\s*\d/.test(code.replace(/#.*/g,''))){
        marks[1].add('calc');title='Đúng rồi, còn 90 giây.';msg='Hãy thay 45 bằng 60. Dự đoán kết quả trước khi chạy lại.'
      }else{title='Bạn đã in được 90.';msg='Giờ thử viết print(2 * 60 + 15 - 45) để máy tự tính.'}
    }
 }else if(valid(tong,da_xem)){
   if(tong<0||da_xem<0||da_xem>tong||toc_do<=0||phut_ranh<0)
     return ['Kiểm tra lại dữ liệu.','Thời gian đã xem phải từ 0 đến độ dài bài. Tốc độ cần dương và thời gian rảnh không âm.'];
   if(idx===2 && isCorrectPosition()){
      if([0,134,135].includes(da_xem))marks[2].add(String(da_xem));
      const left=answer[2].filter(k=>!marks[2].has(k));
      title='Còn '+number(numeric)+' giây.';
      msg=left.length?'Hãy thử tiếp ở giây '+left.join(', ')+'.':'Bạn đã kiểm tra đủ ba vị trí.';
   }
   if((idx===0||idx===3)&&valid(toc_do,can)&&approx(can,(tong-da_xem)/toc_do)){
     const free=idx===0?30:phut_ranh;
     if(!valid(free)||(idx===3&&!approx(du,free-can)))return ['',''];
     const extra=free-can;
     title=approx(extra,0)?'Vừa đủ thời gian.':(extra<0?'Bạn còn thiếu ':'Bạn còn dư ')+number(Math.abs(extra))+' phút.';
     if(idx===0){
       if(tong===60&&da_xem===15){
         if(toc_do===1.5)marks[0].add('fast');
         if(toc_do===1)marks[0].add('normal')
       }
       msg=done(0)?'Bạn đã so sánh cả hai tốc độ. Hãy thử tự viết dòng đầu tiên.':'Bạn có 30 phút. Thử với bài 60 phút đã xem 15 phút ở tốc độ '+(marks[0].has('fast')?'1×.':'1,5×.')
     }else{
       if(tong!==90||da_xem!==15||toc_do!==1.5||phut_ranh!==45)marks[3].add('custom');
       msg=done(3)?'Tải mã .py nếu bạn muốn giữ cách tính này.':'Thử đổi số phút rảnh thành 50 hoặc nhập lịch của bạn.'
     }
   }
 }
 function isCorrectPosition(){return tong===135&&approx(con_lai,135-da_xem)&&approx(numeric,con_lai)}
 return [title,msg]
}
async function run(){
 if(running){stop();state('Đã dừng');empty('Đã dừng chạy','Bạn có thể sửa và chạy lại.');return}
 const code=drafts[idx];
 if(!code.trim()){state('Chưa có mã');empty('Nhập một dòng Python','Thử gõ print(90) trước khi bấm Chạy.');editor?.focus();return}
 if(code.length>32768){problem('Mã vượt quá 32.768 ký tự.');return}
 const id=++serial;
 running=true;state('Đang chạy');$('run').classList.add('busy');$('run').querySelector('span').textContent='Dừng';
 empty('Đang chạy Python…','Lần đầu có thể mất vài giây.');
 timer=setTimeout(()=>{if(id===serial){stop();problem('Timeout')}},15000);
 try{
   const source=await ready();if(id!==serial)return;
   frame.contentWindow.postMessage({id,source,code},'*')
 }catch{
   if(id===serial){resetRun();state('Lỗi tải','err');show('','Chưa tải được Python.','Kiểm tra kết nối và thử lại hoặc dùng bản offline.',true)}
 }
}
window.addEventListener('message',e=>{
 if(!frame||e.source!==frame.contentWindow||!running||e.data?.id!==serial)return;
 resetRun();const {out,numbers,error}=e.data.payload||{};
 if(error||typeof out!=='string'){problem(String(error||'RuntimeError'));return}
 const [heading,note]=interpret(drafts[idx],out,numbers||{});
 state('Đã chạy','ok');show(out,heading,note);progress();persist();
 if(innerWidth<760&&$('screen').getBoundingClientRect().bottom>innerHeight)$('run').scrollIntoView({block:'start'})
});
buttons.forEach((btn,i)=>{
 btn.onclick=()=>select(i);
 btn.onkeydown=e=>{
  const j={ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,Home:0,End:3}[e.key];
  if(j!==undefined){e.preventDefault();select(j);buttons[j].focus()}
 }
});
$('run').disabled=false;$('run').onclick=run;
$('reset').onclick=()=>{if(drafts[idx]===steps[idx].doc){select(idx);state('Đã khôi phục')}else $('resetBox').showModal()};
$('resetBox').onclose=()=>{if($('resetBox').returnValue==='restore'){drafts[idx]=steps[idx].doc;select(idx);state('Đã khôi phục')}$('resetBox').returnValue=''};
$('save').onclick=()=>{
 const a=document.createElement('a');a.download=steps[idx].file;
 a.href=URL.createObjectURL(new Blob([drafts[idx]+'\n'],{type:'text/plain;charset=utf-8'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
$('next').onclick=()=>{
 if(idx===3&&completed()===4){location.href='../#lo-trinh';return}
 select(idx===3?steps.findIndex((v,i)=>!done(i)):idx+1);
 buttons[idx].focus({preventScroll:true});$('tab0').scrollIntoView({block:'nearest'})
};
window.addEventListener('pagehide',persist);
const byHash=()=>steps.findIndex(s=>s.name===location.hash.slice(1));
window.addEventListener('hashchange',()=>{if(byHash()>=0)select(byHash(),false)});
select(Math.max(0,byHash()),false);
ready().catch(()=>{});
})();
