try {
  const state = JSON.parse(localStorage.getItem("bigba:100:day-01:study-time:v1"));
  if(state && Array.isArray(state.marks)){
    const n = [2,1,3,1].filter((count,i)=>state.marks[i]?.length===count).length;
    document.querySelector("#stepcount").textContent=n+"/4 bước hoàn thành";
    const link=document.querySelector("#start");
    const anchors=['chay-ngay','tu-go','thu-tua','lich-cua-toi'];
    link.href="day-01/#"+(anchors[state.step]||anchors[0]);
    link.querySelector("span").textContent=n===4?'Ôn lại Ngày 01':'Tiếp tục Ngày 01';
  }
} catch { /* Storage is optional. */ }
