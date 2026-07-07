import json, os, re, time
from flask import Blueprint, request, jsonify, session, current_app
from werkzeug.utils import secure_filename
from models.order import Order, SERVICE_TYPES
from models.user import User
from models.catalog import Catalog
from models.zone import Zone
from controllers.sms_controller import (
    build_whatsapp_message_depot, build_whatsapp_message_ready,
    build_whatsapp_message_late, build_whatsapp_reminder_30, build_whatsapp_alert_90
)

ALLOWED_PHOTO_EXT = {'jpg', 'jpeg', 'png', 'webp', 'gif'}

orders_bp = Blueprint('orders', __name__)

def login_required():
    if 'user_id' not in session or not session.get('pressing_id'):
        return jsonify({'error': 'Non authentifié'}), 401
    return None

def gerant_required():
    e = login_required()
    if e: return e
    if session.get('role') != 'gerant':
        return jsonify({'error': 'Accès réservé au gérant'}), 403
    return None

def pid(): return session.get('pressing_id')
def uid(): return session.get('user_id')
def manager_id(): return uid() if session.get('role') == 'gerant' else session.get('manager_id')

@orders_bp.route('/api/dashboard')
def dashboard():
    # Le tableau de bord (statistiques, KPI, graphiques) est réservé au gérant.
    # Un employé qui appellerait cette route directement (ex. via l'URL de l'API)
    # reçoit un 403, exactement comme les autres routes de gestion.
    e = gerant_required()
    if e: return e
    data = Order.stats(pid())
    data['validated'] = data.get('completed', 0)
    data['evolution'] = Order.evolution(pid())
    data['by_service_type'] = Order.by_service_type(pid())
    cat_stats = Catalog.stats(pid())
    data['catalog_total'] = cat_stats['total']
    data['catalog_active'] = cat_stats['active']
    data['catalog_out_of_stock'] = cat_stats['inactive']
    data['users_total'] = User.count_by_pressing(pid())
    return jsonify(data)

@orders_bp.route('/api/service-types')
def service_types():
    e = login_required()
    if e: return e
    return jsonify(SERVICE_TYPES)

@orders_bp.route('/api/catalog', methods=['GET'])
def catalog_list():
    e = login_required()
    if e: return e
    return jsonify(Catalog.list(pid(), include_inactive=session.get('role') == 'gerant'))

@orders_bp.route('/api/catalog', methods=['POST'])
def catalog_create():
    e = gerant_required()
    if e: return e
    data = request.get_json() or {}
    if not data.get('name'): return jsonify({'error': 'Nom obligatoire'}), 400
    return jsonify({'success': True, 'item': Catalog.create(pid(), data)})

@orders_bp.route('/api/catalog/<int:iid>', methods=['PUT'])
def catalog_update(iid):
    e = gerant_required()
    if e: return e
    return jsonify({'success': True, 'item': Catalog.update(pid(), iid, request.get_json() or {})})

@orders_bp.route('/api/catalog/<int:iid>', methods=['DELETE'])
def catalog_delete(iid):
    e = gerant_required()
    if e: return e
    Catalog.delete(pid(), iid)
    return jsonify({'success': True})

@orders_bp.route('/api/catalog/<int:iid>/photo', methods=['POST'])
def catalog_upload_photo(iid):
    """Upload une photo et l'associe à l'article du catalogue."""
    e = gerant_required()
    if e: return e
    item = Catalog.get(pid(), iid)
    if not item:
        return jsonify({'success': False, 'error': 'Article introuvable'}), 404
    f = request.files.get('photo')
    if not f or not f.filename:
        return jsonify({'success': False, 'error': 'Aucun fichier reçu'}), 400
    ext = f.filename.rsplit('.', 1)[-1].lower() if '.' in f.filename else ''
    if ext not in ALLOWED_PHOTO_EXT:
        return jsonify({'success': False, 'error': 'Format non supporté (jpg/png/webp/gif)'}), 400
    safe = secure_filename(f.filename) or f'photo.{ext}'
    fname = f"cat{iid}_{int(time.time())}_{safe}"
    folder = os.path.join(current_app.static_folder, 'uploads', 'catalog')
    os.makedirs(folder, exist_ok=True)
    f.save(os.path.join(folder, fname))
    url = f'/static/uploads/catalog/{fname}'
    updated = Catalog.set_photo(pid(), iid, url)
    return jsonify({'success': True, 'item': updated, 'photo': url})

@orders_bp.route('/api/zones', methods=['GET'])
def zones_list():
    e = login_required()
    if e: return e
    return jsonify(Zone.list(pid()))

@orders_bp.route('/api/zones', methods=['POST'])
def zones_create():
    e = gerant_required()
    if e: return e
    data = request.get_json() or {}
    if not data.get('name'): return jsonify({'error': 'Nom obligatoire'}), 400
    return jsonify({'success': True, 'zone': Zone.create(pid(), data)})

@orders_bp.route('/api/zones/<int:zid>', methods=['PUT'])
def zones_update(zid):
    e = gerant_required()
    if e: return e
    return jsonify({'success': True, 'zone': Zone.update(pid(), zid, request.get_json() or {})})

@orders_bp.route('/api/zones/<int:zid>', methods=['DELETE'])
def zones_delete(zid):
    e = gerant_required()
    if e: return e
    Zone.delete(pid(), zid)
    return jsonify({'success': True})

@orders_bp.route('/api/orders', methods=['GET'])
def orders_list():
    e = login_required()
    if e: return e
    return jsonify(Order.list(pid(), request.args.get('status') or None, request.args.get('archived') == '1'))

@orders_bp.route('/api/orders', methods=['POST'])
def orders_create():
    e = login_required()
    if e: return e
    data = request.get_json() if request.is_json else request.form.to_dict()
    items = data.get('items', [])
    if isinstance(items, str):
        try: items = json.loads(items)
        except: items = []
    if not items: return jsonify({'error': 'Aucun article sélectionné'}), 400
    order = Order.create(pid(), data, items, user_id=uid(), manager_id=manager_id())
    return jsonify({'success': True, 'order': order, 'whatsapp_msg': build_whatsapp_message_depot(order, pressing_id=pid())})

@orders_bp.route('/api/orders/<int:oid>')
def order_get(oid):
    e = login_required()
    if e: return e
    o = Order.get(pid(), oid, True)
    return jsonify(o) if o else (jsonify({'error': 'Introuvable'}), 404)

@orders_bp.route('/api/orders/<int:oid>/items/<int:iid>/ready', methods=['PUT'])
def item_ready(oid, iid):
    e = login_required()
    if e: return e
    order, became = Order.mark_item_ready(pid(), oid, iid, uid())
    if not order: return jsonify({'error': 'Introuvable'}), 404
    res = {'success': True, 'order': order, 'all_ready': became}
    if became:
        res['whatsapp_msg'] = build_whatsapp_message_ready(order, pressing_id=pid())
    return jsonify(res)

@orders_bp.route('/api/orders/<int:oid>/status', methods=['PUT'])
def status(oid):
    e = login_required()
    if e: return e
    data = request.get_json() or {}
    st = data.get('status')
    if st == 'picked_up' or st == 'completed':
        # Le retrait doit passer par la page Retrait avec code, mais on garde la compatibilité
        order = Order.complete(pid(), oid, uid())
        return jsonify({'success': True, 'order': order})
    if st == 'cancelled':
        return jsonify({'success': True, 'order': Order.cancel(pid(), oid, data.get('reason', ''), uid())})
    if st in ['received', 'in_progress', 'washed', 'ironed', 'quality_check', 'ready', 'delivery']:
        order = Order.set_status(pid(), oid, st, uid())
        res = {'success': True, 'order': order}
        if st == 'ready':
            res['whatsapp_msg'] = build_whatsapp_message_ready(order, pressing_id=pid())
        return jsonify(res)
    return jsonify({'error': 'Statut invalide'}), 400

@orders_bp.route('/api/orders/<int:oid>/cancel', methods=['PUT'])
def cancel(oid):
    e = login_required()
    if e: return e
    return jsonify({'success': True, 'order': Order.cancel(pid(), oid, (request.get_json() or {}).get('reason', ''), uid())})

@orders_bp.route('/api/orders/<int:oid>/archive', methods=['PUT'])
def archive(oid):
    e = login_required()
    if e: return e
    Order.archive(pid(), oid, uid())
    order = Order.get(pid(), oid)
    return jsonify({'success': True, 'order': order})

@orders_bp.route('/api/orders/<int:oid>/move', methods=['PUT'])
def move(oid):
    e = login_required()
    if e: return e
    return jsonify({'success': True, 'order': Order.move(pid(), oid, (request.get_json() or {}).get('zone_id'), uid())})

@orders_bp.route('/api/search')
def search():
    e = login_required()
    if e: return e
    return jsonify(Order.search(pid(), request.args.get('q', '').strip()))

# ---- PICKUP MODULE ----
@orders_bp.route('/api/pickup/<string:code>')
def pickup_lookup(code):
    e = login_required()
    if e: return e
    for o in Order.search(pid(), code):
        if o.get('pickup_code') == code.upper():
            return jsonify(o)
    return jsonify({'error': 'Code invalide'}), 404

@orders_bp.route('/api/pickup/<string:code>/confirm', methods=['POST'])
def pickup_confirm(code):
    e = login_required()
    if e: return e
    for o in Order.search(pid(), code):
        if o.get('pickup_code') == code.upper():
            order = Order.complete(pid(), o['id'], uid())
            return jsonify({'success': True, 'order': order})
    return jsonify({'error': 'Introuvable'}), 404

# ---- HISTORY ----
@orders_bp.route('/api/history')
def history_list():
    e = login_required()
    if e: return e
    filters = {
        'status': request.args.get('status'),
        'date_from': request.args.get('date_from'),
        'date_to': request.args.get('date_to'),
        'customer': request.args.get('customer'),
    }
    return jsonify(Order.history_list(pid(), filters))

# ---- REMINDERS ----
@orders_bp.route('/api/reminders/30days')
def reminders_30():
    e = login_required()
    if e: return e
    from datetime import datetime, timedelta
    import urllib.parse
    cutoff = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d')
    orders = Order.list(pid(), 'ready')
    result = []
    for o in orders:
        if o.get('deposit_date', '') <= cutoff:
            msg = build_whatsapp_reminder_30(o)
            phone = o.get('customer_phone', '').replace(' ', '').replace('-', '')
            wa_phone = ('212' + phone[1:]) if phone.startswith('0') else phone
            result.append({**o, 'reminder_msg': msg, 'wa_link': f"https://wa.me/{wa_phone}?text={urllib.parse.quote(msg)}"})
    return jsonify(result)

@orders_bp.route('/api/reminders/90days')
def reminders_90():
    e = login_required()
    if e: return e
    from datetime import datetime, timedelta
    import urllib.parse
    cutoff = (datetime.now() - timedelta(days=90)).strftime('%Y-%m-%d')
    orders = Order.list(pid())
    result = []
    for o in orders:
        if o.get('global_status') not in ('picked_up', 'cancelled') and o.get('deposit_date', '') <= cutoff:
            msg = build_whatsapp_alert_90(o)
            phone = o.get('customer_phone', '').replace(' ', '').replace('-', '')
            wa_phone = ('212' + phone[1:]) if phone.startswith('0') else phone
            result.append({**o, 'alert_msg': msg, 'wa_link': f"https://wa.me/{wa_phone}?text={urllib.parse.quote(msg)}"})
    return jsonify(result)

# ---- EMPLOYEES ----
@orders_bp.route('/api/employees', methods=['GET'])
def employees():
    e = gerant_required()
    if e: return e
    return jsonify(User.list_employees(uid()))

@orders_bp.route('/api/employees', methods=['POST'])
def employees_create():
    e = gerant_required()
    if e: return e
    d = request.get_json() or {}
    username = (d.get('username') or '').strip().lower()
    password = (d.get('password') or '').strip()
    full = (d.get('full_name') or '').strip()
    if not username or not password or not full:
        return jsonify({'success': False, 'error': 'Champs obligatoires manquants'}), 400
    if User.username_exists(username):
        return jsonify({'success': False, 'error': "Ce nom d'utilisateur existe déjà"}), 400
    ok, err = User.create(username, password, full, 'employe', manager_id=uid(), pressing_id=pid())
    return jsonify({'success': ok, 'error': err})

@orders_bp.route('/api/employees/<int:eid>', methods=['DELETE'])
def employees_delete(eid):
    e = gerant_required()
    if e: return e
    return jsonify({'success': User.delete_employee(eid, uid())})

@orders_bp.route('/api/employees/<int:eid>/password', methods=['PUT'])
def employees_pwd(eid):
    e = gerant_required()
    if e: return e
    return jsonify({'success': User.update_password(eid, (request.get_json() or {}).get('password', ''), uid())})

@orders_bp.route('/api/operations')
def operations():
    e = gerant_required()
    if e: return e
    from models.database import get_db, is_pg, ph
    P = ph()
    conn = get_db()
    try:
        c = conn.cursor() if is_pg() else conn
        c.execute(f'''SELECT op.*, u.full_name user_name, o.order_number, o.customer_name FROM operations op LEFT JOIN users u ON u.id=op.user_id LEFT JOIN orders o ON o.id=op.order_id WHERE op.pressing_id={P} ORDER BY op.created_at DESC LIMIT 200''', (pid(),))
        rows = c.fetchall()
        if is_pg(): c.close()
        return jsonify([dict(r) for r in rows])
    finally:
        conn.close()
