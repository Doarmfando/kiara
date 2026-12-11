"""Importa todos los modelos para que Alembic y las pruebas vean la metadata completa (P-22)."""

from app.modules.courts.models import Court
from app.modules.customers.models import Customer
from app.modules.reservations.models import Payment, Reservation
from app.modules.users.models import User

__all__ = ["Court", "Customer", "Payment", "Reservation", "User"]
