import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const config = window.BIOLOGY_SUPABASE_CONFIG;
const expectedRole = document.body.dataset.requiredRole;
const status = document.getElementById('dashboardStatus');
const signOutButton = document.getElementById('signOut');
const roleDashboard = { teacher: 'teacher-dashboard.html', student: 'student-dashboard.html', parent: 'parent-dashboard.html' };
const roleLabel = { teacher: 'багш', student: 'сурагч', parent: 'эцэг эх' };

if (!config?.url || !config?.publishableKey) {
  status.textContent = 'Supabase тохиргоо дутуу байна.';
} else {
  const supabase = createClient(config.url, config.publishableKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) throw new Error('Нэвтэрсэн хэрэглэгч олдсонгүй.');
    const { data: profile, error } = await supabase.from('profiles').select('full_name, role').eq('id', user.id).single();
    if (error) throw error;
    if (profile.role !== expectedRole) {
      window.location.replace(roleDashboard[profile.role] || './');
    } else {
      document.getElementById('profileName').textContent = profile.full_name || roleLabel[profile.role];
      document.getElementById('profileEmail').textContent = user.email || '';
      status.textContent = 'Таны нэвтрэлт болон профайлын эрх баталгаажлаа.';
    }
  } catch (error) {
    status.textContent = error.message || 'Профайлыг уншиж чадсангүй.';
    setTimeout(() => window.location.replace('./'), 1600);
  }
  signOutButton.addEventListener('click', async () => {
    signOutButton.disabled = true;
    const { error } = await supabase.auth.signOut();
    if (error) { status.textContent = error.message; signOutButton.disabled = false; return; }
    window.location.replace('./');
  });
}
