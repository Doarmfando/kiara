"""Comandos de administracion.

Uso, desde api/ (o en la consola del servicio de Railway):
    uv run python -m app.cli create-superadmin --username <u> --full-name "<nombre>"

La contrasena se pide sin mostrarla en pantalla; nunca va como argumento.
"""

import argparse
import getpass
import sys

from app.core.db import SessionLocal
from app.core.errors import AppError
from app.modules.users.service import create_superadmin


def _ask_password() -> str:
    password = getpass.getpass("Contraseña: ")
    if getpass.getpass("Repite la contraseña: ") != password:
        raise SystemExit("Las contraseñas no coinciden. No se creó nada.")
    return password


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m app.cli")
    commands = parser.add_subparsers(dest="command", required=True)
    create = commands.add_parser("create-superadmin", help="Crea un usuario superadmin.")
    create.add_argument("--username", required=True)
    create.add_argument("--full-name", required=True)
    args = parser.parse_args(argv)

    password = _ask_password()
    with SessionLocal() as db:
        try:
            user = create_superadmin(db, args.username, args.full_name, password)
        except AppError as exc:
            print(f"Error: {exc.message}", file=sys.stderr)
            return 1
    print(f"Superadmin creado: {user.username} (id {user.id}).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
