# Biology World

Монгол хэл дээрх биологийн цахим сургалтын статик frontend. GitHub Pages дээр байршуулна. Supabase Auth болон Postgres `profiles` хүснэгттэй browser client ашиглан холбогдохоор бүтээгдсэн.

## Файлын бүтэц

- `index.html`, `style.css`, `auth.css` — нүүр болон auth интерфейс
- `script.js` — Supabase Auth бүртгэл, нэвтрэлт, role шалгалт
- `supabase-config.js` — browser-д ил харагдах Supabase URL болон Publishable key
- `teacher-dashboard.html`, `student-dashboard.html`, `parent-dashboard.html` — үүргийн dashboard хуудсууд
- `dashboard.js`, `dashboard.css` — dashboard-ийн эрх шалгалт, загвар
- `supabase/migrations/20261129000000_profiles_roles_rls.sql` — профайл, role, RLS тохиргоо

## 1. Supabase төслийг тохируулах

1. Supabase Dashboard-д `https://ecvsjnhsbvddabwzkvab.supabase.co` төсөл нээж байгаа эсэхээ шалгана.
2. SQL Editor дээр migration файлын SQL-ийг бүтнээр нь ажиллуулна. (Supabase CLI ашигладаг бол `supabase db push`-ээр migration ажиллуулж болно.)
3. Authentication → URL Configuration дотор **Site URL**-ийг GitHub Pages хаягтаа тохируулна:
   `https://Suvderdene123.github.io/-Biology-teacher-Suvderdene/`
4. **Redirect URLs** жагсаалтад мөн энэ URL-ийг (`/**` замын pattern-тэй) нэмнэ. Имэйл баталгаажуулах redirect үүнд хамаарна.
5. Authentication → Providers → Email тохиргоог шалгаж, баталгаажуулах имэйл болон Password provider-ийг өөрийн хүссэнээр тохируулна.

## 2. Нийтийн frontend тохиргоо

`supabase-config.js`-д өгсөн Project URL болон Publishable key нь браузерээс ашиглах public тохиргоо юм. Publishable key-г frontend-д ашиглах зориулалттай боловч мэдээллийн хамгаалалт нь RLS policy дээр тулгуурлана. Энэ файлд **service_role**, secret key эсвэл админ credential хэзээ ч бүү байршуул.

Энэ төсөл нь GitHub Pages-ийн статик сайт тул Next.js-ийн `.env.local`, `@supabase/ssr`, server helper болон middleware ашиглахгүй. Supabase JS client-ийг ESM CDN-ээс ачаална; npm build алхам шаардахгүй. Шинэ Supabase утга ашиглах бол `supabase-config.js`-ийг солино. Бодит итгэмжлэлийг нууц гэж үзвэл public repository-д байршуулж болохгүй; Supabase-ийн Publishable key өөрөө нийтэд зориулагдсан.

## 3. Бүртгэл, role ба аюулгүй байдал

- Бүртгэл болон нэвтрэлтийг Supabase Auth (email/password) гүйцэтгэнэ.
- Auth trigger шинэ хэрэглэгч бүрт profile үүсгэж, идэвхтэй role-ийг `student` болгоно. Бүртгэлийн үеэр сонгосон багш/эцэг эхийн role нь зөвхөн `requested_role` хүсэлт болохоос эрх олгохгүй.
- Багш эсвэл эцэг эхийн эрхийг баталгаажуулсны дараа зөвхөн итгэмжлэгдсэн администратор Supabase SQL Editor-оос `profiles.role`-ийг шинэчилнэ. Хэрэглэгчийн browser өөрийн role-г өөрчилж чадахгүй.
- Нэвтрэхдээ сонгосон role-г өгөгдлийн сан дахь идэвхтэй role-той тулгана. Тус бүрийн dashboard profile-г дахин уншин шалгана.
- `profiles` RLS нь хэрэглэгчид зөвхөн өөрийн profile-г унших/нэрээ шинэчлэхийг зөвшөөрнө. Role болон бусад хэрэглэгчийн profile-г өөрчлөх боломж олгохгүй.
- Dashboard-ийн URL өөрөө хамгаалалтын хил биш. Нууц мэдээлэл эсвэл role-specific өгөгдөл нэмэх үед хүснэгт/функц бүрт сервер талын RLS policy-г тусад нь загварчилна.

Администратор role олгох жишээ (Supabase SQL Editor-д хэрэглэгчийн Auth UUID-г тавина):

```sql
update public.profiles set role = 'teacher' where id = '<auth.users UUID>';
-- эсвэл
update public.profiles set role = 'parent' where id = '<auth.users UUID>';
```

Энэ нь admin-only ажиллагаа. SQL Editor болон service/secret түлхүүрийг хэзээ ч frontend-д бүү ашигла.

## 4. Орон нутагт ажиллуулах ба GitHub Pages

- `index.html`-ийг шууд `file://`-ээр бус локал HTTP серверээр нээнэ. Жишээ: VS Code Live Server эсвэл `python -m http.server 8000`.
- Supabase Auth redirect URLs-д localhost-ын ашиглаж буй хаягийг хөгжүүлэлтийн үед нэмнэ.
- `main` branch-ийн root-ийг GitHub Pages source болгон сонгоно. Файлууд push хийгдсэний дараа Pages publish status шалгаж, дээрх Site URL болон Redirect URLs-ийг яг ажиллаж буй URL-тай тааруулна.

## Шалгалтын тэмдэглэл

Кодын өөрчлөлт нь Supabase endpoint болон Publishable key-г зааж тохируулагдсан боловч энэ commit-ээс Supabase рүү бодит хүсэлт, migration ажиллуулалт, имэйл баталгаажуулалт, Auth redirect болон GitHub Pages live deploy-ийг эндээс шалгаагүй. Эдгээр алхам хийгдээгүй бол холболт амжилттай болсон гэж үзэхгүй.
