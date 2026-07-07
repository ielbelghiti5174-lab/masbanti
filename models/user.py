import hashlib
from models.database import get_db, is_pg, ph

ROLES = ['gerant', 'employe']
P = ph()

class User:
    def __init__(self, id, username, full_name, role, manager_id=None, pressing_id=None, pressing_name=None):
        self.id=id; self.username=username; self.full_name=full_name; self.role=role; self.manager_id=manager_id; self.pressing_id=pressing_id; self.pressing_name=pressing_name

    @staticmethod
    def hash_password(password): return hashlib.sha256((password or '').encode()).hexdigest()
    @staticmethod
    def _norm(u): return (u or '').strip().lower()
    @staticmethod
    def _from(row):
        if not row: return None
        d=dict(row)
        return User(d.get('id'), d.get('username'), d.get('full_name'), d.get('role') or 'employe', d.get('manager_id'), d.get('pressing_id'), d.get('pressing_name'))
    @staticmethod
    def _one(conn, sql, params=()):
        c=conn.cursor() if is_pg() else conn.execute(sql, params)
        if is_pg(): c.execute(sql, params)
        r=c.fetchone();
        if is_pg(): c.close()
        return dict(r) if r else None
    @staticmethod
    def _all(conn, sql, params=()):
        c=conn.cursor() if is_pg() else conn.execute(sql, params)
        if is_pg(): c.execute(sql, params)
        rows=c.fetchall();
        if is_pg(): c.close()
        return [dict(r) for r in rows]

    @staticmethod
    def create(username, password, full_name, role='gerant', manager_id=None, pressing_id=None, pressing_name=None):
        username=User._norm(username); full_name=(full_name or '').strip(); role=role if role in ROLES else 'employe'
        if not username or not password or not full_name: return False, 'Champs obligatoires manquants'
        conn=get_db()
        try:
            if role == 'gerant' and not pressing_id:
                name=(pressing_name or f'Pressing {full_name}').strip()
                cur=conn.cursor() if is_pg() else conn.execute(f'INSERT INTO pressings (name, city) VALUES ({P},{P})',(name,'Marrakech'))
                if is_pg():
                    cur.execute(f'INSERT INTO pressings (name, city) VALUES ({P},{P}) RETURNING id',(name,'Marrakech')); pressing_id=cur.fetchone()['id']; cur.close()
                else: pressing_id=cur.lastrowid
            sql=f'INSERT INTO users (pressing_id, username, password_hash, full_name, role, manager_id) VALUES ({P},{P},{P},{P},{P},{P})'
            params=(pressing_id, username, User.hash_password(password), full_name, role, manager_id)
            c=conn.cursor() if is_pg() else conn
            c.execute(sql, params); conn.commit()
            if is_pg(): c.close()
            from models.database import _seed_defaults
            _seed_defaults(conn, pressing_id); conn.commit()
            return True, None
        except Exception as e:
            conn.rollback(); print('User.create error', e); return False, str(e)
        finally: conn.close()

    @staticmethod
    def authenticate(username, password):
        conn=get_db(); username=User._norm(username)
        try:
            row=User._one(conn, f'''SELECT u.*, p.name as pressing_name FROM users u LEFT JOIN pressings p ON p.id=u.pressing_id WHERE username={P}''', (username,))
            if row and row.get('password_hash') == User.hash_password(password): return User._from(row)
            return None
        finally: conn.close()
    @staticmethod
    def get_by_id(user_id):
        conn=get_db()
        try: return User._from(User._one(conn, f'SELECT u.*, p.name pressing_name FROM users u LEFT JOIN pressings p ON p.id=u.pressing_id WHERE u.id={P}', (user_id,)))
        finally: conn.close()
    @staticmethod
    def username_exists(username):
        conn=get_db()
        try: return User._one(conn, f'SELECT id FROM users WHERE username={P}', (User._norm(username),)) is not None
        finally: conn.close()
    @staticmethod
    def list_employees(manager_id):
        conn=get_db()
        try: return User._all(conn, f"SELECT id, username, full_name, role, manager_id, pressing_id, created_at FROM users WHERE manager_id={P} AND role='employe' ORDER BY created_at DESC", (manager_id,))
        finally: conn.close()
    @staticmethod
    def count_by_pressing(pressing_id):
        """Nombre total d'utilisateurs (gérant + employés) pour ce pressing, utilisé
        par le tableau de bord administrateur."""
        conn=get_db()
        try:
            r = User._one(conn, f'SELECT COUNT(*) c FROM users WHERE pressing_id={P}', (pressing_id,))
            return int((r or {}).get('c') or 0)
        finally: conn.close()
    @staticmethod
    def delete_employee(user_id, manager_id):
        conn=get_db()
        try:
            if not User._one(conn, f"SELECT id FROM users WHERE id={P} AND manager_id={P} AND role='employe'", (user_id, manager_id)): return False
            (conn.cursor() if is_pg() else conn).execute(f'DELETE FROM users WHERE id={P}', (user_id,)); conn.commit(); return True
        finally: conn.close()
    @staticmethod
    def update_password(user_id, new_password, manager_id=None):
        conn=get_db()
        try:
            params=(user_id, manager_id) if manager_id else (user_id,)
            chk=f'SELECT id FROM users WHERE id={P}' + (f' AND manager_id={P}' if manager_id else '')
            if not User._one(conn, chk, params): return False
            (conn.cursor() if is_pg() else conn).execute(f'UPDATE users SET password_hash={P} WHERE id={P}', (User.hash_password(new_password), user_id)); conn.commit(); return True
        finally: conn.close()
