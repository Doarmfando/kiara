"""Punto de entrada de la API: errores, routers y health."""

from fastapi import FastAPI

from app.core.config import get_settings
from app.core.errors import register_error_handlers
from app.modules.auth.router import router as auth_router
from app.modules.courts.router import router as courts_router
from app.modules.customers.router import router as customers_router
from app.modules.dashboard.router import router as dashboard_router
from app.modules.reports.router import router as reports_router
from app.modules.reservations.router import router as reservations_router
from app.modules.users.router import router as users_router

_production = get_settings().environment == "production"

# En produccion no se publica la documentacion interactiva (BE-08).
app = FastAPI(
    title="Kiara API",
    docs_url=None if _production else "/api/docs",
    redoc_url=None,
    openapi_url=None if _production else "/api/openapi.json",
)
register_error_handlers(app)
app.include_router(auth_router)
app.include_router(courts_router)
app.include_router(customers_router)
app.include_router(reservations_router)
app.include_router(dashboard_router)
app.include_router(users_router)
app.include_router(reports_router)


@app.get("/api/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok"}
