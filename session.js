if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

// ==========================================
// НАСТРОЙКИ SUPABASE
// ==========================================
const SUPABASE_URL = "https://gkikxswvmqyakaicrxyk.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdraWt4c3d2bXF5YWthaWNyeHlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgzNjE4NTQsImV4cCI6MjEwMzkzNzg1NH0.bDhmQVe_81vCcW8iCx5G48-G4gJo0Wki-7rWtwI0YKA";
// ==========================================

const SECRET_HASH =
  "5b774da4484c206db22ccff4f2e69b2b4b710ee8692a2e8c8f8dfea968368ae7";

async function checkPassword(e) {
  e.preventDefault();
  const input = document.getElementById("password-input").value;
  const errorText = document.getElementById("auth-error");
  const authBox = document.getElementById("auth-box");

  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const inputHash = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  if (inputHash === SECRET_HASH) {
    localStorage.setItem("planner_auth", "true");
    unlockApp();
  } else {
    errorText.classList.remove("hidden");
    document.getElementById("password-input").value = "";
    authBox.classList.remove("animate-shake");
    void authBox.offsetWidth;
    authBox.classList.add("animate-shake");
  }
}

let db,ready=false,busy=false;
async function unlockApp(){
  if(ready||busy)return;
  busy=true;
  $('#signin').hidden=true;
  $('#state').textContent='Загружаю расписание и задания…';
  $('#retry').hidden=true;
  try{
    if(!db)db=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
    await loadData();
    $('#memo').value=localStorage.getItem('planner.note')||'';
    document.body.classList.remove('starting');
    render();
    ready=true;
    $('#password-input').value='';
    $('#welcome').hidden=true;
  }catch(error){
    document.body.classList.add('starting');
    $('#state').textContent='Не удалось загрузить планер. Проверь подключение к интернету.';
    $('#retry').hidden=false;
    console.error(error);
  }finally{busy=false}
}
$('#memo').oninput=e=>{
  try{localStorage.setItem('planner.note',e.target.value)}
  catch{notify('Не удалось сохранить заметку в браузере')}
};
$('#retry').onclick=()=>location.reload();
$('#signin').onsubmit=checkPassword;
updateAppearance();
if(localStorage.getItem('planner_auth')==='true')unlockApp();
else{
  $('#state').textContent='';
  $('#signin').hidden=false;
  $('#password-input').focus();
}
