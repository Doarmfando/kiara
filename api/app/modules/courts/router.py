"""Rutas de canchas (SPEC-03)."""

from fastapi import APIRouter

from app.core.deps import CurrentUser, DbSession
from app.modules.courts import service
from app.modules.courts.schemas import CourtOut

router = APIRouter(prefix="/api/courts", tags=["courts"])


@router.get("", response_model=list[CourtOut])
def list_courts(db: DbSession, _: CurrentUser) -> list[CourtOut]:
    return [CourtOut.model_validate(court) for court in service.list_active_courts(db)]
