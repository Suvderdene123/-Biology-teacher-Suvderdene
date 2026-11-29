import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const config = window.BIOLOGY_SUPABASE_CONFIG;
const menuButton = document.getElementById('menuButton');
const mainNav = document.getElementById('mainNav');
const openLogin = document.getElementById('openLogin');
const closeLogin = document.getElementById('closeLogin');
const loginModal = document.getElementById('loginModal');
const roleButtons = [...document.querySelectorAll('[data-role]')];
const loginForm = document.getElementById('loginForm');
const authStatus = document.getElementById('authStatus');
const nameField = document.getElementById('nameField');
const loginMode = document.getElementById('loginMode');
const signupMode = document.getElementById('signupMode');
const submitButton = loginForm.querySelector('.submit-button');
let mode = 'login';
let supabaseClient;

if (config?.url && config?.publishableKey) {
  supabaseClient = createClient(config.url, config.publishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
} else {
  authStatus.textContent = 'Supabase тохиргоо олдсонгүй. supabase-config.js файлыг шалгана уу.';
}

menuButton.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));
function showLogin() { loginModal.hidden = false; document.body.style.overflow = 'hidden'; closeLogin.focus(); }
function hideLogin() { loginModal.hidden = true; document.body.style.overflow = ''; openLogin.focus(); }
openLogin.addEventListener('click', showLogin);
closeLogin.addEventListener('click', hideLogin);
loginModal.addEventListener('click', event => { if (event.target === loginModal) hideLogin(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !loginModal.hidden) hideLogin(); });

function setMode(nextMode) {
  mode = nextMode;
  const signup = mode === 'signup';
  nameField.hidden = !signup;
  nameField.querySelector('input').required = signup;
  loginMode.classList.toggle('mode-active', !signup);
  signupMode.classList.toggle('mode-active', signup);
  submitButton.textContent = signup ? 'Бүртгэл үүсгэх' : 'Нэвтрэх';
  authStatus.textContent = '';
}
loginMode.addEventListener('click', () => setMode('login'));
signupMode.addEventListener('click', () => setMode('signup'));
roleButtons.forEach(button => button.addEventListener('click', () => {
  roleButtons.forEach(item => { item.classList.remove('selected'); item.setAttribute('aria-pressed', 'false'); });
  button.classList.add('selected');
  button.setAttribute('aria-pressed', 'true');
  authStatus.textContent = '';
}));

const dashboardByRole = { teacher: 'teacher-dashboard.html', student: 'student-dashboard.html', parent: 'parent-dashboard.html' };
const roleNames = { teacher: 'багш', student: 'сурагч', parent: 'эцэг эх' };
async function profileFor(userId) {
  const { data, error } = await supabaseClient.from('profiles').select('id, full_name, role, requested_role').eq('id', userId).single();
  if (error) throw error;
  return data;
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!supabaseClient) return;
  const selectedRole = document.querySelector('[data-role].selected')?.dataset.role;
  if (!selectedRole) { authStatus.textContent = 'Багш, сурагч эсвэл эцэг эх гэсэн үүргээ сонгоно уу.'; return; }
  const form = new FormData(loginForm);
  const email = String(form.get('email') || '').trim();
  const password = String(form.get('password') || '');
  authStatus.textContent = '';
  submitButton.disabled = true;
  submitButton.textContent = mode === 'signup' ? 'Бүртгэж байна…' : 'Нэвтэрч байна…';
  try {
    if (mode === 'signup') {
      const fullName = String(form.get('fullName') || '').trim();
      const { data, error } = await supabaseClient.auth.signUp({
        email, password,
        options: { data: { full_name: fullName, requested_role: selectedRole }, emailRedirectTo: new URL('./', window.location.href).href }
      });
      if (error) throw error;
      if (!data.session) {
        authStatus.textContent = 'Бүртгэл үүсгэлээ. Имэйлдээ ирсэн баталгаажуулах холбоосыг дарж, дараа нь нэвтэрнэ үү. Багш/эцэг эхийн эрх администратор баталгаажуулсны дараа идэвхжинэ.';
        return;
      }
      const profile = await profileFor(data.user.id);
      if (profile.role !== selectedRole) {
        authStatus.textContent = selectedRole === profile.requested_role
          ? `Бүртгэл үүслээ. ${roleNames[selectedRole]}ийн эрхийг администратор баталгаажуулах хүртэл сурагчийн эрх ашиглагдана.`
          : `Таны идэвхтэй эрх ${roleNames[profile.role]} байна. Энэ эрхээр үргэлжлүүлнэ.`;
        window.location.assign(dashboardByRole[profile.role]);
        return;
      }
      window.location.assign(dashboardByRole[profile.role]);
      return;
    }

    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const profile = await profileFor(data.user.id);
    if (profile.role !== selectedRole) {
      await supabaseClient.auth.signOut();
      if (profile.requested_role === selectedRole && profile.role === 'student') {
        throw new Error('Таны хүссэн эрх администраторын баталгаажуулалт хүлээж байна. Одоогоор Сурагч эрхээр нэвтэрнэ үү.');
      }
      throw new Error(`Сонгосон үүрэг тохирохгүй байна. Таны бүртгэлийн идэвхтэй үүрэг: ${roleNames[profile.role] || profile.role}.`);
    }
    window.location.assign(dashboardByRole[profile.role]);
  } catch (error) {
    authStatus.textContent = error.message || 'Нэвтрэх үед алдаа гарлаа. Дахин оролдоно уу.';
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = mode === 'signup' ? 'Бүртгэл үүсгэх' : 'Нэвтрэх';
  }
});

document.getElementById('watchIntro').addEventListener('click', () => document.getElementById('courses').scrollIntoView({ behavior: 'smooth' }));
