from models.database import get_db, is_pg, ph
P=ph()
class Zone:
    @staticmethod
    def _all(conn, sql, params=()):
        c=conn.cursor() if is_pg() else conn.execute(sql, params)
        if is_pg(): c.execute(sql, params)
        rows=c.fetchall();
        if is_pg(): c.close()
        return [dict(r) for r in rows]
    @staticmethod
    def list(pressing_id):
        conn=get_db()
        try: return Zone._all(conn, f'SELECT * FROM zones WHERE pressing_id={P} ORDER BY sort_order, name', (pressing_id,))
        finally: conn.close()
    @staticmethod
    def create(pressing_id, data):
        conn=get_db()
        try:
            c=conn.cursor() if is_pg() else conn
            sql=f'INSERT INTO zones (pressing_id,name,description,color,sort_order) VALUES ({P},{P},{P},{P},{P})'
            params=(pressing_id,data.get('name'),data.get('description',''),data.get('color','#6C3EF4'),int(data.get('sort_order') or 0))
            if is_pg(): c.execute(sql+' RETURNING id',params); zid=c.fetchone()['id']; c.close()
            else: cur=c.execute(sql, params); zid=cur.lastrowid
            conn.commit(); return Zone.get(pressing_id,zid)
        finally: conn.close()
    @staticmethod
    def get(pressing_id,zid):
        conn=get_db()
        try:
            rows=Zone._all(conn, f'SELECT * FROM zones WHERE id={P} AND pressing_id={P}', (zid,pressing_id)); return rows[0] if rows else None
        finally: conn.close()
    @staticmethod
    def update(pressing_id,zid,data):
        conn=get_db()
        try:
            (conn.cursor() if is_pg() else conn).execute(f'UPDATE zones SET name={P}, description={P}, color={P}, sort_order={P} WHERE id={P} AND pressing_id={P}', (data.get('name'),data.get('description',''),data.get('color','#6C3EF4'),int(data.get('sort_order') or 0),zid,pressing_id)); conn.commit(); return Zone.get(pressing_id,zid)
        finally: conn.close()
    @staticmethod
    def delete(pressing_id,zid):
        conn=get_db()
        try:
            (conn.cursor() if is_pg() else conn).execute(f'UPDATE orders SET zone_id=NULL WHERE zone_id={P} AND pressing_id={P}', (zid,pressing_id))
            (conn.cursor() if is_pg() else conn).execute(f'UPDATE order_items SET zone_id=NULL WHERE zone_id={P} AND pressing_id={P}', (zid,pressing_id))
            (conn.cursor() if is_pg() else conn).execute(f'DELETE FROM zones WHERE id={P} AND pressing_id={P}', (zid,pressing_id)); conn.commit(); return True
        finally: conn.close()
