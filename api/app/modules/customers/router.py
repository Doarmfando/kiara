"""Rutas de clientes (SPEC-03). Cualquier usuario con sesion."""

from typing import Annotated

from fastapi import APIRouter, Query, status

from app.core.deps import CurrentUser, DbSession
from app.core.schemas import Page, Pagination
from app.modules.customers import service
from app.modules.customers.schemas import CustomerCreate, CustomerOut, CustomerUpdate

router = APIRouter(prefix="/api/customers", tags=["customers"])


@router.get("", response_model=Page[CustomerOut])
def list_customers(
    db: DbSession,
    _: CurrentUser,
    pagination: Pagination,
    q: Annotated[str | None, Query(max_length=80)] = None,
) -> Page[CustomerOut]:
    items, total = service.list_customers(db, q, pagination)
    return Page[CustomerOut].build(
        [CustomerOut.model_validate(c) for c in items], pagination, total
    )


@router.post("", response_model=CustomerOut, status_code=status.HTTP_201_CREATED)
def create_customer(body: CustomerCreate, db: DbSession, _: CurrentUser) -> CustomerOut:
    customer = service.create_customer(db, body)
    db.commit()
    return CustomerOut.model_validate(customer)


@router.patch("/{customer_id}", response_model=CustomerOut)
def update_customer(
    customer_id: int, body: CustomerUpdate, db: DbSession, _: CurrentUser
) -> CustomerOut:
    customer = service.update_customer(db, customer_id, body)
    db.commit()
    return CustomerOut.model_validate(customer)
