from flask import Blueprint, request, jsonify, session, render_template
from models.user import User

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login')
def login_page(): return render_template('login.html')

@auth_bp.route('/api/auth/login', methods=['POST'])
def login():
    data=request.get_json() or {}; user=User.authenticate(data.get('username',''), data.get('password',''))
    if not user: return jsonify({'success':False,'error':'Identifiants incorrects'}),401
    session.update({'user_id':user.id,'username':user.username,'full_name':user.full_name,'role':user.role,'manager_id':user.manager_id,'pressing_id':user.pressing_id,'pressing_name':user.pressing_name})
    return jsonify({'success':True,'full_name':user.full_name,'role':user.role,'pressing_name':user.pressing_name})

@auth_bp.route('/api/auth/register', methods=['POST'])
def register():
    data=request.get_json() or {}; username=(data.get('username') or '').strip(); password=(data.get('password') or '').strip(); full_name=(data.get('full_name') or '').strip(); pressing_name=(data.get('pressing_name') or '').strip()
    if not username or not password or not full_name: return jsonify({'success':False,'error':'Tous les champs sont obligatoires'}),400
    if len(password)<6: return jsonify({'success':False,'error':'Mot de passe trop court (6 caractères min)'}),400
    if User.username_exists(username): return jsonify({'success':False,'error':"Ce nom d'utilisateur existe déjà"}),400
    ok,err=User.create(username,password,full_name,'gerant',pressing_name=pressing_name)
    return (jsonify({'success':True}) if ok else (jsonify({'success':False,'error':err or 'Erreur création'}),500))

@auth_bp.route('/api/auth/logout', methods=['POST'])
def logout(): session.clear(); return jsonify({'success':True})

@auth_bp.route('/api/auth/me')
def me():
    if 'user_id' not in session: return jsonify({'logged_in':False}),401
    return jsonify({'logged_in':True,'full_name':session.get('full_name'),'username':session.get('username'),'role':session.get('role'),'pressing_id':session.get('pressing_id'),'pressing_name':session.get('pressing_name')})
