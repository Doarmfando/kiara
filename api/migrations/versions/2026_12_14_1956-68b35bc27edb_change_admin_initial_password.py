"""Nueva contrasena inicial de la administradora (MD-11).

Pedido del usuario antes de desplegar: la cuenta kiara deja la contrasena
corta del seed y pasa a una elegida por el usuario. Solo se guarda el hash
argon2, nunca la contrasena. La bajada restaura el hash del seed 6622c7e7a89b.

Revision ID: 68b35bc27edb
Revises: 5b960a25f266
Create Date: 2026-12-14 19:56:23.677638

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "68b35bc27edb"
down_revision: str | Sequence[str] | None = "5b960a25f266"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

USERNAME = "kiara"
NEW_HASH = (
    "$argon2id$v=19$m=65536,t=3,p=4$La9bllP1NG8CVj4EVpdySA"
    "$WIAsq8UFUcp7GH5VjVzuuZO+a+4SvLpVUcsD0uO5a7Q"
)
SEED_HASH = (
    "$argon2id$v=19$m=65536,t=3,p=4$RHVUY/6PelyDyYMija/hWA"
    "$cgpG0RsVgAQQTJVVgbVuh+pebvJUeI/Da3Q99TFWxWU"
)

UPDATE = sa.text(
    "UPDATE users SET password_hash = :new_hash "
    "WHERE username = :username AND password_hash = :old_hash"
)


def upgrade() -> None:
    op.execute(UPDATE.bindparams(new_hash=NEW_HASH, username=USERNAME, old_hash=SEED_HASH))


def downgrade() -> None:
    op.execute(UPDATE.bindparams(new_hash=SEED_HASH, username=USERNAME, old_hash=NEW_HASH))
