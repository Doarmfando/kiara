"""Motor, sesion, base declarativa y columnas comunes de SQLAlchemy."""

from collections.abc import Iterator
from contextlib import contextmanager
from datetime import datetime

from sqlalchemy import BigInteger, DateTime, Identity, MetaData, create_engine, func
from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

from app.core.config import get_settings

# Nombres de restricciones estables para que Alembic genere migraciones predecibles (MD-06).
NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)


class IdMixin:
    """Clave primaria bigint por identidad (MD-01)."""

    id: Mapped[int] = mapped_column(BigInteger, Identity(always=False), primary_key=True)


class TimestampMixin:
    """created_at y updated_at en timestamptz (MD-05)."""

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )


engine = create_engine(get_settings().sqlalchemy_url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db() -> Iterator[Session]:
    with SessionLocal() as session:
        yield session


@contextmanager
def unit_of_work(db: Session) -> Iterator[None]:
    """Una escritura, una transaccion (API-07): confirma al final o deshace todo si algo falla."""
    try:
        yield
        db.commit()
    except Exception:
        db.rollback()
        raise


UNIQUE_VIOLATION = "23505"
FOREIGN_KEY_VIOLATION = "23503"
EXCLUSION_VIOLATION = "23P01"


def sqlstate(exc: DBAPIError) -> str | None:
    """Codigo SQLSTATE de PostgreSQL de un error de la base (por ejemplo 23P01, B-24)."""
    return getattr(exc.orig, "sqlstate", None)


def escape_like(value: str) -> str:
    """Escapa comodines para usar texto del usuario en LIKE con escape='\\'."""
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
