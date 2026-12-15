"""Arranque de la API en Railway, escuchando en IPv4 e IPv6 a la vez (B-35).

`uvicorn --host ::` escucha solo en IPv6: asyncio y uvloop activan IPV6_V6ONLY.
En Railway el chequeo de salud y el proxy publico llegan por IPv4, y la red
privada (el front) puede llegar por IPv6. Un solo socket de doble pila cubre
ambos.
"""

import os
import socket

import uvicorn


def main() -> None:
    port = int(os.environ.get("PORT", "8000"))
    sock = socket.create_server(("::", port), family=socket.AF_INET6, dualstack_ipv6=True)
    config = uvicorn.Config("app.main:app", proxy_headers=True, forwarded_allow_ips="*")
    uvicorn.Server(config).run(sockets=[sock])


if __name__ == "__main__":
    main()
