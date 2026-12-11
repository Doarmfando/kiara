"""Usuarios iniciales: dos superadmin (desarrolladores) y la administradora (MD-10).

Solo se guarda el hash argon2, nunca la contrasena. Si el usuario ya existe
(por ejemplo, creado con el comando create-superadmin), no se toca.

Revision ID: 6622c7e7a89b
Revises: dee745480ded
Create Date: 2026-12-10 14:23:34.442798

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "6622c7e7a89b"
down_revision: str | Sequence[str] | None = "dee745480ded"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

USERS = [
    {
        "username": "brando",
        "full_name": "Brando",
        "role": "superadmin",
        "password_hash": "$argon2id$v=19$m=65536,t=3,p=4$m6M23sJR5WCas7aXTTfhqg"
        "$IHoeJrTNx4r8n2S4TYhWwoo4/P7EXVGkG6r0sm+qyPs",
    },
    {
        "username": "fabio",
        "full_name": "Fabio",
        "role": "superadmin",
        "password_hash": "$argon2id$v=19$m=65536,t=3,p=4$7//AnjSOfQ+BjAcC+3t8XA"
        "$VkRd+gGzLfH26mu37J2KppI0hs73URa2Z8Kas7SVfxs",
    },
    {
        "username": "kiara",
        "full_name": "Kiara",
        "role": "admin",
        "password_hash": "$argon2id$v=19$m=65536,t=3,p=4$RHVUY/6PelyDyYMija/hWA"
        "$cgpG0RsVgAQQTJVVgbVuh+pebvJUeI/Da3Q99TFWxWU",
    },
]


def upgrade() -> None:
    insert = sa.text(
        "INSERT INTO users (username, full_name, password_hash, role) "
        "VALUES (:username, :full_name, :password_hash, :role) "
        "ON CONFLICT (username) DO NOTHING"
    )
    for user in USERS:
        op.execute(insert.bindparams(**user))


def downgrade() -> None:
    op.execute(
        sa.text("DELETE FROM users WHERE username IN :usernames").bindparams(
            sa.bindparam("usernames", [u["username"] for u in USERS], expanding=True)
        )
    )
