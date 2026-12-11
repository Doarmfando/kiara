# kiara-api

API del sistema de alquiler de cancha. Leer primero `AGENTS.md` y `../docs/README.md`.

- `uv sync`
- Copiar `.env.example` a `.env` y completar.
- `uv run alembic upgrade head`
- `uv run uvicorn app.main:app --reload --port 8000` (docs en http://localhost:8000/api/docs)
- `uv run pytest`
- `uv run ruff check .` y `uv run ruff format --check .`
