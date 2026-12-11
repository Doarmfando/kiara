"""Reglas de inicio de sesion (SPEC-01)."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.security import verify_password
from app.modules.users.models import User
from app.modules.users.service import normalize_username


def authenticate(db: Session, username: str, password: str) -> User:
    """Usuario inexistente, contrasena erronea o usuario inactivo dan el mismo error."""
    user = db.scalars(select(User).where(User.username == normalize_username(username))).first()
    password_ok = verify_password(password, user.password_hash if user else None)
    if user is None or not password_ok or not user.is_active:
        raise AppError(401, "INVALID_CREDENTIALS", "Usuario o contraseña incorrectos.")
    return user
