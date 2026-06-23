"""Database layer for MASSBANTI SaaS Pressing.
Supports SQLite locally and PostgreSQL on Railway. Migrations are idempotent.
"""
import os
import sqlite3

DATABASE_URL = os.environ.get('DATABASE_URL')


def get_db():
    if DATABASE_URL:
        import psycopg2, psycopg2.extras
        url = DATABASE_URL.replace('postgres://', 'postgresql://', 1) if DATABASE_URL.startswith('postgres://') else DATABASE_URL
        return psycopg2.connect(url, cursor_factory=psycopg2.extras.RealDictCursor)
    db_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'database', 'pressing.db')
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn


def is_pg():
    return bool(DATABASE_URL)


def ph():
    return '%s' if is_pg() else '?'


def _exec(conn, sql, params=()):
    cur = conn.cursor() if is_pg() else conn.execute(sql, params)
    if is_pg(): cur.execute(sql, params)
    return cur


def _column_exists(conn, table, column):
    if is_pg():
        c = conn.cursor()
        c.execute("SELECT 1 FROM information_schema.columns WHERE table_name=%s AND column_name=%s LIMIT 1", (table, column))
        ok = c.fetchone() is not None
        c.close()
        return ok
    return any(r[1] == column for r in conn.execute(f'PRAGMA table_info({table})').fetchall())


def _table_exists(conn, table):
    if is_pg():
        c = conn.cursor()
        c.execute("SELECT to_regclass(%s)", (table,))
        ok = c.fetchone()['to_regclass'] is not None
        c.close()
        return ok
    return conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name=?", (table,)).fetchone() is not None


def _safe(conn, sql, label=''):
    try:
        cur = conn.cursor() if is_pg() else conn
        cur.execute(sql)
        conn.commit()
        if is_pg(): cur.close()
    except Exception as e:
        conn.rollback()
        print('Migration ignorée', label, e)


def _add_col(conn, table, column, ddl):
    try:
        if _table_exists(conn, table) and not _column_exists(conn, table, column):
            _safe(conn, ddl, f'{table}.{column}')
    except Exception as e:
        print('Col migration skipped', table, column, e)


def init_db():
    conn = get_db()
    try:
        if is_pg():
            schema = [
            """CREATE TABLE IF NOT EXISTS pressings (id SERIAL PRIMARY KEY, name TEXT NOT NULL, city TEXT DEFAULT '', phone TEXT DEFAULT '', address TEXT DEFAULT '', plan_config TEXT DEFAULT '{}', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, pressing_id INTEGER REFERENCES pressings(id), username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, full_name TEXT NOT NULL, role TEXT DEFAULT 'gerant', manager_id INTEGER, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS catalog_items (id SERIAL PRIMARY KEY, pressing_id INTEGER NOT NULL REFERENCES pressings(id), name TEXT NOT NULL, name_ar TEXT DEFAULT '', description TEXT DEFAULT '', category TEXT DEFAULT 'Vêtements', price REAL DEFAULT 0, photo TEXT DEFAULT '', active INTEGER DEFAULT 1, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS zones (id SERIAL PRIMARY KEY, pressing_id INTEGER NOT NULL REFERENCES pressings(id), name TEXT NOT NULL, description TEXT DEFAULT '', color TEXT DEFAULT '#6C3EF4', sort_order INTEGER DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS orders (id SERIAL PRIMARY KEY, pressing_id INTEGER REFERENCES pressings(id), order_number TEXT UNIQUE NOT NULL, pickup_code TEXT UNIQUE NOT NULL, customer_name TEXT NOT NULL, customer_phone TEXT NOT NULL, deposit_date TEXT NOT NULL, expected_pickup_date TEXT NOT NULL, actual_pickup_date TEXT, global_status TEXT DEFAULT 'received', service_type TEXT DEFAULT 'lavage_repassage', total_price REAL DEFAULT 0, zone_id INTEGER, authorized_person_name TEXT DEFAULT '', authorized_person_relation TEXT DEFAULT '', article_photo TEXT, notes TEXT DEFAULT '', created_by INTEGER, manager_id INTEGER, archived INTEGER DEFAULT 0, cancelled INTEGER DEFAULT 0, cancel_reason TEXT DEFAULT '', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS order_items (id SERIAL PRIMARY KEY, pressing_id INTEGER REFERENCES pressings(id), order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, catalog_item_id INTEGER, article_type TEXT NOT NULL, service_type TEXT DEFAULT 'lavage_repassage', category TEXT DEFAULT '', final_price REAL DEFAULT 0, notes TEXT DEFAULT '', status TEXT DEFAULT 'received', zone_id INTEGER, marked_ready_by INTEGER, marked_ready_at TIMESTAMP, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS order_history (id SERIAL PRIMARY KEY, pressing_id INTEGER, order_id INTEGER NOT NULL, action TEXT NOT NULL, details TEXT DEFAULT '', user_id INTEGER, zone_from INTEGER, zone_to INTEGER, timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS operations (id SERIAL PRIMARY KEY, pressing_id INTEGER, order_id INTEGER, user_id INTEGER, manager_id INTEGER, action_type TEXT NOT NULL, amount REAL DEFAULT 0, details TEXT DEFAULT '', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS settings (id SERIAL PRIMARY KEY, pressing_id INTEGER, key TEXT NOT NULL, value TEXT DEFAULT '', UNIQUE(pressing_id,key))""",
            ]
        else:
            schema = [
            """CREATE TABLE IF NOT EXISTS pressings (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, city TEXT DEFAULT '', phone TEXT DEFAULT '', address TEXT DEFAULT '', plan_config TEXT DEFAULT '{}', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, pressing_id INTEGER, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, full_name TEXT NOT NULL, role TEXT DEFAULT 'gerant', manager_id INTEGER, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS catalog_items (id INTEGER PRIMARY KEY AUTOINCREMENT, pressing_id INTEGER NOT NULL, name TEXT NOT NULL, name_ar TEXT DEFAULT '', description TEXT DEFAULT '', category TEXT DEFAULT 'Vêtements', price REAL DEFAULT 0, photo TEXT DEFAULT '', active INTEGER DEFAULT 1, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS zones (id INTEGER PRIMARY KEY AUTOINCREMENT, pressing_id INTEGER NOT NULL, name TEXT NOT NULL, description TEXT DEFAULT '', color TEXT DEFAULT '#6C3EF4', sort_order INTEGER DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, pressing_id INTEGER, order_number TEXT UNIQUE NOT NULL, pickup_code TEXT UNIQUE NOT NULL, customer_name TEXT NOT NULL, customer_phone TEXT NOT NULL, deposit_date TEXT NOT NULL, expected_pickup_date TEXT NOT NULL, actual_pickup_date TEXT, global_status TEXT DEFAULT 'received', service_type TEXT DEFAULT 'lavage_repassage', total_price REAL DEFAULT 0, zone_id INTEGER, authorized_person_name TEXT DEFAULT '', authorized_person_relation TEXT DEFAULT '', article_photo TEXT, notes TEXT DEFAULT '', created_by INTEGER, manager_id INTEGER, archived INTEGER DEFAULT 0, cancelled INTEGER DEFAULT 0, cancel_reason TEXT DEFAULT '', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, pressing_id INTEGER, order_id INTEGER NOT NULL, catalog_item_id INTEGER, article_type TEXT NOT NULL, service_type TEXT DEFAULT 'lavage_repassage', category TEXT DEFAULT '', final_price REAL DEFAULT 0, notes TEXT DEFAULT '', status TEXT DEFAULT 'received', zone_id INTEGER, marked_ready_by INTEGER, marked_ready_at TIMESTAMP, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS order_history (id INTEGER PRIMARY KEY AUTOINCREMENT, pressing_id INTEGER, order_id INTEGER NOT NULL, action TEXT NOT NULL, details TEXT DEFAULT '', user_id INTEGER, zone_from INTEGER, zone_to INTEGER, timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS operations (id INTEGER PRIMARY KEY AUTOINCREMENT, pressing_id INTEGER, order_id INTEGER, user_id INTEGER, manager_id INTEGER, action_type TEXT NOT NULL, amount REAL DEFAULT 0, details TEXT DEFAULT '', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
            """CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY AUTOINCREMENT, pressing_id INTEGER, key TEXT NOT NULL, value TEXT DEFAULT '', UNIQUE(pressing_id,key))""",
            ]
        for s in schema:
            _safe(conn, s, 'schema')

        # light migrations
        migrations = {
            'users': [('pressing_id', 'ALTER TABLE users ADD COLUMN pressing_id INTEGER')],
            'orders': [
                ('pressing_id', 'ALTER TABLE orders ADD COLUMN pressing_id INTEGER'),
                ('zone_id', 'ALTER TABLE orders ADD COLUMN zone_id INTEGER'),
                ('archived', 'ALTER TABLE orders ADD COLUMN archived INTEGER DEFAULT 0'),
                ('cancelled', 'ALTER TABLE orders ADD COLUMN cancelled INTEGER DEFAULT 0'),
                ('cancel_reason', "ALTER TABLE orders ADD COLUMN cancel_reason TEXT DEFAULT ''"),
                ('service_type', "ALTER TABLE orders ADD COLUMN service_type TEXT DEFAULT 'lavage_repassage'"),
                ('authorized_person_name', "ALTER TABLE orders ADD COLUMN authorized_person_name TEXT DEFAULT ''"),
                ('authorized_person_relation', "ALTER TABLE orders ADD COLUMN authorized_person_relation TEXT DEFAULT ''"),
            ],
            'order_items': [
                ('pressing_id', 'ALTER TABLE order_items ADD COLUMN pressing_id INTEGER'),
                ('catalog_item_id', 'ALTER TABLE order_items ADD COLUMN catalog_item_id INTEGER'),
                ('category', "ALTER TABLE order_items ADD COLUMN category TEXT DEFAULT ''"),
                ('zone_id', 'ALTER TABLE order_items ADD COLUMN zone_id INTEGER'),
                ('service_type', "ALTER TABLE order_items ADD COLUMN service_type TEXT DEFAULT 'lavage_repassage'"),
            ],
            'order_history': [
                ('pressing_id', 'ALTER TABLE order_history ADD COLUMN pressing_id INTEGER'),
                ('zone_from', 'ALTER TABLE order_history ADD COLUMN zone_from INTEGER'),
                ('zone_to', 'ALTER TABLE order_history ADD COLUMN zone_to INTEGER'),
            ],
            'operations': [('pressing_id', 'ALTER TABLE operations ADD COLUMN pressing_id INTEGER')],
            'settings': [('pressing_id', 'ALTER TABLE settings ADD COLUMN pressing_id INTEGER')],
        }
        for t, cols in migrations.items():
            for col, ddl in cols:
                _add_col(conn, t, col, ddl)
        _migrate_legacy_to_default_pressing(conn)
        # Backfill real photos + missing zones for any pressing already present
        for p in _fetch_all(conn, 'SELECT id FROM pressings'):
            _backfill_photos(conn, p['id'])
            _backfill_zones(conn, p['id'])
        conn.commit()
    finally:
        conn.close()
    print('Base de données initialisée.')


def _migrate_legacy_to_default_pressing(conn):
    P = ph()
    users = _fetch_all(conn, f"SELECT * FROM users WHERE pressing_id IS NULL OR pressing_id=0") if _table_exists(conn, 'users') else []
    for u in users:
        if (u.get('role') or 'gerant') == 'gerant':
            cur = _exec(conn, f"INSERT INTO pressings (name, city) VALUES ({P},{P})", (f"Pressing {u.get('full_name') or u.get('username')}", 'Maroc'))
            pid = cur.fetchone()['id'] if is_pg() else cur.lastrowid
            _exec(conn, f"UPDATE users SET pressing_id={P} WHERE id={P}", (pid, u['id']))
            _exec(conn, f"UPDATE users SET pressing_id={P} WHERE manager_id={P}", (pid, u['id']))
            _exec(conn, f"UPDATE orders SET pressing_id={P} WHERE manager_id={P} OR created_by={P}", (pid, u['id'], u['id']))
            _seed_defaults(conn, pid)
    for p in _fetch_all(conn, 'SELECT id FROM pressings'):
        _seed_defaults(conn, p['id'])


def _fetch_all(conn, sql, params=()):
    cur = conn.cursor() if is_pg() else conn.execute(sql, params)
    if is_pg():
        cur.execute(sql, params)
    rows = cur.fetchall()
    if is_pg(): cur.close()
    return [dict(r) for r in rows]


# Mapping nom d'article -> photo bundlée dans /static/images/catalog/
# Servi par Flask via le static_folder. Fallback (icône SVG) déjà géré côté JS.
PHOTO_MAP = {
    'Chemise': '/static/images/catalog/chemise.jpg',
    'Polo': '/static/images/catalog/polo.jpg',
    'T-shirt': '/static/images/catalog/tshirt.jpg',
    'Pantalon': '/static/images/catalog/pantalon.jpg',
    'Jean': '/static/images/catalog/jean.jpg',
    'Costume': '/static/images/catalog/costume.jpg',
    'Veste': '/static/images/catalog/veste.jpg',
    'Blazer': '/static/images/catalog/veste.jpg',
    'Pull': '/static/images/catalog/pull.jpg',
    'Sweat': '/static/images/catalog/pull.jpg',
    'Djellaba': '/static/images/catalog/djellaba.jpg',
    'Gandoura': '/static/images/catalog/djellaba.jpg',
    'Caftan': '/static/images/catalog/caftan.jpg',
    'Takchita': '/static/images/catalog/caftan.jpg',
    'Robe': '/static/images/catalog/robe.jpg',
    'Jupe': '/static/images/catalog/jupe.jpg',
    'Manteau': '/static/images/catalog/manteau.jpg',
    'Doudoune': '/static/images/catalog/manteau.jpg',
    'Drap simple': '/static/images/catalog/drap.jpg',
    'Drap double': '/static/images/catalog/drap.jpg',
    'Housse de couette': '/static/images/catalog/couette.jpg',
    'Couverture': '/static/images/catalog/couverture.jpg',
    'Couette': '/static/images/catalog/couette.jpg',
    'Rideau': '/static/images/catalog/rideau.jpg',
    'Tapis': '/static/images/catalog/tapis.jpg',
    'Tapis berbère': '/static/images/catalog/tapis.jpg',
    'Coussin': '/static/images/catalog/coussin.jpg',
    'Housse canapé': '/static/images/catalog/housse_canape.jpg',
    'Nappe': '/static/images/catalog/nappe.jpg',
}

DEFAULT_ZONES = [
    ('Réception', 'Arrivée des commandes', '#6C3EF4', 1),
    ('Lavage', 'Zone lavage', '#0EA5E9', 2),
    ('Séchage', 'Zone séchage', '#22D3EE', 3),
    ('Repassage', 'Zone repassage', '#F59E0B', 4),
    ('Contrôle qualité', 'Vérification finale', '#A855F7', 5),
    ('Stockage', 'Prêt à retirer', '#10B981', 6),
    ('Livraison', 'Commandes livrées/retirées', '#0F766E', 7),
]


def _seed_defaults(conn, pressing_id):
    P = ph()
    count = _fetch_all(conn, f'SELECT COUNT(*) as c FROM catalog_items WHERE pressing_id={P}', (pressing_id,))[0]['c']
    if int(count) == 0:
        defaults = [
            # (name, name_ar, category, description, price)
            ('Chemise', 'قميص', 'Vêtements', 'Chemise homme/femme', 15),
            ('Polo', 'بولو', 'Vêtements', 'Polo manches courtes', 12),
            ('T-shirt', 'تيشيرت', 'Vêtements', 'T-shirt basique', 10),
            ('Pantalon', 'بنطلون', 'Vêtements', 'Pantalon classique', 18),
            ('Jean', 'جينز', 'Vêtements', 'Jean denim', 20),
            ('Costume', 'بدلة', 'Vêtements', 'Costume deux pièces', 45),
            ('Veste', 'جاكيت', 'Vêtements', 'Veste classique', 25),
            ('Blazer', 'بلازر', 'Vêtements', 'Blazer homme/femme', 28),
            ('Gilet', 'صديري', 'Vêtements', 'Gilet sans manches', 15),
            ('Pull', 'بلوفر', 'Vêtements', 'Pull laine/coton', 18),
            ('Sweat', 'سويتشيرت', 'Vêtements', 'Sweatshirt', 15),
            ('Djellaba', 'جلابة', 'Traditionnel', 'Djellaba homme/femme', 25),
            ('Gandoura', 'قندورة', 'Traditionnel', 'Gandoura traditionnelle', 20),
            ('Caftan', 'قفطان', 'Traditionnel', 'Caftan marocain', 35),
            ('Takchita', 'تكشيطة', 'Traditionnel', 'Takchita deux pièces', 45),
            ('Robe', 'فستان', 'Vêtements', 'Robe simple ou habillée', 28),
            ('Jupe', 'تنورة', 'Vêtements', 'Jupe courte ou longue', 18),
            ('Short', 'شورت', 'Vêtements', 'Short été', 12),
            ('Manteau', 'معطف', 'Vêtements', 'Manteau chaud', 38),
            ('Doudoune', 'جاكيت صوف', 'Vêtements', 'Doudoune hivernale', 35),
            ('Drap simple', 'ملاءة فردية', 'Linge', 'Drap lit simple', 20),
            ('Drap double', 'ملاءة مزدوجة', 'Linge', 'Drap lit double', 28),
            ('Housse de couette', 'غطاء لحاف', 'Linge', 'Housse de couette', 30),
            ('Taie d\'oreiller', 'غلاف وسادة', 'Linge', 'Taie d\'oreiller', 8),
            ('Couverture', 'بطانية', 'Linge', 'Couverture laine', 35),
            ('Couette', 'لحاف', 'Linge', 'Couette légère/chaude', 45),
            ('Rideau', 'ستارة', 'Linge', 'Rideaux et voilages', 30),
            ('Nappe', 'مفرش مائدة', 'Linge', 'Nappe de table', 22),
            ('Tapis', 'سجادة', 'Divers', 'Tapis standard', 80),
            ('Tapis berbère', 'زربية أمازيغية', 'Divers', 'Tapis berbère artisanal', 120),
            ('Coussin', 'وسادة زينة', 'Divers', 'Coussin décoratif', 15),
            ('Housse canapé', 'غطاء صوفا', 'Divers', 'Housse de canapé', 60),
        ]
        for name, name_ar, cat, desc, price in defaults:
            photo = PHOTO_MAP.get(name, '')
            _exec(conn,
                  f'INSERT INTO catalog_items (pressing_id,name,name_ar,category,description,price,photo) VALUES ({P},{P},{P},{P},{P},{P},{P})',
                  (pressing_id, name, name_ar, cat, desc, price, photo))

    zcount = _fetch_all(conn, f'SELECT COUNT(*) as c FROM zones WHERE pressing_id={P}', (pressing_id,))[0]['c']
    if int(zcount) == 0:
        for z in DEFAULT_ZONES:
            _exec(conn, f'INSERT INTO zones (pressing_id,name,description,color,sort_order) VALUES ({P},{P},{P},{P},{P})', (pressing_id, *z))


def _backfill_photos(conn, pressing_id):
    """Renseigne la photo des articles existants si elle est vide ou non-URL (ancien emoji)."""
    P = ph()
    try:
        for name, url in PHOTO_MAP.items():
            _exec(conn,
                  f"UPDATE catalog_items SET photo={P} WHERE pressing_id={P} AND name={P} AND (photo IS NULL OR photo='' OR (photo NOT LIKE '/%' AND photo NOT LIKE 'http%'))",
                  (url, pressing_id, name))
    except Exception as e:
        print('backfill photos:', e)


def _backfill_zones(conn, pressing_id):
    """Ajoute les zones manquantes (Séchage / Contrôle qualité / Livraison...) sans toucher aux existantes."""
    P = ph()
    try:
        existing = {r['name'] for r in _fetch_all(conn, f'SELECT name FROM zones WHERE pressing_id={P}', (pressing_id,))}
        for z in DEFAULT_ZONES:
            if z[0] not in existing:
                _exec(conn, f'INSERT INTO zones (pressing_id,name,description,color,sort_order) VALUES ({P},{P},{P},{P},{P})', (pressing_id, *z))
    except Exception as e:
        print('backfill zones:', e)


def get_setting(pressing_id, key, default=''):
    """Lire un paramètre depuis la table settings."""
    conn = get_db()
    try:
        P = ph()
        rows = _fetch_all(conn, f"SELECT value FROM settings WHERE pressing_id={P} AND key={P}", (pressing_id, key))
        return rows[0]['value'] if rows else default
    finally:
        conn.close()


def set_setting(pressing_id, key, value):
    """Écrire un paramètre dans la table settings (upsert)."""
    conn = get_db()
    try:
        P = ph()
        if is_pg():
            _exec(conn, f"INSERT INTO settings (pressing_id,key,value) VALUES ({P},{P},{P}) ON CONFLICT (pressing_id,key) DO UPDATE SET value=EXCLUDED.value", (pressing_id, key, value))
        else:
            _exec(conn, f"INSERT OR REPLACE INTO settings (pressing_id,key,value) VALUES ({P},{P},{P})", (pressing_id, key, value))
        conn.commit()
    finally:
        conn.close()
