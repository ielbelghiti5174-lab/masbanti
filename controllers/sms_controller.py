import json, urllib.parse
from flask import Blueprint, request, jsonify, session

sms_bp = Blueprint('sms', __name__)

# ---- Default templates (FR + AR) ----
DEFAULT_TEMPLATES = {
    'depot': {
        'fr': "Bonjour {name},\n\nVotre commande a bien été enregistrée.\n\nCommande : {num}\nCode de retrait : *{code}*\nDate de dépôt : {date}\n\nMerci pour votre confiance. ",
        'ar': "مرحباً {name}،\nتم تسجيل طلبكم بنجاح.\nرقم الطلب: {num}\nرمز الاستلام: {code}\nتاريخ الإيداع: {date}\nشكراً لثقتكم. "
    },
    'ready': {
        'fr': "Bonjour {name},\n\nVotre commande est prête !\n\nVous pouvez venir la récupérer.\n\nCommande : {num}\nCode de retrait : *{code}*\n\nMerci. ",
        'ar': "مرحباً {name}،\nطلبكم جاهز للاستلام.\nرقم الطلب: {num}\nرمز الاستلام: {code}\nيمكنكم المجيء لاستلامه. شكراً. "
    },
    'late': {
        'fr': "Bonjour {name},\n\nVotre commande n°{num} est encore en cours de traitement.\n\nCommande : {num}\nCode de retrait : *{code}*\nDate de dépôt : {date}\n\nNous vous prions de nous excuser pour ce délai et mettons tout en œuvre pour vous livrer rapidement.\n\nMerci de votre patience. ",
        'ar': "مرحباً {name}،\nطلبكم رقم {num} لا يزال قيد المعالجة.\nرمز الاستلام: {code}\nتاريخ الإيداع: {date}\nنعتذر عن التأخر ونعمل على تسليمه في أقرب وقت. شكراً لصبركم. "
    },
    'reminder_30': {
        'fr': "Bonjour {name},\n\nVotre commande est prête depuis plus de 30 jours.\n\nCode de retrait : *{code}*\n\nNous vous invitons à venir la récupérer dans les meilleurs délais.\n\nMerci.",
        'ar': "مرحباً {name}،\nطلبكم جاهز منذ أكثر من 30 يوماً.\nرمز الاستلام: {code}\nنرجو التفضل بالمجيء في أقرب وقت. شكراً."
    },
    'alert_90': {
        'fr': "Bonjour {name},\n\nVotre commande est conservée depuis plus de 3 mois.\n\nCode de retrait : *{code}*\n\nConformément aux conditions du pressing, nous ne pouvons plus garantir notre responsabilité concernant les articles non récupérés.\n\nMerci de nous contacter rapidement.",
        'ar': "مرحباً {name}،\nطلبكم محفوظ منذ أكثر من 3 أشهر.\nرمز الاستلام: {code}\nوفقاً لشروط المصبنة، لا يمكننا ضمان المسؤولية عن المقتنيات غير المستلمة.\nيرجى التواصل معنا بسرعة. شكراً."
    },
}

TEMPLATE_LABELS = {
    'depot':       {'fr': 'Confirmation de commande', 'ar': 'تأكيد الطلب'},
    'ready':       {'fr': 'Commande prête',            'ar': 'الطلب جاهز'},
    'late':        {'fr': 'Commande en cours',         'ar': 'الطلب قيد المعالجة'},
    'reminder_30': {'fr': 'Rappel 30 jours',           'ar': 'تذكير 30 يوماً'},
    'alert_90':    {'fr': 'Alerte 90 jours',           'ar': 'تنبيه 90 يوماً'},
}


def _fmt_date(d):
    if d and len(d) >= 10:
        parts = str(d)[:10].split('-')
        if len(parts) == 3:
            return f"{parts[2]}/{parts[1]}/{parts[0]}"
    return d or ''


def _wa_phone(phone):
    p = str(phone or '').replace(' ', '').replace('-', '')
    return ('212' + p[1:]) if p.startswith('0') else p


def _wa_link(phone, msg):
    return f"https://wa.me/{_wa_phone(phone)}?text={urllib.parse.quote(msg)}"


def _get_template(pressing_id, tpl_key, lang='fr'):
    """Lire le template depuis la DB ou utiliser la valeur par défaut."""
    from models.database import get_setting
    stored = get_setting(pressing_id, f'wa_tpl_{tpl_key}_{lang}', '')
    if stored:
        return stored
    return DEFAULT_TEMPLATES.get(tpl_key, {}).get(lang, '')


def _render(tpl, order, extra=None):
    """Substituer les variables dans un template."""
    vars_ = {
        'name':  order.get('customer_name', ''),
        'code':  order.get('pickup_code', ''),
        'num':   order.get('order_number', ''),
        'date':  _fmt_date(order.get('deposit_date', '')),
        'phone': order.get('customer_phone', ''),
    }
    if extra:
        vars_.update(extra)
    for k, v in vars_.items():
        tpl = tpl.replace('{' + k + '}', str(v))
    return tpl


def build_whatsapp_message_depot(order, lang='fr', pressing_id=None):
    tpl = _get_template(pressing_id, 'depot', lang) if pressing_id else DEFAULT_TEMPLATES['depot'][lang]
    return _render(tpl, order)


def build_whatsapp_message_ready(order, lang='fr', pressing_id=None):
    tpl = _get_template(pressing_id, 'ready', lang) if pressing_id else DEFAULT_TEMPLATES['ready'][lang]
    return _render(tpl, order)


def build_whatsapp_message_late(order, lang='fr', pressing_id=None):
    tpl = _get_template(pressing_id, 'late', lang) if pressing_id else DEFAULT_TEMPLATES['late'][lang]
    return _render(tpl, order)


def build_whatsapp_reminder_30(order, lang='fr', pressing_id=None):
    tpl = _get_template(pressing_id, 'reminder_30', lang) if pressing_id else DEFAULT_TEMPLATES['reminder_30'][lang]
    return _render(tpl, order)


def build_whatsapp_alert_90(order, lang='fr', pressing_id=None):
    tpl = _get_template(pressing_id, 'alert_90', lang) if pressing_id else DEFAULT_TEMPLATES['alert_90'][lang]
    return _render(tpl, order)


# Backward compat
def build_whatsapp_message(order): return build_whatsapp_message_depot(order)
def build_monthly_reminder(order): return build_whatsapp_reminder_30(order)
def build_three_month_alert(order, deadline_str=''): return build_whatsapp_alert_90(order)


# ---- API routes ----

@sms_bp.route('/api/whatsapp/depot/<int:oid>')
def wa_depot(oid):
    if 'user_id' not in session:
        return jsonify({'error': 'Non authentifié'}), 401
    lang = request.args.get('lang', 'fr')
    from models.order import Order
    o = Order.get(session.get('pressing_id'), oid)
    if not o: return jsonify({'error': 'Introuvable'}), 404
    msg = build_whatsapp_message_depot(o, lang, session.get('pressing_id'))
    return jsonify({'message': msg, 'link': _wa_link(o.get('customer_phone'), msg)})


@sms_bp.route('/api/whatsapp/ready/<int:oid>')
def wa_ready(oid):
    if 'user_id' not in session:
        return jsonify({'error': 'Non authentifié'}), 401
    lang = request.args.get('lang', 'fr')
    from models.order import Order
    o = Order.get(session.get('pressing_id'), oid)
    if not o: return jsonify({'error': 'Introuvable'}), 404
    msg = build_whatsapp_message_ready(o, lang, session.get('pressing_id'))
    return jsonify({'message': msg, 'link': _wa_link(o.get('customer_phone'), msg)})


@sms_bp.route('/api/whatsapp/late/<int:oid>')
def wa_late(oid):
    if 'user_id' not in session:
        return jsonify({'error': 'Non authentifié'}), 401
    lang = request.args.get('lang', 'fr')
    from models.order import Order
    o = Order.get(session.get('pressing_id'), oid)
    if not o: return jsonify({'error': 'Introuvable'}), 404
    msg = build_whatsapp_message_late(o, lang, session.get('pressing_id'))
    return jsonify({'message': msg, 'link': _wa_link(o.get('customer_phone'), msg)})


@sms_bp.route('/api/whatsapp/reminder30/<int:oid>')
def wa_reminder30(oid):
    if 'user_id' not in session:
        return jsonify({'error': 'Non authentifié'}), 401
    lang = request.args.get('lang', 'fr')
    from models.order import Order
    o = Order.get(session.get('pressing_id'), oid)
    if not o: return jsonify({'error': 'Introuvable'}), 404
    msg = build_whatsapp_reminder_30(o, lang, session.get('pressing_id'))
    return jsonify({'message': msg, 'link': _wa_link(o.get('customer_phone'), msg)})


@sms_bp.route('/api/whatsapp/alert90/<int:oid>')
def wa_alert90(oid):
    if 'user_id' not in session:
        return jsonify({'error': 'Non authentifié'}), 401
    lang = request.args.get('lang', 'fr')
    from models.order import Order
    o = Order.get(session.get('pressing_id'), oid)
    if not o: return jsonify({'error': 'Introuvable'}), 404
    msg = build_whatsapp_alert_90(o, lang, session.get('pressing_id'))
    return jsonify({'message': msg, 'link': _wa_link(o.get('customer_phone'), msg)})


@sms_bp.route('/api/settings/wa-templates', methods=['GET'])
def get_wa_templates():
    if 'user_id' not in session:
        return jsonify({'error': 'Non authentifié'}), 401
    pid = session.get('pressing_id')
    result = {}
    for key, langs in DEFAULT_TEMPLATES.items():
        result[key] = {
            'label': TEMPLATE_LABELS.get(key, {'fr': key, 'ar': key}),
            'fr': _get_template(pid, key, 'fr'),
            'ar': _get_template(pid, key, 'ar'),
        }
    return jsonify(result)


@sms_bp.route('/api/settings/wa-templates', methods=['PUT'])
def save_wa_templates():
    if 'user_id' not in session:
        return jsonify({'error': 'Non authentifié'}), 401
    if session.get('role') != 'gerant':
        return jsonify({'error': 'Accès réservé au gérant'}), 403
    pid = session.get('pressing_id')
    from models.database import set_setting
    data = request.get_json() or {}
    # data = { 'depot': {'fr': '...', 'ar': '...'}, 'ready': {...}, ... }
    for key in DEFAULT_TEMPLATES.keys():
        if key in data:
            for lang in ('fr', 'ar'):
                val = (data[key].get(lang) or '').strip()
                if val:
                    set_setting(pid, f'wa_tpl_{key}_{lang}', val)
    return jsonify({'success': True})


@sms_bp.route('/api/settings/wa-templates/reset', methods=['POST'])
def reset_wa_template():
    """Réinitialiser un template spécifique à sa valeur par défaut."""
    if 'user_id' not in session:
        return jsonify({'error': 'Non authentifié'}), 401
    if session.get('role') != 'gerant':
        return jsonify({'error': 'Accès réservé au gérant'}), 403
    pid = session.get('pressing_id')
    data = request.get_json() or {}
    key = data.get('key')
    lang = data.get('lang')
    from models.database import set_setting
    if key and lang and key in DEFAULT_TEMPLATES and lang in ('fr', 'ar'):
        set_setting(pid, f'wa_tpl_{key}_{lang}', DEFAULT_TEMPLATES[key][lang])
        return jsonify({'success': True, 'value': DEFAULT_TEMPLATES[key][lang]})
    return jsonify({'error': 'Paramètre invalide'}), 400
