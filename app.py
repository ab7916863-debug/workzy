from flask import Flask, request, jsonify, render_template
from flask_socketio import SocketIO, emit, join_room
from flask_cors import CORS
import html
import sqlite3
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'workzy_super_secure_random_key_2026'

# Security: CORS Policy
CORS(app, resources={r"/*": {"origins": "*"}})
socketio = SocketIO(app, cors_allowed_origins="*")

@app.route('/')
def home():
    return render_template('JobConnect3.html')

@app.route("/login2.html")
def login_page():
    return render_template("login2.html")

# Database Init: Messages + Real Users Table
def init_db():
    conn = sqlite3.connect('chat.db')
    cursor = conn.cursor()
    
    # 1. Chat Messages Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sender_id TEXT NOT NULL,
            receiver_id TEXT NOT NULL,
            content TEXT NOT NULL,
            msg_type TEXT DEFAULT 'text',
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # 2. Real Users Profile Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            uid TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            phone TEXT NOT NULL,
            pay TEXT DEFAULT '950/Day',
            category TEXT DEFAULT 'Degree Holders',
            state TEXT DEFAULT 'Karnataka',
            district TEXT DEFAULT 'Shivamogga',
            taluk TEXT DEFAULT 'Shikaripura',
            desc TEXT DEFAULT '',
            blood TEXT DEFAULT 'AB+',
            emergContact TEXT DEFAULT '',
            photo TEXT DEFAULT ''
        )
    ''')
    
    conn.commit()
    conn.close()

init_db()

# Helper: Save message
def save_message_to_db(sender, receiver, text_content, msg_type='text'):
    try:
        conn = sqlite3.connect('chat.db')
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO messages (sender_id, receiver_id, content, msg_type, timestamp)
            VALUES (?, ?, ?, ?, ?)
        ''', (sender, receiver, text_content, msg_type, datetime.now().strftime("%Y-%m-%d %H:%M:%S")))
        conn.commit()
        conn.close()
        print(f"💾 [DB SAVED] Msg from {sender} to {receiver} stored in chat.db")
    except Exception as e:
        print(f"❌ [DB ERROR] {e}")

# ==========================================
# REST API ROUTES (FOR REAL PROFILES)
# ==========================================

# 1. Register / Save New User Profile
@app.route('/api/register', methods=['POST'])
def register_user():
    data = request.json or {}
    uid = str(data.get('uid', '')).strip()
    name = str(data.get('name', '')).strip()
    role = str(data.get('role', '')).strip()
    phone = str(data.get('phone', '')).strip()
    user_id = str(data.get('id', '')).strip() or f"real_user_{uid}"

    if not uid or not name or not phone:
        return jsonify({"status": "error", "message": "UID, Name, and Phone are required"}), 400

    try:
        conn = sqlite3.connect('chat.db')
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO users (id, uid, name, role, phone, pay, category, state, district, taluk, desc, blood, emergContact, photo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(uid) DO UPDATE SET
                name=excluded.name,
                role=excluded.role,
                phone=excluded.phone,
                pay=excluded.pay,
                category=excluded.category,
                state=excluded.state,
                district=excluded.district,
                taluk=excluded.taluk,
                desc=excluded.desc,
                blood=excluded.blood,
                emergContact=excluded.emergContact,
                photo=excluded.photo
        ''', (
            user_id, uid, name, role, phone,
            data.get('pay', '950/Day'),
            data.get('category', 'Degree Holders'),
            data.get('state', 'Karnataka'),
            data.get('district', 'Shivamogga'),
            data.get('taluk', 'Shikaripura'),
            data.get('desc', ''),
            data.get('blood', 'AB+'),
            data.get('emergContact', ''),
            data.get('photo', '')
        ))
        conn.commit()
        conn.close()
        return jsonify({"status": "success", "message": "User profile saved", "userId": user_id}), 201
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

# 2. Get All Registered Real Users
@app.route('/api/users', methods=['GET'])
def get_all_users():
    try:
        conn = sqlite3.connect('chat.db')
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users ORDER BY rowid DESC')
        rows = cursor.fetchall()
        users = [dict(row) for row in rows]
        conn.close()
        return jsonify(users), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

# ==========================================
# SOCKET.IO REALTIME ENGINE
# ==========================================

connected_users = {}

@socketio.on('connect')
def handle_connect():
    print(f"[+] Client connected: {request.sid}")

@socketio.on('register_user')
def handle_register(data):
    user_id = str(data.get('userId', '')).strip()
    if user_id:
        connected_users[request.sid] = user_id
        join_room(user_id)
        print(f"[+] User registered in private room: {user_id}")

@socketio.on('send_message')
def handle_send_message(data):
    print(f"\n[LIVE MESSAGE RECEIVED] Data: {data} | SID: {request.sid}")
    sender_id = connected_users.get(request.sid) or data.get('senderId') or 'anonymous_user'
    receiver_id = str(data.get('receiverId', '')).strip()
    raw_content = str(data.get('content', '') or data.get('text', '')).strip()
    msg_type = data.get('type', 'text')
    
    if not sender_id or not receiver_id or not raw_content:
        return
    
    if len(raw_content) > 500:
        return

    safe_content = html.escape(raw_content) if msg_type == 'text' else raw_content

    payload = {
        'senderId': sender_id,
        'receiverId': receiver_id,
        'content': safe_content,
        'type': msg_type,
        'timestamp': datetime.now().strftime("%I:%M %p")
    }

    # Receiver ke private room me bhejo
    emit('receive_message', payload, room=receiver_id)
    # Sender ko confirmation
    emit('message_sent', payload, room=request.sid)
    # Database me save karo
    save_message_to_db(sender_id, receiver_id, safe_content, msg_type)
    print(f"🔥 [LIVE SUCCESS] Message sent to {receiver_id}: {payload['content']}")

@socketio.on('get_chat_history')
def handle_get_chat_history(data):
    user1 = data.get('user1')
    user2 = data.get('user2')
    
    if not user1 or not user2:
        return

    try:
        conn = sqlite3.connect('chat.db')
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT sender_id, receiver_id, content, msg_type, timestamp 
            FROM messages 
            WHERE (sender_id = ? AND receiver_id = ?) 
               OR (sender_id = ? AND receiver_id = ?)
            ORDER BY id ASC
        ''', (user1, user2, user2, user1))
        
        rows = cursor.fetchall()
        history = [dict(row) for row in rows]
        conn.close()
        
        emit('chat_history_response', {'with_user': user2, 'messages': history}, room=request.sid)
    except Exception as e:
        print(f"[DB ERROR] History fetch failed: {e}")

@socketio.on('disconnect')
def handle_disconnect():
    if request.sid in connected_users:
        del connected_users[request.sid]
    print(f"[-] Client disconnected: {request.sid}")

if __name__ == '__main__':
    print("[*] Starting WorkZy Backend Server on port 5000...")
    socketio.run(app, host='0.0.0.0', port=5000, debug=True, allow_unsafe_werkzeug=True)
