# HotelSol — Frontend (Fullstack II, DSY1104)

Autora: Marcela Sepúlveda Huircán · Duoc UC

Frontend en **React + Vite** para el caso **HotelSol**, un hotel boutique de Providencia.

- En la **Evaluación Parcial 3** se conectó a un backend real en Spring Boot: API REST, base de datos MySQL y seguridad con JWT y roles.
- El backend está en **[hotelsol-backend](https://github.com/marcelasepulveda1/hotelsol-backend)**.
- La versión de la EP2, con la base de datos simulada en localStorage, quedó guardada en la rama [`ep2`](https://github.com/marcelasepulveda1/hotelsol-frontend/tree/ep2).

## Tecnologías
- React 18 + Vite
- React Router (navegación y rutas protegidas por rol)
- Bootstrap 5 (diseño responsivo)
- `fetch` para consumir la API REST del backend
- Context API para la sesión (`AuthContext`) y el carrito (`ReservaContext`)
- Vitest + React Testing Library (pruebas unitarias y cobertura)

## Cómo ejecutar
1. Levantar primero el backend. Las instrucciones están en el README de `hotelsol-backend`. Queda en `http://localhost:8080`.
2. Levantar el frontend:
```bash
npm install
npm run dev        # sitio en http://localhost:5173
npm test           # pruebas
npm run coverage   # pruebas + reporte de cobertura
```
Si el backend está en otra dirección, por ejemplo en una instancia EC2, copia `.env.example` como `.env` y cambia `VITE_API_URL`.

## Integración con la API REST
- **Cliente HTTP** (`src/api/cliente.js`):
  - Usa `fetch` y agrega el header `Authorization: Bearer <token>` en cada petición.
  - Convierte los errores del backend en mensajes para el usuario.
  - Si el token venció (respuesta **401**), lo **renueva automáticamente** con el refresh token y repite la petición.
- **Endpoints** (`src/api/hotelApi.js`): una función por cada endpoint de `/api/v1`.
- **Sesión** (`src/api/sesion.js` + `AuthContext`):
  - Los tokens y los datos del usuario se guardan en `localStorage`, así **la sesión se mantiene al recargar la página**.
  - Al cerrar sesión, o si el refresh token también vence, se borran.
- **Rutas protegidas** (`src/components/RutaProtegida.jsx`):
  - Sin sesión, la ruta redirige al login. Después del login se vuelve a la página que se había pedido.
  - Si el rol no tiene permiso, se muestra "Acceso denegado".

## Roles y vistas

| Rol | Qué ve |
|---|---|
| Sin sesión | Tienda: inicio, habitaciones, ofertas, detalle, carrito, contacto, login y registro |
| **CLIENTE** | Tienda + confirmar reservas + **Mis reservas** |
| **VENDEDOR** | **Panel vendedor**: lista y detalle de habitaciones y de reservas. No ve botones de edición, el carrito ni la gestión de usuarios |
| **ADMIN** | Acceso total: CRUD de habitaciones, cambio de estado de reservas y **gestión de usuarios** |

## Usuarios de prueba (los crea el backend)
| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@hotelsol.cl | admin123 |
| Vendedor | vendedor@hotelsol.cl | vendedor123 |
| Cliente | juan@correo.cl | juan123 |

## Estructura
```
src/
├── api/                  Cliente HTTP (fetch + JWT), endpoints y sesión
├── context/              AuthContext (sesión) y ReservaContext (carrito)
├── hooks/useCargar.js    Hook para cargar datos de la API (cargando / error / datos)
├── components/           Componentes reutilizables y RutaProtegida
├── pages/                Vistas de la tienda
├── pages/admin/          Panel de administración y del vendedor
└── __tests__/            Pruebas (con un backend falso que reemplaza a fetch)
docs/                     Documentos de las entregas
```

## Pruebas
- **33 pruebas** con un backend falso (`src/__tests__/apoyo/apiFalsa.js`) que reemplaza a `fetch` y responde como la API real, con las mismas rutas, roles y códigos HTTP.
- Prueban el login, la sesión persistente, la renovación del token, las restricciones por rol, el flujo de reserva y el CRUD del administrador.
- **Cobertura:** 98% líneas, 92% ramas y 98% funciones. El umbral exigido es 80%.

## Documentos de la entrega
**EP3** (en el repositorio del backend):
- [ERS versión 3](https://github.com/marcelasepulveda1/hotelsol-backend/blob/main/docs/ERS_V3_HotelSol.md)
- [Documentación de APIs](https://github.com/marcelasepulveda1/hotelsol-backend/blob/main/docs/Documentacion_APIs.md)
- [Documento de APIs e Integración](https://github.com/marcelasepulveda1/hotelsol-backend/blob/main/docs/Documento_APIs_Integracion.md)
- [Manual de usuario](https://github.com/marcelasepulveda1/hotelsol-backend/blob/main/docs/Manual_Usuario_HotelSol.md)

**EP2:**
- [ERS versión 2](docs/ERS_V2_HotelSol.md)
- [Documento de cobertura de testing](docs/Cobertura_Testing.md)
