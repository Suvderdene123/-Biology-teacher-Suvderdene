const menuButton=document.getElementById('menuButton');
const mainNav=document.getElementById('mainNav');
const openLogin=document.getElementById('openLogin');
const closeLogin=document.getElementById('closeLogin');
const loginModal=document.getElementById('loginModal');
const roleButtons=document.querySelectorAll('[data-role]');
const loginForm=document.getElementById('loginForm');

menuButton.addEventListener('click',()=>{const isOpen=mainNav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(isOpen));});
mainNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{mainNav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');}));

function showLogin(){loginModal.hidden=false;document.body.style.overflow='hidden';closeLogin.focus();}
function hideLogin(){loginModal.hidden=true;document.body.style.overflow='';openLogin.focus();}
openLogin.addEventListener('click',showLogin);
closeLogin.addEventListener('click',hideLogin);
loginModal.addEventListener('click',event=>{if(event.target===loginModal)hideLogin();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!loginModal.hidden)hideLogin();});

roleButtons.forEach(button=>button.addEventListener('click',()=>{roleButtons.forEach(item=>item.classList.remove('selected'));button.classList.add('selected');}));

loginForm.addEventListener('submit',event=>{event.preventDefault();const selectedRole=document.querySelector('[data-role].selected');if(!selectedRole){alert('Үүргээ сонгоно уу: багш, сурагч эсвэл эцэг эх.');return;}const submitButton=loginForm.querySelector('.submit-button');submitButton.textContent='Уншиж байна...';submitButton.disabled=true;setTimeout(()=>{submitButton.textContent='Нэвтрэх';submitButton.disabled=false;},900);});

document.getElementById('watchIntro').addEventListener('click',()=>document.getElementById('courses').scrollIntoView({behavior:'smooth'}));

/*
 * Supabase-д бэлэн холболтын цэг:
 * const SUPABASE_URL='...';
 * const SUPABASE_ANON_KEY='...';
 * createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 *
 * Нэвтрэх формын сонгосон үүрэг болон өгөгдлийг дараагийн
 * backend холболтод ашиглахад бэлэн бүтэцтэй үлдсэн.
 */
