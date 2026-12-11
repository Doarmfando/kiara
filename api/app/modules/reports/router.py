"""Rutas del reporte Excel (SPEC-07). Solo superadmin y administrador (BE-24)."""

import datetime as dt
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response
from pydantic import BaseModel

from app.core.deps import DbSession, require_roles
from app.modules.reports import service
from app.modules.users.models import User

router = APIRouter(prefix="/api/reports", tags=["reports"])

Manager = Annotated[User, Depends(require_roles("superadmin", "admin"))]
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


class ColumnOut(BaseModel):
    key: str
    label: str
    default: bool


@router.get("/columns", response_model=list[ColumnOut])
def list_columns(_: Manager) -> list[ColumnOut]:
    return [ColumnOut(key=c.key, label=c.label, default=c.default) for c in service.COLUMNS]


@router.get(
    "/reservations.xlsx",
    response_class=Response,
    responses={200: {"content": {XLSX: {}}}},
)
def download_reservations(
    db: DbSession,
    _: Manager,
    date_from: dt.date | None = None,
    date_to: dt.date | None = None,
    include_cancelled: bool = False,
    columns: Annotated[str | None, Query(max_length=500)] = None,
) -> Response:
    content = service.build_report(
        db, date_from, date_to, include_cancelled, service.parse_columns(columns)
    )
    return Response(
        content=content,
        media_type=XLSX,
        headers={
            "Content-Disposition": f'attachment; filename="{service.file_name(date_from, date_to)}"'
        },
    )
