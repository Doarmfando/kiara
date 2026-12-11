"""Reglas de usuarios: comando create-superadmin (PEN-07) y gestion por rol.

SPEC-02, BE-24, BE-25.
"""

import re

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.db import escape_like
from app.core.errors import AppError
from app.core.schemas import PageParams
from app.core.security import hash_password
from app.modules.users.models import User
from app.modules.users.schemas import UserCreate, UserUpdate

USERNAME_PATTERN = re.compile(r"^[a-z0-9._]{3,30}$")
MIN_PASSWORD_LENGTH = 8


def normalize_username(username: str) -> str:
    return username.strip().lower()


def validate_new_credentials(username: str, password: str) -> None:
    if not USERNAME_PATTERN.fullmatch(username):
        raise AppError(
            400,
            "VALIDATION_ERROR",
            "El usuario debe tener de 3 a 30 caracteres: letras, números, punto o guion bajo.",
            {"fields": [{"field": "username", "message": "Formato inválido."}]},
        )
    if len(password) < MIN_PASSWORD_LENGTH:
        raise AppError(
            400,
            "VALIDATION_ERROR",
            f"La contraseña debe tener al menos {MIN_PASSWORD_LENGTH} caracteres.",
            {"fields": [{"field": "password", "message": "Muy corta."}]},
        )


def create_superadmin(db: Session, username: str, full_name: str, password: str) -> User:
    username = normalize_username(username)
    full_name = full_name.strip()
    validate_new_credentials(username, password)
    if not full_name:
        raise AppError(400, "VALIDATION_ERROR", "El nombre es obligatorio.")
    if db.scalars(select(User.id).where(User.username == username)).first() is not None:
        raise AppError(409, "USERNAME_TAKEN", "Ese nombre de usuario ya existe.")

    user = User(
        username=username,
        full_name=full_name,
        password_hash=hash_password(password),
        role="superadmin",
    )
    db.add(user)
    db.commit()
    return user


# ---------- gestion por rol (SPEC-02) ----------


def manageable_roles(actor: User) -> tuple[str, ...]:
    """Roles que el actor puede ver, crear y asignar (DA-14)."""
    if actor.role == "superadmin":
        return ("superadmin", "admin", "staff")
    if actor.role == "admin":
        return ("admin", "staff")
    return ()


def _ensure_manager(actor: User) -> None:
    if not manageable_roles(actor):
        raise AppError(403, "FORBIDDEN", "No tienes permiso para esta acción.")


def _ensure_can_assign(actor: User, role: str) -> None:
    if role not in manageable_roles(actor):
        raise AppError(403, "FORBIDDEN", "No puedes asignar ese rol.")


def _visible_user(db: Session, actor: User, user_id: int) -> User:
    """El usuario pedido, o 404 si no existe o el actor no puede verlo (admin y superadmin)."""
    user = db.get(User, user_id)
    if user is None or user.role not in manageable_roles(actor):
        raise AppError(404, "NOT_FOUND", "El usuario no existe.")
    return user


def list_users(
    db: Session, actor: User, q: str | None, is_active: bool | None, params: PageParams
) -> tuple[list[User], int]:
    _ensure_manager(actor)
    query = select(User).where(User.role.in_(manageable_roles(actor)))
    text = (q or "").strip()
    if text:
        pattern = f"%{escape_like(text)}%"
        query = query.where(
            or_(
                User.username.ilike(pattern, escape="\\"),
                User.full_name.ilike(pattern, escape="\\"),
            )
        )
    if is_active is not None:
        query = query.where(User.is_active == is_active)
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    items = db.scalars(
        query.order_by(func.lower(User.full_name), User.id)
        .offset(params.offset)
        .limit(params.page_size)
    )
    return list(items), total


def get_user(db: Session, actor: User, user_id: int) -> User:
    _ensure_manager(actor)
    return _visible_user(db, actor, user_id)


def create_user(db: Session, actor: User, data: UserCreate) -> User:
    _ensure_manager(actor)
    _ensure_can_assign(actor, data.role)
    username = normalize_username(data.username)
    validate_new_credentials(username, data.password)
    if db.scalars(select(User.id).where(User.username == username)).first() is not None:
        raise AppError(409, "USERNAME_TAKEN", "Ese nombre de usuario ya existe.")
    user = User(
        username=username,
        full_name=data.full_name,
        password_hash=hash_password(data.password),
        role=data.role,
    )
    db.add(user)
    db.flush()
    return user


def update_user(db: Session, actor: User, user_id: int, data: UserUpdate) -> User:
    _ensure_manager(actor)
    user = _visible_user(db, actor, user_id)
    changes = data.model_dump(exclude_unset=True)
    missing = [field for field, value in changes.items() if value is None]
    if missing:
        raise AppError(
            400,
            "VALIDATION_ERROR",
            "Revisa los datos enviados.",
            {"fields": [{"field": f, "message": "No puede ser vacío."} for f in missing]},
        )
    if user.id == actor.id and (
        changes.get("role", user.role) != user.role or changes.get("is_active") is False
    ):
        raise AppError(
            409, "CANNOT_CHANGE_SELF", "No puedes cambiar tu propio rol ni desactivarte."
        )
    if "role" in changes:
        _ensure_can_assign(actor, changes["role"])
    for field, value in changes.items():
        setattr(user, field, value)
    db.flush()
    return user


def set_password(db: Session, actor: User, user_id: int, password: str) -> None:
    _ensure_manager(actor)
    user = _visible_user(db, actor, user_id)
    if len(password) < MIN_PASSWORD_LENGTH:
        raise AppError(
            400,
            "VALIDATION_ERROR",
            f"La contraseña debe tener al menos {MIN_PASSWORD_LENGTH} caracteres.",
            {"fields": [{"field": "password", "message": "Muy corta."}]},
        )
    user.password_hash = hash_password(password)
    db.flush()
