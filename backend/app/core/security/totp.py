import pyotp
import qrcode
import io
import base64
from typing import Tuple, List
import secrets

def generate_totp_secret() -> str:
    """Generate a new TOTP secret"""
    return pyotp.random_base32()

def generate_totp_uri(secret: str, email: str, issuer: str = "AI Lawyer Platform") -> str:
    """Generate TOTP URI for QR code"""
    return pyotp.totp.TOTP(secret).provisioning_uri(name=email, issuer_name=issuer)

def generate_qr_code(totp_uri: str) -> str:
    """Generate QR code as base64 encoded string"""
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(totp_uri)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    buffer.seek(0)
    
    return base64.b64encode(buffer.getvalue()).decode()

def verify_totp(secret: str, token: str, window: int = 1) -> bool:
    """Verify TOTP token with time window"""
    if not secret or not token:
        return False
    totp = pyotp.TOTP(secret)
    return totp.verify(token, valid_window=window)

def generate_backup_codes(count: int = 10) -> List[str]:
    """Generate backup codes for 2FA recovery"""
    return [secrets.token_hex(4).upper() for _ in range(count)]