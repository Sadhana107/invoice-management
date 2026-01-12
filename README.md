# Invoice Management and GST Calculator

## Overview
This project is a Python-based Invoice Management and GST Calculation system designed for small businesses and medical stores. It automates invoice creation, calculates GST accurately, and stores records using a MySQL database.

The goal of the project is to simplify the billing workflow, reduce manual errors, and maintain organized invoice data.

---

## Technologies Used
- Python 3
- MySQL Database
- mysql-connector-python library
- Basic file handling (optional logs)

---

## Features
- Add customer information
- Add multiple items with quantity, price, and GST percentage
- Automatic calculation of:
  - Item total
  - GST amount
  - Final invoice amount
- Save invoice records in MySQL
- Retrieve stored invoices (if implemented)
- Clean and readable console output

---

## Project Structure
```
invoice-management/
│── invoice.py
│── database.sql
│── README.md
```

---

## How to Run the Project

### Step 1: Install required Python package
```
pip install mysql-connector-python
```

### Step 2: Set up the MySQL database
1. Open MySQL Workbench or phpMyAdmin.
2. Create a new database (for example: invoice_db).
3. Import the `database.sql` file into the database.

### Step 3: Update database connection in the Python file
Open `invoice.py` and update the connection details:
```python
host = "localhost"
user = "root"
password = "yourpassword"
database = "invoice_db"
```

### Step 4: Run the script
```
python invoice.py
```

---

## What I Learned
- How to connect Python with MySQL.
- How to design invoice and GST calculation logic.
- How to validate input and avoid calculation errors.
- How to store and retrieve data from a database.
- Understanding real-world billing requirements.

---

## Future Improvements
- Add a graphical user interface (Tkinter or PyQt)
- Add PDF invoice generation
- Add authentication and user login
- Add inventory and product management
- Add discount and tax slab support
- Convert into a web-based system with a REST API

---

## Contact
Developed by: **Sadhana Singh**  
GitHub: https://github.com/Sadhana107
