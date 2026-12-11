"""Rutas de usuarios (SPEC-02). Solo superadmin y administrador (BE-24)."""

from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi import status as http_status

from app.core.db import unit_of_work
from app.core.deps import DbSession, require_roles
from app.core.schemas import Page, Pagination
from app.modules.users import service
from app.modules.users.models import User
from app.modules.users.schemas import PasswordIn, UserCreate, UserOut, UserUpdate

router = APIRouter(prefix="/api/users", tags=["users"])

Manager = Annotated[User, Depends(require_roles("superadmin", "admin"))]


@router.get("", response_model=Page[UserOut])
def list_users(
    db: DbSession,
    actor: Manager,
    pagination: Pagination,
    q: Annotated[str | None, Query(max_length=80)] = None,
    is_active: bool | None = None,
) -> Page[UserOut]:
    items, total = service.list_users(db, actor, q, is_active, pagination)
    return Page[UserOut].build([UserOut.model_validate(u) for u in items], pagination, total)


@router.post("", response_model=UserOut, status_code=http_status.HTTP_201_CREATED)
def create_user(body: UserCreate, db: DbSession, actor: Manager) -> UserOut:
    with unit_of_work(db):
        user = service.create_user(db, actor, body)
    return UserOut.model_validate(user)


@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: int, db: DbSession, actor: Manager) -> UserOut:
    return UserOut.model_validate(service.get_user(db, actor, user_id))


@router.patch("/{user_id}", response_model=UserOut)
def update_user(user_id: int, body: UserUpdate, db: DbSession, actor: Manager) -> UserOut:
    with unit_of_work(db):
        user = service.update_user(db, actor, user_id, body)
    return UserOut.model_validate(user)


@router.post("/{user_id}/password", status_code=http_status.HTTP_204_NO_CONTENT)
def set_password(user_id: int, body: PasswordIn, db: DbSession, actor: Manager) -> None:
    with unit_of_work(db):
        service.set_password(db, actor, user_id, body.password)
