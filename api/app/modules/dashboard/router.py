"""Ruta de Inicio (SPEC-06). Cualquier usuario con sesion."""

from fastapi import APIRouter

from app.core.deps import CurrentUser, DbSession
from app.core.timezone import Now
from app.modules.dashboard import service
from app.modules.dashboard.schemas import DashboardOut

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/today", response_model=DashboardOut)
def today(db: DbSession, _: CurrentUser, now: Now, court_id: int | None = None) -> DashboardOut:
    return service.today(db, court_id, now)
