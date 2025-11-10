import os

class Config:
    # Secret key for sessions or security
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'your_secret_key_here'

    # Database configuration
    BASE_DIR = os.path.abspath(os.path.dirname(__file__))
    SQLALCHEMY_DATABASE_URI = 'sqlite:///' + os.path.join(BASE_DIR, 'invoice.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
