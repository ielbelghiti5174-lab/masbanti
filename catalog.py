from models.database import get_db, is_pg, ph
P = ph()

class Catalog:
    @staticmethod
    def _all(conn, sql, params=()):
        c = conn.cursor() if is_pg() else conn.execute(sql, params)
        if is_pg(): c.execute(sql, params)
        rows = c.fetchall()
        if is_pg(): c.close()
        return [dict(r) for r in rows]

    @staticmethod
    def _one(conn, sql, params=()):
        rows = Catalog._all(conn, sql, params)
        return rows[0] if rows else None

    @staticmethod
    def list(pressing_id, include_inactive=False):
        conn = get_db()
        try:
            where = f'pressing_id={P}' + ('' if include_inactive else ' AND active=1')
            return Catalog._all(conn, f'SELECT * FROM catalog_items WHERE {where} ORDER BY category, name', (pressing_id,))
        finally:
            conn.close()

    @staticmethod
    def create(pressing_id, data):
        conn = get_db()
        try:
            c = conn.cursor() if is_pg() else conn
            sql = f'INSERT INTO catalog_items (pressing_id,name,name_ar,description,category,price,photo,active) VALUES ({P},{P},{P},{P},{P},{P},{P},{P})'
            params = (pressing_id, data.get('name'), data.get('name_ar', ''), data.get('description', ''),
                      data.get('category', 'Vêtements'), float(data.get('price') or 0), data.get('photo', ''), 1)
            if is_pg():
                c.execute(sql + ' RETURNING id', params)
                iid = c.fetchone()['id']; c.close()
            else:
                cur = c.execute(sql, params); iid = cur.lastrowid
            conn.commit()
            return Catalog.get(pressing_id, iid)
        finally:
            conn.close()

    @staticmethod
    def update(pressing_id, item_id, data):
        conn = get_db()
        try:
            c = conn.cursor() if is_pg() else conn
            c.execute(
                f'UPDATE catalog_items SET name={P}, name_ar={P}, description={P}, category={P}, price={P}, photo={P}, active={P}, updated_at=CURRENT_TIMESTAMP WHERE id={P} AND pressing_id={P}',
                (data.get('name'), data.get('name_ar', ''), data.get('description', ''),
                 data.get('category', 'Vêtements'), float(data.get('price') or 0),
                 data.get('photo', ''), int(data.get('active', 1)), item_id, pressing_id))
            conn.commit()
            return Catalog.get(pressing_id, item_id)
        finally:
            conn.close()

    @staticmethod
    def set_photo(pressing_id, item_id, photo_url):
        conn = get_db()
        try:
            c = conn.cursor() if is_pg() else conn
            c.execute(f'UPDATE catalog_items SET photo={P}, updated_at=CURRENT_TIMESTAMP WHERE id={P} AND pressing_id={P}',
                      (photo_url, item_id, pressing_id))
            conn.commit()
            return Catalog.get(pressing_id, item_id)
        finally:
            conn.close()

    @staticmethod
    def delete(pressing_id, item_id):
        """Hard delete: removes the article from the catalog AND clears references
        from order_items (article_type text is kept so history stays intact)."""
        conn = get_db()
        try:
            c = conn.cursor() if is_pg() else conn
            # Cut references in order_items so FK / orphan rows don't cause issues
            c.execute(f'UPDATE order_items SET catalog_item_id=NULL WHERE catalog_item_id={P} AND pressing_id={P}',
                      (item_id, pressing_id))
            c.execute(f'DELETE FROM catalog_items WHERE id={P} AND pressing_id={P}', (item_id, pressing_id))
            conn.commit()
            return True
        finally:
            conn.close()

    @staticmethod
    def get(pressing_id, item_id):
        conn = get_db()
        try:
            return Catalog._one(conn, f'SELECT * FROM catalog_items WHERE id={P} AND pressing_id={P}', (item_id, pressing_id))
        finally:
            conn.close()

    @staticmethod
    def stats(pressing_id):
        """Statistiques du catalogue pour le tableau de bord : total d'articles
        et articles désactivés (indisponibles à la vente, faute de notion de stock
        dans ce modèle métier — un article "inactif" est le plus proche équivalent
        réel d'un article en rupture)."""
        conn = get_db()
        try:
            r = Catalog._one(conn, f'''
                SELECT
                    COUNT(*) total,
                    SUM(CASE WHEN active=1 THEN 1 ELSE 0 END) active,
                    SUM(CASE WHEN active=0 THEN 1 ELSE 0 END) inactive
                FROM catalog_items WHERE pressing_id={P}
            ''', (pressing_id,))
            r = r or {}
            return {
                'total': int(r.get('total') or 0),
                'active': int(r.get('active') or 0),
                'inactive': int(r.get('inactive') or 0),
            }
        finally:
            conn.close()


def get_catalog_for_js():
    return {}
