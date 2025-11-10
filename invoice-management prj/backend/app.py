from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import os

# ===========================
# FLASK APP CONFIGURATION
# ===========================
from flask import Flask
from flask_cors import CORS  # ← import CORS

app = Flask(__name__)
CORS(app)  # ← enable CORS for all routes


# Database setup
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(BASE_DIR, 'invoice.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ===========================
# DATABASE MODELS
# ===========================
class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), nullable=False, unique=True)
    email = db.Column(db.String(120), nullable=False, unique=True)
    password_hash = db.Column(db.String(200), nullable=False)


class Client(db.Model):
    __tablename__ = 'clients'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    reference_number = db.Column(db.String(50))
    contact_number = db.Column(db.String(20))
    state_code = db.Column(db.String(10))
    address = db.Column(db.String(255))

class Invoice(db.Model):
    __tablename__ = 'invoices'
    id = db.Column(db.Integer, primary_key=True)
    client_id = db.Column(db.Integer, db.ForeignKey('clients.id'))
    client_name = db.Column(db.String(100), nullable=False)
    medicine_name = db.Column(db.String(100), nullable=False)
    quantity = db.Column(db.Float, nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    gst_rate = db.Column(db.Float, nullable=False)
    cgst = db.Column(db.Float, default=0.0)
    sgst = db.Column(db.Float, default=0.0)
    igst = db.Column(db.Float, default=0.0)
    total_amount = db.Column(db.Float, nullable=False)
    state_code_buyer = db.Column(db.String(10))
    state_code_seller = db.Column(db.String(10))
    created_at = db.Column(db.DateTime, server_default=db.func.now())

    client = db.relationship('Client', backref=db.backref('invoices', lazy=True))

with app.app_context():
    db.create_all()

# ===========================
# GST CALCULATION FUNCTION
# ===========================
def calculate_gst(total_price, gst_rate, state_code_buyer, state_code_seller):
    gst_amount = total_price * gst_rate / 100
    if state_code_buyer == state_code_seller:
        return {'cgst': gst_amount / 2, 'sgst': gst_amount / 2, 'igst': 0}
    else:
        return {'cgst': 0, 'sgst': 0, 'igst': gst_amount}

# ===========================
# ROUTES
# ===========================
@app.route('/')
def home():
    return jsonify({"message": "Flask API running"}), 200

# --- USER SIGNUP ---
@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    if not username or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    if User.query.filter((User.username == username) | (User.email == email)).first():
        return jsonify({"error": "Username or Email already exists"}), 400

    hashed_pw = generate_password_hash(password)
    new_user = User(username=username, email=email, password_hash=hashed_pw)
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"message": "User registered successfully"}), 201

# --- LOGIN ---
@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    user = User.query.filter_by(email=email).first()

    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password"}), 401

    return jsonify({"message": "Login successful", "username": user.username}), 200

# --- CLIENT ROUTES ---
@app.route('/clients', methods=['POST'])
def create_client():
    data = request.get_json()
    name = data.get('name')
    reference_number = data.get('reference_number')
    contact_number = data.get('contact_number') or data.get('contact_info')
    state_code = data.get('state_code')
    address = data.get('address')

    if not name:
        return jsonify({"error": "Client name is required"}), 400

    if Client.query.filter_by(name=name).first():
        return jsonify({"error": "Client already exists"}), 400

    client = Client(
        name=name,
        reference_number=reference_number,
        contact_number=contact_number,
        state_code=state_code,
        address=address
    )
    db.session.add(client)
    db.session.commit()

    return jsonify({"message": "Client created successfully"}), 201


@app.route('/clients', methods=['GET'])
def get_clients():
    clients = Client.query.all()
    return jsonify([
        {
            "id": c.id,
            "name": c.name,
            "reference_number": c.reference_number,
            "contact_info": c.contact_number,
            "state_code": c.state_code,
            "address": c.address
        } for c in clients
    ]), 200

# --- INVOICE ROUTES ---
@app.route('/create-invoice', methods=['POST'])
def create_invoice_route():
    """Create a new invoice and calculate GST properly"""
    data = request.get_json()
    try:
        client_name = data.get('client_name')
        medicine_name = data.get('medicine_name')
        quantity = float(data.get('quantity', 0))
        unit_price = float(data.get('unit_price', 0))
        gst_rate = float(data.get('gst_rate', 0))
        state_code_buyer = data.get('state_code_buyer')
        state_code_seller = data.get('state_code_seller')

        if not all([client_name, medicine_name, state_code_buyer, state_code_seller]):
            return jsonify({"error": "Missing required invoice fields"}), 400

        total_price = quantity * unit_price
        gst = calculate_gst(total_price, gst_rate, state_code_buyer, state_code_seller)
        total_amount = total_price + gst['cgst'] + gst['sgst'] + gst['igst']

        invoice = Invoice(
            client_name=client_name,
            medicine_name=medicine_name,
            quantity=quantity,
            unit_price=unit_price,
            gst_rate=gst_rate,
            state_code_buyer=state_code_buyer,
            state_code_seller=state_code_seller,
            total_amount=total_amount,
            cgst=gst['cgst'],
            sgst=gst['sgst'],
            igst=gst['igst']
        )
        db.session.add(invoice)
        db.session.commit()

        return jsonify({"message": "Invoice created successfully"}), 201

    except Exception as e:
        print("Error while creating invoice:", e)
        return jsonify({"error": str(e)}), 500


@app.route('/invoices', methods=['GET'])
def get_invoices():
    invoices = Invoice.query.order_by(Invoice.id.desc()).all()
    return jsonify([
        {
            "id": i.id,
            "client_name": i.client_name,
            "medicine_name": i.medicine_name,
            "quantity": i.quantity,
            "unit_price": i.unit_price,
            "gst_rate": i.gst_rate,
            "cgst": i.cgst,
            "sgst": i.sgst,
            "igst": i.igst,
            "total_amount": i.total_amount,
            "state_code_buyer": i.state_code_buyer,
            "state_code_seller": i.state_code_seller
        } for i in invoices
    ]), 200


# (Optional, for View button)
@app.route('/invoice/<int:id>', methods=['GET'])
def get_invoice_by_id(id):
    invoice = Invoice.query.get(id)
    if not invoice:
        return jsonify({"error": "Invoice not found"}), 404
    return jsonify({
        "id": invoice.id,
        "client_name": invoice.client_name,
        "medicine_name": invoice.medicine_name,
        "quantity": invoice.quantity,
        "unit_price": invoice.unit_price,
        "gst_rate": invoice.gst_rate,
        "cgst": invoice.cgst,
        "sgst": invoice.sgst,
        "igst": invoice.igst,
        "total_amount": invoice.total_amount,
        "state_code_buyer": invoice.state_code_buyer,
        "state_code_seller": invoice.state_code_seller
    }), 200

# ===========================
# MAIN
# ===========================
if __name__ == '__main__':
    app.run(debug=True)
