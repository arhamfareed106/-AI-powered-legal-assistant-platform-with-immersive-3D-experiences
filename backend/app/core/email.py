import smtplib
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
from app.config import settings

def send_email(
    email_to: str,
    subject: str,
    body: str,
    body_type: str = "plain"
) -> bool:
    """
    Send an email using SMTP
    
    Args:
        email_to: Recipient email address
        subject: Email subject
        body: Email body content
        body_type: Either "plain" or "html"
    
    Returns:
        bool: True if email sent successfully, False otherwise
    """
    # Check if email configuration is available
    if not all([settings.SMTP_HOST, settings.SMTP_USER, settings.SMTP_PASSWORD]):
        # Log warning but don't fail - email is not critical for core functionality
        print(f"Warning: Email not configured. Would send to {email_to}: {subject}")
        return False
    
    try:
        # Create message
        message = MIMEMultipart()
        message["From"] = f"{settings.EMAILS_FROM_NAME} <{settings.EMAILS_FROM_EMAIL}>"
        message["To"] = email_to
        message["Subject"] = subject
        
        # Attach body
        message.attach(MIMEText(body, body_type))
        
        # Create secure connection and send email
        context = ssl.create_default_context()
        
        if settings.SMTP_SSL:
            # Use SSL
            with smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, context=context) as server:
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(message)
        else:
            # Use TLS
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
                server.starttls(context=context)
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(message)
        
        return True
    except Exception as e:
        print(f"Failed to send email: {e}")
        return False