"""Contrato de usuarios (SPEC-02)."""

import datetime as dt
from typing import Annotated, Literal

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, field_validator

from app.core.timezone import to_local

Role = Literal["superadmin", "admin", "staff"]


def _clean_name(value: object) -> object:
    return " ".join(value.split()) if isinstance(value, str) else value


FullName = Annotated[str, BeforeValidator(_clean_name), Field(min_length=2, max_length=80)]


class UserCreate(BaseModel):
    username: str = Field(min_length=1, max_length=50)
    full_name: FullName
    role: Role
    password: str = Field(min_length=1, max_length=200)


class UserUpdate(BaseModel):
    full_name: FullName | None = None
    role: Role | None = None
    is_active: bool | None = None


class PasswordIn(BaseModel):
    password: str = Field(min_length=1, max_length=200)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    full_name: str
    role: Role
    is_active: bool
    created_at: dt.datetime

    @field_validator("created_at")
    @classmethod
    def _in_lima(cls, value: dt.datetime) -> dt.datetime:
        return to_local(value)
