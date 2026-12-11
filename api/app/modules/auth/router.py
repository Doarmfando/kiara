"""Rutas de autenticacion: login, logout y sesion actual (SPEC-01)."""

from fastapi import APIRouter, Response, status

from app.core.config import get_settings
from app.core.deps import CurrentUser, DbSession
from app.core.security import SESSION_COOKIE, create_session_token
from app.modules.auth import service
from app.modules.auth.schemas import LoginIn, SessionUserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])

COOKIE_PATH = "/api"


@router.post("/login", response_model=SessionUserOut)
def login(body: LoginIn, response: Response, db: DbSession) -> SessionUserOut:
    user = service.authenticate(db, body.username, body.password)
    settings = get_settings()
    response.set_cookie(
        SESSION_COOKIE,
        create_session_token(user.id),
        max_age=settings.jwt_expire_hours * 3600,
        path=COOKIE_PATH,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
    )
    return SessionUserOut.model_validate(user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response) -> None:
    settings = get_settings()
    response.delete_cookie(
        SESSION_COOKIE,
        path=COOKIE_PATH,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
    )


@router.get("/me", response_model=SessionUserOut)
def me(user: CurrentUser) -> SessionUserOut:
    return SessionUserOut.model_validate(user)
