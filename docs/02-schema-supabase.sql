-- ============================================================================
-- ESQUEMA DE BASE DE DATOS: Portafolio Danilo Grajales
-- Motor: PostgreSQL (Supabase)
-- ============================================================================

-- 1. CONFIGURACIÓN GENERAL DEL SITIO (eslogan, bio, contacto, foto hero)
-- Por qué: permite que Danilo edite los textos principales sin tocar código.
CREATE TABLE site_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1), -- Solo existirá 1 fila de configuración
  hero_image_url text,
  slogan_es text NOT NULL DEFAULT 'Que tu caballo nunca muera, que viva en una obra de arte',
  slogan_en text NOT NULL DEFAULT 'May your horse never die, may it live on in a work of art',
  bio_es text NOT NULL DEFAULT '',
  bio_en text NOT NULL DEFAULT '',
  bio_image_url text,
  whatsapp_number text NOT NULL DEFAULT '573113070624',
  contact_email text,
  instagram_url text,
  updated_at timestamptz DEFAULT now()
);

INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 2. CATEGORÍAS DE LA GALERÍA
-- Por qué: así Danilo puede renombrar, reordenar o agregar nuevas categorías luego.
CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,         -- Ejemplo: 'arte-equino', usado en la URL
  name_es text NOT NULL,
  name_en text NOT NULL,
  cover_image_url text,
  sort_order int NOT NULL DEFAULT 0, -- Controla el orden de las tarjetas
  created_at timestamptz DEFAULT now()
);

INSERT INTO categories (slug, name_es, name_en, sort_order) VALUES
  ('arte-equino', 'Arte equino', 'Equine art', 1),
  ('arte-religioso', 'Arte religioso', 'Religious art', 2),
  ('retratos', 'Retratos', 'Portraits', 3),
  ('mas-obras', 'Más obras', 'More works', 4)
ON CONFLICT (slug) DO NOTHING;

-- 3. OBRAS DE ARTE
-- Por qué: se separa 'status' de 'is_visible' para que Danilo pueda ocultar una
-- obra vendida sin borrarla de su base de datos.
CREATE TABLE artworks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE RESTRICT,
  title_es text NOT NULL,
  title_en text,
  technique_es text NOT NULL,        -- Ej: 'Óleo sobre lienzo', 'Carboncillo'
  technique_en text,
  dimensions text,                   -- Ej: '60 x 80 cm'
  year int,                          -- Ej: 2026
  status text NOT NULL DEFAULT 'disponible'
    CHECK (status IN ('disponible', 'por_encargo', 'vendida')),
  is_visible boolean NOT NULL DEFAULT true,
  image_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 4. ENCARGOS (REGISTRO MANUAL EN EL PANEL)
-- Por qué: cuando alguien escribe a WhatsApp, Danilo lo anota aquí para no perderle el rastro.
CREATE TABLE commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  client_phone text,
  artwork_reference text,            -- Obra o idea que pidió el cliente
  notes text,
  status text NOT NULL DEFAULT 'nuevo'
    CHECK (status IN ('nuevo', 'en_proceso', 'terminado')),
  created_at timestamptz DEFAULT now()
);

-- ============================================================================
-- SEGURIDAD: ROW LEVEL SECURITY (RLS)
-- Por qué: sin RLS, cualquier persona con la llave pública podría borrar tus datos.
-- ============================================================================
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE artworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE commissions ENABLE ROW LEVEL SECURITY;

-- Lectura pública para el portafolio (solo obras visibles para visitantes)
CREATE POLICY "Lectura publica configuracion" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Lectura publica categorias" ON categories FOR SELECT USING (true);
CREATE POLICY "Lectura publica obras visibles" ON artworks FOR SELECT USING (is_visible = true);

-- Acceso total SOLO para usuarios autenticados (el login de Danilo en /admin)
CREATE POLICY "Admin gestiona configuracion" ON site_settings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin gestiona categorias" ON categories FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin gestiona obras" ON artworks FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin gestiona encargos" ON commissions FOR ALL USING (auth.role() = 'authenticated');