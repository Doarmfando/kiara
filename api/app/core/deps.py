"""Dependencias de sesion y rol. El permiso fino se decide en cada servicio (API-05)."""

from collections.abc import Callable
from typing import Annotated

from fastapi import Cookie, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.errors import AppError
from app.core.security import SESSION_COOKIE, read_session_token
from app.modules.users.models import User

DbSession = Annotated[Session, Depends(get_db)]


def get_current_user(
    db: DbSession,
    session: Annotated[str | None, Cookie(alias=SESSION_COOKIE)] = None,
) -> User:
    """Lee la cookie y vuelve a cargar el usuario: si fue desactivado, la sesion deja de valer."""
    user_id = read_session_token(session) if session else None
    user = db.get(User, user_id) if user_id is not None else None
    if user is None or not user.is_active:
        raise AppError(401, "NOT_AUTHENTICATED", "Inicia sesión para continuar.")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_roles(*roles: str) -> Callable[[User], User]:
    def dependency(user: CurrentUser) -> User:
        if user.role not in roles:
            raise AppError(403, "FORBIDDEN", "No tienes permiso para esta acción.")
        return user

    return dependency
