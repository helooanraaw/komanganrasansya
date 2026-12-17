BEGIN;
-- ============================================
-- SUPABASE SETUP: Portfolio Anra
-- Jalankan di Supabase Dashboard > SQL Editor
-- ============================================

-- 1. TABEL: projects
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  long_description TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  tech_stack TEXT[] DEFAULT '{}',
  image_url TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT '{}',
  demo_link TEXT DEFAULT '',
  repo_link TEXT DEFAULT '',
  hover_color TEXT DEFAULT '#0055D4',
  sort_order INT4 DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. TABEL: experiences
CREATE TABLE IF NOT EXISTS public.experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  organization TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  start_date DATE NOT NULL,
  end_date DATE DEFAULT NULL,
  is_current BOOLEAN DEFAULT false,
  sort_order INT4 DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. TABEL: skills
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  icon_name TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  sort_order INT4 DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. TABEL: profile_images (untuk foto profil yang berganti-ganti)
CREATE TABLE IF NOT EXISTS public.profile_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  sort_order INT4 DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================

CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  organization text NOT NULL DEFAULT '',
  period text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  image_url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.music_tracks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK (length(trim(title)) > 0),
 artist text NOT NULL CHECK (length(trim(artist)) > 0),
 album text NOT NULL DEFAULT '',
 audio_url text NOT NULL CHECK (audio_url LIKE 'https://res.cloudinary.com/%/video/upload/%'),
 cover_url text NOT NULL DEFAULT '',
 lyrics text NOT NULL DEFAULT '' CHECK (length(lyrics)<=120000),
 sort_order integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profile (
  id smallint PRIMARY KEY DEFAULT 1 CHECK(id=1),
  intro text NOT NULL,
  bio text NOT NULL,
  en jsonb NOT NULL DEFAULT '{}',
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS en jsonb NOT NULL DEFAULT '{}';
ALTER TABLE public.experiences ADD COLUMN IF NOT EXISTS en jsonb NOT NULL DEFAULT '{}';
ALTER TABLE public.gallery
  ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS cloudinary_public_id text;
ALTER TABLE public.profile ADD COLUMN IF NOT EXISTS listenbrainz_user text, ADD COLUMN IF NOT EXISTS music_picks text;
ALTER TABLE public.profile ADD COLUMN IF NOT EXISTS spotify_url text DEFAULT 'https://open.spotify.com/playlist/5KlJLq6QyiuBWvwmnC3kvi';
ALTER TABLE public.gallery ADD COLUMN IF NOT EXISTS en jsonb NOT NULL DEFAULT '{}';
ALTER TABLE public.achievements ADD COLUMN IF NOT EXISTS en jsonb NOT NULL DEFAULT '{}';

-- Kompatibilitas dengan struktur awal.
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS long_description text DEFAULT '',
  ADD COLUMN IF NOT EXISTS gallery_images text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS hover_color text DEFAULT '#244cff',
  ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;
ALTER TABLE public.experiences ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;

-- Ganti hanya kebijakan milik portfolio versi lama dan versi ini.
DO $policies$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['projects','experiences','skills','profile_images','achievements','gallery','profile','music_tracks'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated',t);
    EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated',t);
    EXECUTE format('GRANT INSERT, UPDATE, DELETE ON public.%I TO authenticated',t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I','Public can read ' || replace(t,'_',' '),t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I','Admin can CRUD ' || replace(t,'_',' '),t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT USING (true)','Public can read ' || replace(t,'_',' '),t);
    EXECUTE format($query$
      CREATE POLICY %I ON public.%I FOR ALL TO authenticated
      USING ((select auth.jwt()) -> 'app_metadata' -> 'portfolio_admin' = 'true'::jsonb)
      WITH CHECK ((select auth.jwt()) -> 'app_metadata' -> 'portfolio_admin' = 'true'::jsonb)
    $query$,'Admin can CRUD ' || replace(t,'_',' '),t);
  END LOOP;
END $policies$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('project-images','project-images',true),('profile-images','profile-images',true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Admin CRUD project images" ON storage.objects;
DROP POLICY IF EXISTS "Admin CRUD profile images" ON storage.objects;
DROP POLICY IF EXISTS "Portfolio admin media" ON storage.objects;
CREATE POLICY "Portfolio admin media" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id IN ('project-images','profile-images')
    AND (select auth.jwt()) -> 'app_metadata' -> 'portfolio_admin' = 'true'::jsonb)
  WITH CHECK (bucket_id IN ('project-images','profile-images')
    AND (select auth.jwt()) -> 'app_metadata' -> 'portfolio_admin' = 'true'::jsonb);

-- Isi awal hanya untuk tabel yang masih kosong.
DO $seed$
BEGIN
IF NOT EXISTS (SELECT FROM public.projects) THEN
INSERT INTO public.projects (title, description, role, tech_stack, image_url, demo_link, en, sort_order) VALUES
  ('CuanCerdas', 'Edukasi keuangan dengan rekomendasi personal. Proyek tim Coding Camp Indonesia 2025.', 'Fullstack Developer', ARRAY['React','Hapi','Scikit-learn','Figma'], '/cuan.webp', NULL, '{"description":"A financial literacy platform with personalized recommendations. Built with my team at Coding Camp Indonesia in 2025."}', 1),
  ('TaruPramana', 'Aplikasi web kesehatan yang saya kembangkan bersama tim Coding Camp Indonesia 2026.', 'Frontend Developer', ARRAY['React','Node.js','PostgreSQL','Tailwind CSS'], NULL, NULL, '{"description":"A health web app I developed with my Coding Camp Indonesia team in 2026."}', 2),
  ('SkensaMotoHub', 'Sistem servis motor di bengkel sekolah. Saya merancang alur servis, migrasi data, dan pelacakan status kendaraan.', 'System Designer & Developer', ARRAY['Laravel','MySQL','Blade','Tailwind CSS','Alpine.js'], NULL, NULL, '{"description":"A motorcycle service system for our school workshop. I designed the service workflow, data migration and repair tracking."}', 3),
  ('Kas-App', 'Aplikasi untuk mencatat pemasukan dan pengeluaran kas.', 'Fullstack Developer', ARRAY['Node.js','Express','PostgreSQL','Railway'], NULL, NULL, '{"description":"A cashbook for tracking income and expenses."}', 4),
  ('Api Banaspati', 'Gim bertahan hidup dengan karakter dan latar pixel art yang saya gambar sendiri.', 'Game Developer & Pixel Artist', ARRAY['Scratch','Pixel Art'], '/api.webp', 'https://scratch.mit.edu/projects/1107983820/', '{"description":"A survival game featuring characters and pixel art backgrounds I drew myself."}', 5);
END IF;
IF NOT EXISTS (SELECT FROM public.experiences) THEN
INSERT INTO public.experiences (title, organization, start_date, is_current, description, en, end_date, sort_order) VALUES
  ('Koordinator LKBB', 'Paskibra Kansa SKENSA', '2024-07-01', 'true', 'Saya menyusun strategi latihan dan mengoordinasikan anggota untuk Lomba Ketangkasan Baris-Berbaris.', '{"title":"LKBB Coordinator","description":"I plan practice sessions and coordinate the team for marching competitions."}', NULL, 1),
  ('Peserta Coding Camp Indonesia 2025 & 2026', 'DBS Foundation & Dicoding', '2025-02-01', 'false', 'Belajar React dan Node.js, lalu membangun CuanCerdas dan TaruPramana bersama tim.', '{"title":"Coding Camp Indonesia participant 2025 & 2026","description":"I learned React and Node.js, then built CuanCerdas and TaruPramana with my team."}', NULL, 2),
  ('Mentee', 'Mentoring Profesional', '2025-01-01', 'true', 'Saya mengikuti mentoring rutin untuk mengasah kemampuan teknis dan merencanakan karier.', '{"organization":"Professional mentoring","description":"I attend regular mentoring sessions to develop my technical skills and plan my career."}', NULL, 3);
END IF;
IF NOT EXISTS (SELECT FROM public.achievements) THEN
INSERT INTO public.achievements (title, organization, period, en, sort_order) VALUES
  ('Beasiswa Coding Camp Indonesia', 'DBS Foundation & Dicoding', '2025 & 2026', '{"title":"Coding Camp Indonesia scholarship"}', 1);
END IF;
IF NOT EXISTS (SELECT FROM public.gallery) THEN
INSERT INTO public.gallery (image_url, title, description, en, sort_order) VALUES
('/cuan.webp', 'CuanCerdas', 'Di Coding Camp Indonesia 2025, saya mengerjakan sisi frontend dan backend CuanCerdas bersama tim. Kami membuat aplikasi ini untuk membantu pengguna belajar mengelola uang lewat rekomendasi personal.', '{"description":"At Coding Camp Indonesia 2025, I worked on both the frontend and backend of CuanCerdas. Our team built the app to help people learn about money through personalized recommendations."}'::jsonb, 1),
('/api.webp', 'Poster Api Banaspati', 'Untuk gim bertahan hidup ini, saya menggambar sendiri karakter dan latarnya, piksel demi piksel. Poster ini memperlihatkan dunia Api Banaspati.', '{"description":"For this survival game, I drew the characters and scenery myself, pixel by pixel. This poster gives a glimpse of the world of Api Banaspati.","title":"Api Banaspati poster"}'::jsonb, 2),
('/cinta.webp', 'Cinta Daerah Nusantara', 'Sebuah eksplorasi tipografi bertema cinta daerah. Di sini, bentuk huruf menjadi bagian utama ilustrasi.', '{"description":"A lettering study about love for one’s home region. The letterforms take center stage in the illustration."}'::jsonb, 3),
('/anra.webp', 'Paskibra Kansa SKENSA', 'Di luar kelas, saya menjadi koordinator LKBB di Paskibra Kansa SKENSA. Bagian dari tugas saya adalah menyatukan gerakan anggota tim saat latihan baris-berbaris.', '{"description":"Outside class, I coordinate drill practice for Paskibra Kansa SKENSA. Part of my role is helping the team move in sync."}'::jsonb, 4);
END IF;
IF NOT EXISTS (SELECT FROM public.profile) THEN
INSERT INTO public.profile (intro, bio, en, sort_order) VALUES
  ('Fullstack developer asal Bali. Saya membangun aplikasi web dan mobile, sesekali juga membuat gim.', 'Nama lengkap saya I Nyoman Anrasansya Dharma Putra. Panggil saja Anra. Saya siswa kelas XI Rekayasa Perangkat Lunak di SMK Negeri 1 Denpasar.

Di Coding Camp, saya membangun CuanCerdas dan TaruPramana bersama tim. Di luar kelas, saya memimpin Paskibra Kansa SKENSA.', '{"intro":"Full-stack developer from Bali. I build web and mobile apps, and occasionally make games.","bio":"My full name is I Nyoman Anrasansya Dharma Putra. Call me Anra. I’m an eleventh-grade software engineering student at SMK Negeri 1 Denpasar.\n\nAt Coding Camp, my team and I built CuanCerdas and TaruPramana. Outside class, I lead our school’s flag-raising unit, Paskibra Kansa SKENSA."}', 1);
END IF;
END $seed$;
COMMIT;

-- Buat akun di Authentication > Users. Jalankan dua baris berikut secara
-- terpisah setelah mengganti UUID dengan User UID admin, lalu login ulang.
-- UPDATE auth.users SET raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"portfolio_admin":true}'::jsonb
-- WHERE id = 'GANTI_DENGAN_UUID_ADMIN'::uuid RETURNING id;
