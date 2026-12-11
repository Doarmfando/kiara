"""Contrato de clientes (SPEC-03)."""

from typing import Annotated

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field

from app.core.schemas import OptionalText


def _clean_name(value: object) -> object:
    return " ".join(value.split()) if isinstance(value, str) else value


def _clean_phone(value: object) -> object:
    # Se aceptan espacios o guiones al escribir ("999 000 001"); se guarda solo con digitos.
    if isinstance(value, str):
        return value.replace(" ", "").replace("-", "")
    return value


FullName = Annotated[str, BeforeValidator(_clean_name), Field(min_length=2, max_length=80)]
Phone = Annotated[str, BeforeValidator(_clean_phone), Field(pattern=r"^[0-9]{9}$")]


class CustomerCreate(BaseModel):
    full_name: FullName
    phone: Phone
    notes: OptionalText = None


class CustomerUpdate(BaseModel):
    full_name: FullName | None = None
    phone: Phone | None = None
    notes: OptionalText = None


class CustomerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    phone: str
    notes: str | None
