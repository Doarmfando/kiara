"""Errores de la API con forma fija {code, message, details} (API-03, API-04)."""

from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


class AppError(Exception):
    def __init__(
        self, status: int, code: str, message: str, details: dict[str, Any] | None = None
    ) -> None:
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.details = details or {}


def error_response(status: int, code: str, message: str, details: Any = None) -> JSONResponse:
    return JSONResponse(
        status_code=status, content={"code": code, "message": message, "details": details or {}}
    )


HTTP_CODES = {
    401: ("NOT_AUTHENTICATED", "Inicia sesión para continuar."),
    403: ("FORBIDDEN", "No tienes permiso para esta acción."),
    404: ("NOT_FOUND", "No encontrado."),
    405: ("METHOD_NOT_ALLOWED", "Método no permitido."),
}


async def _app_error(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, AppError)
    return error_response(exc.status, exc.code, exc.message, exc.details)


async def _validation_error(_: Request, exc: Exception) -> JSONResponse:
    # 400 en lugar del 422 por defecto de FastAPI (B-27).
    assert isinstance(exc, RequestValidationError)
    fields = [
        {"field": ".".join(str(p) for p in err["loc"] if p != "body"), "message": err["msg"]}
        for err in exc.errors()
    ]
    return error_response(400, "VALIDATION_ERROR", "Revisa los datos enviados.", {"fields": fields})


async def _http_error(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, StarletteHTTPException)
    code, message = HTTP_CODES.get(exc.status_code, ("HTTP_ERROR", "Error en la petición."))
    return error_response(exc.status_code, code, message)


async def _unexpected_error(_: Request, __: Exception) -> JSONResponse:
    # Nunca trazas ni datos internos en la respuesta (API-03).
    return error_response(500, "INTERNAL_ERROR", "Ocurrió un error inesperado.")


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, _app_error)
    app.add_exception_handler(RequestValidationError, _validation_error)
    app.add_exception_handler(StarletteHTTPException, _http_error)
    app.add_exception_handler(Exception, _unexpected_error)
