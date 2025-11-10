from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# --------------------------
# CLIENT MODEL
# --------------------------
class Client(db.Model):
    __tablename__ = 'clients'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)  # Prevent duplicate clients
    reference_number = db.Column(db.String(50))
    contact_number = db.Column(db.String(20))
    state_code = db.Column(db.String(10))
    address = db.Column(db.String(255))

    invoices = db.relationship('Invoice', backref='client', lazy=True)  # Link invoices to client

    def __repr__(self):
        return f"<Client {self.name}>"


# --------------------------
# MEDICINE MODEL (Optional)
# --------------------------
class Medicine(db.Model):
    __tablename__ = 'medicines'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    gst_rate = db.Column(db.Float, nullable=False)

    def __repr__(self):
        return f"<Medicine {self.name}>"


# --------------------------
# INVOICE MODEL
# --------------------------
class Invoice(db.Model):
    __tablename__ = 'invoices'

    id = db.Column(db.Integer, primary_key=True)
    client_id = db.Column(db.Integer, db.ForeignKey('clients.id'))  # Link to client table
    client_name = db.Column(db.String(100), nullable=False)
    medicine_name = db.Column(db.String(100), nullable=False)
    quantity = db.Column(db.Float, nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    gst_rate = db.Column(db.Float, nullable=False)
    state_code_buyer = db.Column(db.String(2), nullable=False)
    state_code_seller = db.Column(db.String(2), nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    cgst = db.Column(db.Float, nullable=False)
    sgst = db.Column(db.Float, nullable=False)
    igst = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, server_default=db.func.now())

    def __repr__(self):
        return f"<Invoice {self.client_name} - {self.medicine_name}>"
