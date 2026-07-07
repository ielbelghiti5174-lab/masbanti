import random, string
from datetime import datetime, timedelta
from models.database import get_db, is_pg, ph
from models.catalog import Catalog
P = ph()

STATUSES = ['received', 'in_progress', 'washed', 'ironed', 'quality_check', 'ready', 'delivery', 'picked_up', 'cancelled']
WORKFLOW_STATUSES = ['received', 'in_progress', 'washed', 'ironed', 'quality_check', 'ready', 'delivery']

# Mapping statut -> mots-clés du nom de zone (insensible à la casse).
# Permet de déplacer automatiquement la commande dans la bonne zone du Tableau.
STATUS_ZONE_KEYWORDS = {
    'received':       ['réception', 'reception', 'استقبال'],
    'in_progress':    ['lavage', 'غسيل'],
    'washed':         ['séchage', 'sechage', 'تجفيف'],
    'ironed':         ['repassage', 'كي'],
    'quality_check':  ['contrôle', 'controle', 'qualité', 'qualite', 'جودة'],
    'ready':          ['stockage', 'stock', 'تخزين'],
    'delivery':       ['livraison', 'livré', 'livre', 'تسليم', 'توصيل'],
}

SERVICE_TYPES = {
    'lavage': 'Lavage',
    'repassage': 'Repassage',
    'lavage_repassage': 'Lavage + Repassage',
    'teinture': 'Teinture',
    'nettoyage_sec': 'Nettoyage à sec',
    'retouche': 'Retouche',
    'autre': 'Autre',
}
SERVICE_TYPES_AR = {
    'lavage': 'غسيل',
    'repassage': 'كي',
    'lavage_repassage': 'غسيل + كي',
    'teinture': 'صباغة',
    'nettoyage_sec': 'تنظيف جاف',
    'retouche': 'تعديل',
    'autre': 'أخرى',
}

class Order:
    @staticmethod
    def generate_order_number():
        return f"MB-{datetime.now().strftime('%Y%m%d')}-{''.join(random.choices(string.digits, k=4))}"

    @staticmethod
    def generate_pickup_code():
        return ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))

    @staticmethod
    def _all(conn, sql, params=()):
        c = conn.cursor() if is_pg() else conn.execute(sql, params)
        if is_pg(): c.execute(sql, params)
        rows = c.fetchall()
        if is_pg(): c.close()
        return [dict(r) for r in rows]

    @staticmethod
    def _one(conn, sql, params=()):
        rows = Order._all(conn, sql, params)
        return rows[0] if rows else None

    @staticmethod
    def _exec(conn, sql, params=()):
        c = conn.cursor() if is_pg() else conn.execute(sql, params)
        if is_pg(): c.execute(sql, params)
        return c

    @staticmethod
    def _items(conn, oid):
        return Order._all(conn, f'''SELECT oi.*, z.name zone_name FROM order_items oi LEFT JOIN zones z ON z.id=oi.zone_id WHERE oi.order_id={P} ORDER BY oi.id''', (oid,))

    @staticmethod
    def _hist(conn, oid):
        return Order._all(conn, f'''SELECT h.*, u.full_name user_name, z1.name zone_from_name, z2.name zone_to_name FROM order_history h LEFT JOIN users u ON u.id=h.user_id LEFT JOIN zones z1 ON z1.id=h.zone_from LEFT JOIN zones z2 ON z2.id=h.zone_to WHERE h.order_id={P} ORDER BY h.timestamp DESC''', (oid,))

    @staticmethod
    def _enrich(conn, o, with_history=False):
        if not o: return None
        o = dict(o)
        o['items'] = Order._items(conn, o['id'])
        o['items_count'] = len(o['items'])
        o['total_price'] = round(sum(float(i.get('final_price') or 0) for i in o['items']), 2) if o['items'] else float(o.get('total_price') or 0)
        o['service_type_label'] = SERVICE_TYPES.get(o.get('service_type', ''), o.get('service_type', ''))
        if with_history:
            o['history'] = Order._hist(conn, o['id'])
        return o

    @staticmethod
    def create(pressing_id, data, items, user_id=None, manager_id=None):
        conn = get_db()
        try:
            order_number = Order.generate_order_number()
            pickup = Order.generate_pickup_code()
            total = 0
            service_type = data.get('service_type') or 'lavage_repassage'
            enriched = []
            for raw in items:
                item = Catalog.get(pressing_id, int(raw.get('catalog_item_id') or 0)) if raw.get('catalog_item_id') else None
                name = raw.get('article_type') or (item or {}).get('name')
                price = float(raw.get('final_price') or (item or {}).get('price') or 0)
                total += price
                enriched.append({
                    'catalog_item_id': (item or {}).get('id'),
                    'article_type': name,
                    'category': raw.get('category') or (item or {}).get('category', ''),
                    'service_type': raw.get('service_type') or service_type,
                    'final_price': price,
                    'notes': raw.get('notes', ''),
                    'zone_id': data.get('zone_id'),
                })
            cur = Order._exec(conn, f'''INSERT INTO orders (pressing_id,order_number,pickup_code,customer_name,customer_phone,deposit_date,expected_pickup_date,total_price,zone_id,service_type,authorized_person_name,authorized_person_relation,notes,created_by,manager_id,global_status) VALUES ({P},{P},{P},{P},{P},{P},{P},{P},{P},{P},{P},{P},{P},{P},{P},{P})''',
                (pressing_id, order_number, pickup,
                 data.get('customer_name'), data.get('customer_phone'),
                 data.get('deposit_date'), data.get('expected_pickup_date'),
                 total, data.get('zone_id'), service_type,
                 data.get('authorized_person_name', ''),
                 data.get('authorized_person_relation', ''),
                 data.get('notes', ''), user_id, manager_id, 'received'))
            oid = cur.fetchone()['id'] if is_pg() else cur.lastrowid
            for it in enriched:
                Order._exec(conn, f'''INSERT INTO order_items (pressing_id,order_id,catalog_item_id,article_type,service_type,category,final_price,notes,status,zone_id) VALUES ({P},{P},{P},{P},{P},{P},{P},{P},{P},{P})''',
                    (pressing_id, oid, it['catalog_item_id'], it['article_type'], it['service_type'],
                     it['category'], it['final_price'], it['notes'], 'received', it['zone_id']))
            Order._history(conn, pressing_id, oid, 'created', f"Commande créée ({len(enriched)} article(s))", user_id)
            Order._op(conn, pressing_id, oid, user_id, manager_id, 'order_created', total, f'{len(enriched)} article(s)')
            conn.commit()
            return Order.get(pressing_id, oid, True)
        finally:
            conn.close()

    @staticmethod
    def _history(conn, pressing_id, oid, action, details='', user_id=None, zone_from=None, zone_to=None):
        Order._exec(conn, f'INSERT INTO order_history (pressing_id,order_id,action,details,user_id,zone_from,zone_to) VALUES ({P},{P},{P},{P},{P},{P},{P})', (pressing_id, oid, action, details, user_id, zone_from, zone_to))

    @staticmethod
    def _op(conn, pressing_id, oid, user_id, manager_id, action, amount=0, details=''):
        Order._exec(conn, f'INSERT INTO operations (pressing_id,order_id,user_id,manager_id,action_type,amount,details) VALUES ({P},{P},{P},{P},{P},{P},{P})', (pressing_id, oid, user_id, manager_id, action, amount, details))

    @staticmethod
    def get(pressing_id, oid, with_history=False):
        conn = get_db()
        try:
            o = Order._one(conn, f'''SELECT o.*, z.name zone_name, u.full_name created_by_name FROM orders o LEFT JOIN zones z ON z.id=o.zone_id LEFT JOIN users u ON u.id=o.created_by WHERE o.id={P} AND o.pressing_id={P}''', (oid, pressing_id))
            return Order._enrich(conn, o, with_history)
        finally:
            conn.close()

    @staticmethod
    def get_storage_zone(conn, pressing_id):
        """Trouve la zone 'Stockage' du pressing (insensible à la casse)."""
        rows = Order._all(conn, f"SELECT * FROM zones WHERE pressing_id={P} AND (LOWER(name) LIKE '%stockage%' OR LOWER(name) LIKE '%stock%') ORDER BY sort_order LIMIT 1", (pressing_id,))
        return rows[0] if rows else None

    @staticmethod
    def list(pressing_id, status=None, include_archived=False):
        conn = get_db()
        try:
            params = [pressing_id]
            where = f'o.pressing_id={P}'
            if not include_archived:
                where += ' AND COALESCE(o.archived,0)=0'
            if status and status != 'all':
                # Filtre explicite sur un statut
                where += f' AND o.global_status={P}'
                params.append(status)
            else:
                # Par défaut : page Commandes = uniquement les commandes pas encore retirées
                where += " AND o.global_status NOT IN ('picked_up', 'cancelled')"
            rows = Order._all(conn, f'''SELECT o.*, z.name zone_name FROM orders o LEFT JOIN zones z ON z.id=o.zone_id WHERE {where} ORDER BY o.created_at DESC LIMIT 300''', tuple(params))
            return [Order._enrich(conn, o) for o in rows]
        finally:
            conn.close()

    @staticmethod
    def search(pressing_id, q):
        conn = get_db()
        like = f'%{q}%'
        op = 'ILIKE' if is_pg() else 'LIKE'
        try:
            rows = Order._all(conn, f'''SELECT DISTINCT o.*, z.name zone_name FROM orders o LEFT JOIN zones z ON z.id=o.zone_id LEFT JOIN order_items i ON i.order_id=o.id WHERE o.pressing_id={P} AND (o.customer_name {op} {P} OR o.customer_phone {op} {P} OR o.order_number {op} {P} OR o.pickup_code {op} {P} OR i.article_type {op} {P} OR z.name {op} {P}) ORDER BY o.created_at DESC LIMIT 100''', (pressing_id, like, like, like, like, like, like))
            return [Order._enrich(conn, o) for o in rows]
        finally:
            conn.close()

    @staticmethod
    def get_zone_for_status(conn, pressing_id, status):
        """Trouve la zone correspondant à un statut via STATUS_ZONE_KEYWORDS."""
        keywords = STATUS_ZONE_KEYWORDS.get(status) or []
        if not keywords:
            return None
        zones = Order._all(conn, f"SELECT * FROM zones WHERE pressing_id={P} ORDER BY sort_order", (pressing_id,))
        for kw in keywords:
            for z in zones:
                if kw.lower() in (z.get('name') or '').lower():
                    return z
        return None

    @staticmethod
    def _auto_move_to_status_zone(conn, pressing_id, oid, new_status, user_id=None):
        target = Order.get_zone_for_status(conn, pressing_id, new_status)
        if not target:
            return
        old = Order._one(conn, f'SELECT zone_id FROM orders WHERE id={P} AND pressing_id={P}', (oid, pressing_id))
        zid = target['id']
        Order._exec(conn, f'UPDATE orders SET zone_id={P}, updated_at=CURRENT_TIMESTAMP WHERE id={P} AND pressing_id={P}',
                    (zid, oid, pressing_id))
        Order._exec(conn, f'UPDATE order_items SET zone_id={P} WHERE order_id={P} AND pressing_id={P}',
                    (zid, oid, pressing_id))
        Order._history(conn, pressing_id, oid, 'moved',
                       f'Déplacement automatique vers « {target["name"]} » (statut {new_status})',
                       user_id, (old or {}).get('zone_id'), zid)

    @staticmethod
    def set_status(pressing_id, oid, new_status, user_id=None):
        conn = get_db()
        try:
            Order._exec(conn, f"UPDATE orders SET global_status={P}, updated_at=CURRENT_TIMESTAMP WHERE id={P} AND pressing_id={P}", (new_status, oid, pressing_id))
            Order._exec(conn, f"UPDATE order_items SET status={P} WHERE order_id={P} AND pressing_id={P}", (new_status, oid, pressing_id))
            Order._history(conn, pressing_id, oid, 'status_changed', f'Statut → {new_status}', user_id)
            # Routage automatique vers la zone correspondant au nouveau statut
            Order._auto_move_to_status_zone(conn, pressing_id, oid, new_status, user_id)
            conn.commit()
            return Order.get(pressing_id, oid, True)
        finally:
            conn.close()

    @staticmethod
    def mark_item_ready(pressing_id, oid, iid, user_id=None):
        conn = get_db()
        try:
            if not Order._one(conn, f'SELECT id FROM order_items WHERE id={P} AND order_id={P} AND pressing_id={P}', (iid, oid, pressing_id)):
                return None, False
            Order._exec(conn, f"UPDATE order_items SET status='ready', marked_ready_by={P}, marked_ready_at=CURRENT_TIMESTAMP WHERE id={P}", (user_id, iid))
            Order._history(conn, pressing_id, oid, 'item_ready', f'Article #{iid} prêt', user_id)
            pending = Order._one(conn, f"SELECT COUNT(*) c FROM order_items WHERE order_id={P} AND status!='ready'", (oid,))['c']
            became = False
            if int(pending) == 0:
                Order._exec(conn, f"UPDATE orders SET global_status='ready', updated_at=CURRENT_TIMESTAMP WHERE id={P} AND pressing_id={P}", (oid, pressing_id))
                Order._history(conn, pressing_id, oid, 'ready', 'Tous les articles sont prêts', user_id)
                # Déplacement automatique vers la zone Stockage
                storage_zone = Order.get_storage_zone(conn, pressing_id)
                if storage_zone:
                    old_order = Order._one(conn, f'SELECT zone_id FROM orders WHERE id={P} AND pressing_id={P}', (oid, pressing_id))
                    zone_id = storage_zone['id']
                    Order._exec(conn, f'UPDATE orders SET zone_id={P}, updated_at=CURRENT_TIMESTAMP WHERE id={P} AND pressing_id={P}', (zone_id, oid, pressing_id))
                    Order._exec(conn, f'UPDATE order_items SET zone_id={P} WHERE order_id={P} AND pressing_id={P}', (zone_id, oid, pressing_id))
                    Order._history(conn, pressing_id, oid, 'moved', f'Déplacé automatiquement vers Stockage ({storage_zone["name"]})', user_id, (old_order or {}).get('zone_id'), zone_id)
                became = True
            conn.commit()
            return Order.get(pressing_id, oid, True), became
        finally:
            conn.close()

    @staticmethod
    def complete(pressing_id, oid, user_id=None):
        conn = get_db()
        try:
            # Retirée = picked_up + archivée automatiquement → disparaît de la page Commandes
            Order._exec(conn, f"UPDATE orders SET global_status='picked_up', archived=1, actual_pickup_date=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP WHERE id={P} AND pressing_id={P}", (oid, pressing_id))
            Order._history(conn, pressing_id, oid, 'picked_up', 'Commande retirée par le client', user_id)
            conn.commit()
            return Order.get(pressing_id, oid, True)
        finally:
            conn.close()

    @staticmethod
    def cancel(pressing_id, oid, reason='', user_id=None):
        conn = get_db()
        try:
            Order._exec(conn, f"UPDATE orders SET global_status='cancelled', cancelled=1, cancel_reason={P}, updated_at=CURRENT_TIMESTAMP WHERE id={P} AND pressing_id={P}", (reason, oid, pressing_id))
            Order._history(conn, pressing_id, oid, 'cancelled', reason, user_id)
            conn.commit()
            return Order.get(pressing_id, oid, True)
        finally:
            conn.close()

    @staticmethod
    def archive(pressing_id, oid, user_id=None):
        conn = get_db()
        try:
            # Archiver = marquer comme archivée ET déplacer dans l'historique (statut picked_up)
            Order._exec(conn, f"UPDATE orders SET archived=1, global_status='picked_up', actual_pickup_date=COALESCE(actual_pickup_date, CURRENT_TIMESTAMP), updated_at=CURRENT_TIMESTAMP WHERE id={P} AND pressing_id={P}", (oid, pressing_id))
            Order._history(conn, pressing_id, oid, 'archived', 'Commande archivée et déplacée dans l\'historique', user_id)
            conn.commit()
            return True
        finally:
            conn.close()

    @staticmethod
    def move(pressing_id, oid, zone_id, user_id=None):
        conn = get_db()
        try:
            old = Order._one(conn, f'SELECT zone_id FROM orders WHERE id={P} AND pressing_id={P}', (oid, pressing_id))
            if not old: return None
            Order._exec(conn, f'UPDATE orders SET zone_id={P}, updated_at=CURRENT_TIMESTAMP WHERE id={P} AND pressing_id={P}', (zone_id, oid, pressing_id))
            Order._exec(conn, f'UPDATE order_items SET zone_id={P} WHERE order_id={P} AND pressing_id={P}', (zone_id, oid, pressing_id))
            Order._history(conn, pressing_id, oid, 'moved', 'Déplacement de zone', user_id, old.get('zone_id'), zone_id)
            conn.commit()
            return Order.get(pressing_id, oid, True)
        finally:
            conn.close()

    @staticmethod
    def stats(pressing_id):
        conn = get_db()
        try:
            today_fn = "CURRENT_DATE" if is_pg() else "DATE('now')"
            month_fn = ("DATE_TRUNC('month', created_at)" if is_pg() else "strftime('%Y-%m', created_at)")
            month_fn_pickup = ("DATE_TRUNC('month', actual_pickup_date)" if is_pg() else "strftime('%Y-%m', actual_pickup_date)")
            month_now = ("DATE_TRUNC('month', CURRENT_DATE)" if is_pg() else "strftime('%Y-%m', 'now')")
            r = Order._one(conn, f'''
                SELECT
                    COUNT(*) total,
                    SUM(CASE WHEN global_status='received' AND COALESCE(archived,0)=0 THEN 1 ELSE 0 END) received,
                    SUM(CASE WHEN global_status='in_progress' AND COALESCE(archived,0)=0 THEN 1 ELSE 0 END) in_progress,
                    SUM(CASE WHEN global_status='washed' AND COALESCE(archived,0)=0 THEN 1 ELSE 0 END) washed,
                    SUM(CASE WHEN global_status='ironed' AND COALESCE(archived,0)=0 THEN 1 ELSE 0 END) ironed,
                    SUM(CASE WHEN global_status='ready' AND COALESCE(archived,0)=0 THEN 1 ELSE 0 END) ready,
                    SUM(CASE WHEN global_status IN ('received','in_progress','washed','ironed') AND COALESCE(archived,0)=0 THEN 1 ELSE 0 END) pending,
                    SUM(CASE WHEN global_status='picked_up' THEN 1 ELSE 0 END) completed,
                    SUM(CASE WHEN global_status='cancelled' THEN 1 ELSE 0 END) cancelled,
                    COALESCE(SUM(CASE WHEN global_status='picked_up' AND DATE(actual_pickup_date)={today_fn} THEN total_price ELSE 0 END),0) revenue_today,
                    COALESCE(SUM(CASE WHEN global_status='picked_up' AND {month_fn_pickup}={month_now} THEN total_price ELSE 0 END),0) revenue_month
                FROM orders
                WHERE pressing_id={P}
            ''', (pressing_id,))
            # Reminders: 30 days
            cutoff_30 = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d')
            cutoff_90 = (datetime.now() - timedelta(days=90)).strftime('%Y-%m-%d')
            rem30 = Order._one(conn, f"SELECT COUNT(*) c FROM orders WHERE pressing_id={P} AND global_status='ready' AND deposit_date <= {P} AND COALESCE(archived,0)=0", (pressing_id, cutoff_30))
            rem90 = Order._one(conn, f"SELECT COUNT(*) c FROM orders WHERE pressing_id={P} AND global_status IN ('ready','received','in_progress') AND deposit_date <= {P} AND COALESCE(archived,0)=0", (pressing_id, cutoff_90))
            result = dict(r) if r else {}
            result['reminders_30'] = int((rem30 or {}).get('c', 0))
            result['alerts_90'] = int((rem90 or {}).get('c', 0))
            return result
        finally:
            conn.close()

    @staticmethod
    def by_service_type(pressing_id):
        """Répartition de TOUTES les commandes par type de service (lavage, repassage, ...),
        y compris les commandes archivées/récupérées/annulées : on veut le volume réel
        par type de service, pas seulement les commandes encore actives.
        Toutes les catégories connues sont renvoyées, même à 0, pour un graphique complet."""
        conn = get_db()
        try:
            rows = Order._all(conn, f'''
                SELECT COALESCE(service_type, 'autre') service_type, COUNT(*) count
                FROM orders
                WHERE pressing_id={P}
                GROUP BY COALESCE(service_type, 'autre')
            ''', (pressing_id,))
            counts = {r['service_type']: r['count'] for r in rows}
            result = [
                {'service_type': key, 'label': label, 'count': counts.get(key, 0)}
                for key, label in SERVICE_TYPES.items()
            ]
            # Au cas où une commande aurait un service_type hors de la liste connue
            for key, count in counts.items():
                if key not in SERVICE_TYPES:
                    result.append({'service_type': key, 'label': key, 'count': count})
            result.sort(key=lambda x: x['count'], reverse=True)
            return result
        finally:
            conn.close()

    @staticmethod
    def evolution(pressing_id):
        """Évolution du nombre de commandes créées, agrégée jour / semaine / mois.
        Calculée en Python à partir de created_at pour rester compatible SQLite/Postgres,
        en se basant uniquement sur les commandes réellement présentes en base."""
        conn = get_db()
        try:
            rows = Order._all(conn, f'SELECT created_at FROM orders WHERE pressing_id={P}', (pressing_id,))
        finally:
            conn.close()

        daily_counts, weekly_counts, monthly_counts = {}, {}, {}
        for row in rows:
            raw = row.get('created_at')
            if not raw:
                continue
            s = str(raw)[:10]
            try:
                d = datetime.strptime(s, '%Y-%m-%d')
            except ValueError:
                continue
            daily_counts[d.strftime('%Y-%m-%d')] = daily_counts.get(d.strftime('%Y-%m-%d'), 0) + 1
            monday = d - timedelta(days=d.weekday())
            weekly_counts[monday.strftime('%Y-%m-%d')] = weekly_counts.get(monday.strftime('%Y-%m-%d'), 0) + 1
            monthly_counts[d.strftime('%Y-%m')] = monthly_counts.get(d.strftime('%Y-%m'), 0) + 1

        today = datetime.now()

        daily = []
        for i in range(13, -1, -1):
            day = today - timedelta(days=i)
            key = day.strftime('%Y-%m-%d')
            daily.append({'label': day.strftime('%d/%m'), 'count': daily_counts.get(key, 0)})

        cur_monday = today - timedelta(days=today.weekday())
        weekly = []
        for i in range(7, -1, -1):
            wk = cur_monday - timedelta(weeks=i)
            key = wk.strftime('%Y-%m-%d')
            weekly.append({'label': wk.strftime('%d/%m'), 'count': weekly_counts.get(key, 0)})

        months_fr = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
        monthly = []
        y, m = today.year, today.month
        for i in range(11, -1, -1):
            mm = m - i
            yy = y
            while mm <= 0:
                mm += 12
                yy -= 1
            key = f'{yy:04d}-{mm:02d}'
            monthly.append({'label': months_fr[mm - 1], 'count': monthly_counts.get(key, 0)})

        return {'daily': daily, 'weekly': weekly, 'monthly': monthly}

    @staticmethod
    def list_by_status(pressing_id, status):
        return Order.list(pressing_id, status)

    @staticmethod
    def history_list(pressing_id, filters=None):
        """Full history with filters for export."""
        conn = get_db()
        try:
            params = [pressing_id]
            where = f'o.pressing_id={P}'
            f = filters or {}
            if f.get('status') and f['status'] != 'all':
                where += f' AND o.global_status={P}'; params.append(f['status'])
            if f.get('date_from'):
                where += f' AND o.deposit_date >= {P}'; params.append(f['date_from'])
            if f.get('date_to'):
                where += f' AND o.deposit_date <= {P}'; params.append(f['date_to'])
            if f.get('customer'):
                op = 'ILIKE' if is_pg() else 'LIKE'
                like = f"%{f['customer']}%"
                where += f' AND (o.customer_name {op} {P} OR o.customer_phone {op} {P})'
                params.extend([like, like])
            rows = Order._all(conn, f'''SELECT o.*, z.name zone_name FROM orders o LEFT JOIN zones z ON z.id=o.zone_id WHERE {where} ORDER BY o.created_at DESC LIMIT 1000''', tuple(params))
            return [Order._enrich(conn, o) for o in rows]
        finally:
            conn.close()
