# 🎓 Student Management — Java 21 + Angular 19

Sistema completo de gestión de estudiantes con API REST (Spring Boot 3) y frontend SPA (Angular 19).

---

## 📁 Estructura del proyecto

```
student-management/
├── backend/                    # Spring Boot 3 + Java 21
│   ├── src/main/java/com/students/
│   │   ├── controller/         # StudentController (REST endpoints)
│   │   ├── service/            # StudentService + StudentServiceImpl
│   │   ├── repository/         # StudentRepository (JPA + Projections)
│   │   ├── entity/             # Student (entidad JPA + Lombok)
│   │   ├── dto/                # ApiResponseDTO, StudentRequestDTO,
│   │   │                       # StudentResponseDTO, StudentSummaryProjection
│   │   ├── mapper/             # StudentMapper (MapStruct)
│   │   ├── exception/          # GlobalExceptionHandler, excepciones custom
│   │   └── config/             # DataInitializer (datos de prueba)
│   ├── src/main/resources/
│   │   ├── application.properties          # Perfil dev (H2)
│   │   └── application-prod.properties     # Perfil prod (PostgreSQL)
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/                   # Angular 19 (standalone + signals)
│   ├── src/app/
│   │   ├── core/
│   │   │   ├── models/         # student.model.ts (interfaces + tipos)
│   │   │   ├── services/       # student.service.ts
│   │   │   └── interceptors/   # error.interceptor.ts
│   │   └── features/students/
│   │       ├── pages/          # StudentListComponent (página principal)
│   │       └── components/     # StudentFormComponent, ConfirmDialogComponent
│   ├── proxy.conf.json         # Proxy dev → backend :8080
│   ├── nginx.conf              # Config Nginx para producción
│   └── Dockerfile
│
├── docker-compose.yml          # Orquestación: db + backend + frontend
├── Makefile                    # Comandos de desarrollo
└── .env                        # Variables de entorno
```

---

## 🚀 Inicio rápido

### Opción A — Docker Compose (recomendado)

```bash
# 1. Clonar / descomprimir el proyecto
cd student-management

# 2. Levantar todos los servicios
make up
# o sin make:
docker compose up -d --build

# 3. Acceder
#   Frontend → http://localhost:4200
#   API REST → http://localhost:8080/api/v1/students
#   H2 Console (dev) → http://localhost:8080/h2-console
```

### Opción B — Desarrollo local

```bash
# ── Terminal 1: Backend (H2 en memoria) ──
cd backend
./mvnw spring-boot:run
# API en http://localhost:8080

# ── Terminal 2: Frontend ──
cd frontend
npm install
npm start
# App en http://localhost:4200
```

---

## 📋 Comandos Make

| Comando | Descripción |
|---|---|
| `make up` | Levanta todos los servicios |
| `make down` | Detiene los servicios |
| `make logs` | Logs en tiempo real |
| `make backend-dev` | Backend local con H2 |
| `make frontend-dev` | Frontend con ng serve |
| `make backend-build` | Genera el JAR |
| `make backend-test` | Ejecuta los tests |
| `make db-shell` | Consola PostgreSQL |
| `make db-reset` | Borra el volumen de BD |
| `make clean` | Elimina imágenes y volúmenes |
| `make health` | Verifica que los servicios respondan |
| `make status` | Estado de los contenedores |

---

## 🔌 API REST — Endpoints

Base URL: `http://localhost:8080/api/v1`

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/students` | Listar todos (usa projection optimizada) |
| `GET` | `/students?search=texto` | Buscar por nombre / email |
| `GET` | `/students/{id}` | Obtener por ID |
| `POST` | `/students` | Crear estudiante |
| `PUT` | `/students/{id}` | Actualizar estudiante |
| `DELETE` | `/students/{id}` | Eliminar estudiante |
| `GET` | `/students/stats/active-count` | Conteo de activos |

### Estructura de respuesta estándar

```json
{
  "data": { ... },
  "httpStatus": 200,
  "status": "OK",
  "message": "Students retrieved successfully. Total: 5",
  "timestamp": "2024-11-15T10:30:00"
}
```

### Códigos HTTP utilizados

| Código | Situación |
|---|---|
| `200 OK` | Consulta / eliminación exitosa |
| `201 Created` | Estudiante creado |
| `202 Accepted` | Estudiante actualizado |
| `400 Bad Request` | Validación fallida |
| `404 Not Found` | Estudiante no encontrado |
| `409 Conflict` | Email ya registrado |
| `500 Internal Server Error` | Error del servidor |

### Ejemplo — Crear estudiante

```bash
curl -X POST http://localhost:8080/api/v1/students \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Carlos",
    "lastName":  "García",
    "email":     "carlos@university.edu",
    "program":   "Computer Science",
    "semester":  5,
    "gpa":       4.2,
    "phone":     "+573001234567"
  }'
```

---

## 🏗 Decisiones de arquitectura

### Backend

| Elemento | Decisión | Razón |
|---|---|---|
| **Lombok** | `@Builder`, `@Getter`, `@Setter`, etc. | Elimina boilerplate en entidades y DTOs |
| **MapStruct** | `StudentMapper` | Mapeo compile-time, sin reflexión, null-safe |
| **Projections** | `StudentSummaryProjection` | El `GET /students` sólo trae los campos de la tabla, evitando columnas pesadas (`birthDate`, `createdAt`, etc.) en queries de lista |
| **`ApiResponseDTO<T>`** | Genérico con `data`, `httpStatus`, `status`, `message`, `timestamp` | Respuesta uniforme para todos los endpoints |
| **Perfiles** | `default` → H2 · `prod` → PostgreSQL | Desarrollo sin dependencias externas; producción con BD robusta |
| **`GlobalExceptionHandler`** | `@RestControllerAdvice` | Manejo centralizado de errores con respuestas HTTP correctas |

### Frontend

| Elemento | Decisión | Razón |
|---|---|---|
| **Signals** | `signal()`, `computed()` | Reactividad granular de Angular 19, sin `BehaviorSubject` |
| **Standalone components** | Sin NgModule | Patrón moderno Angular 17+, tree-shaking mejorado |
| **`errorInterceptor`** | `HttpInterceptorFn` | Mensajes de error centralizados y amigables |
| **Lazy loading** | `loadComponent()` en rutas | Carga diferida de la página principal |
| **Proxy dev** | `proxy.conf.json` | Evita CORS en desarrollo local |

---

## 🗄 Modelo de datos

```
Student
├── id           BIGINT PK AUTO_INCREMENT
├── first_name   VARCHAR(100) NOT NULL
├── last_name    VARCHAR(100) NOT NULL
├── email        VARCHAR(150) NOT NULL UNIQUE
├── phone        VARCHAR(20)
├── program      VARCHAR(150) NOT NULL
├── semester     INTEGER NOT NULL (1–12)
├── gpa          DOUBLE (0.0–5.0)
├── birth_date   DATE
├── status       ENUM(ACTIVE, INACTIVE, GRADUATED, SUSPENDED) DEFAULT ACTIVE
├── created_at   TIMESTAMP NOT NULL
└── updated_at   TIMESTAMP
```

---

## 🔧 Requisitos del sistema

| Herramienta | Versión mínima |
|---|---|
| Java | 21 |
| Maven | 3.9+ |
| Node.js | 20+ |
| Angular CLI | 19+ |
| Docker | 24+ |
| Docker Compose | 2.20+ |

---

## 🐛 Solución de problemas

**Puerto en uso:**
```bash
# Cambiar puertos en docker-compose.yml o detener el proceso
lsof -i :8080
kill -9 <PID>
```

**Backend no conecta a BD:**
```bash
make logs-backend   # Ver logs del contenedor
make db-shell       # Verificar que la BD esté lista
```

**Frontend no ve la API (CORS en dev):**
```bash
# Verificar que proxy.conf.json esté activo
# El script npm start ya lo incluye via angular.json
```

**Limpiar todo y empezar de cero:**
```bash
make clean
make up
```
