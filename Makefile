# ═══════════════════════════════════════════════════════════════
#  Student Management – Makefile
#  Requisitos: make, docker, docker-compose, java 21, node 20
# ═══════════════════════════════════════════════════════════════

.PHONY: help up down build restart logs \
        backend-dev frontend-dev \
        backend-build frontend-build \
        backend-test clean db-shell

# Colores
CYAN  := \033[0;36m
GREEN := \033[0;32m
YELLOW:= \033[0;33m
RESET := \033[0m

## ── Default ────────────────────────────────────────────────────
help: ## Muestra esta ayuda
	@echo ""
	@echo "  $(CYAN)Student Management$(RESET) – comandos disponibles"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-22s$(RESET) %s\n", $$1, $$2}'
	@echo ""

## ── Docker Compose ─────────────────────────────────────────────
up: ## Levanta todos los servicios (build si es necesario)
	@echo "$(CYAN)► Levantando servicios...$(RESET)"
	docker compose up -d --build
	@echo "$(GREEN)✔ App disponible en http://localhost:4200$(RESET)"
	@echo "$(GREEN)✔ API disponible en http://localhost:8080/api/v1/students$(RESET)"

down: ## Detiene y elimina contenedores
	@echo "$(CYAN)► Deteniendo servicios...$(RESET)"
	docker compose down

restart: ## Reinicia todos los servicios
	docker compose restart

build: ## Construye (o reconstruye) las imágenes sin cache
	@echo "$(CYAN)► Construyendo imágenes...$(RESET)"
	docker compose build --no-cache

logs: ## Muestra logs de todos los servicios (Ctrl+C para salir)
	docker compose logs -f

logs-backend: ## Logs sólo del backend
	docker compose logs -f backend

logs-frontend: ## Logs sólo del frontend
	docker compose logs -f frontend

## ── Desarrollo local ───────────────────────────────────────────
backend-dev: ## Corre el backend en modo desarrollo (H2 en memoria)
	@echo "$(CYAN)► Iniciando backend con perfil dev...$(RESET)"
	cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

backend-dev-win: ## Corre el backend en Windows
	cd backend && mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev

frontend-dev: ## Corre el frontend con ng serve (proxy al backend local)
	@echo "$(CYAN)► Iniciando frontend en http://localhost:4200$(RESET)"
	cd frontend && npm install && npm start

## ── Build ──────────────────────────────────────────────────────
backend-build: ## Compila el backend y genera el JAR
	@echo "$(CYAN)► Compilando backend...$(RESET)"
	cd backend && ./mvnw clean package -DskipTests
	@echo "$(GREEN)✔ JAR generado en backend/target/$(RESET)"

frontend-build: ## Compila el frontend para producción
	@echo "$(CYAN)► Compilando frontend...$(RESET)"
	cd frontend && npm install && npm run build -- --configuration production
	@echo "$(GREEN)✔ Build generado en frontend/dist/$(RESET)"

## ── Tests ──────────────────────────────────────────────────────
backend-test: ## Ejecuta los tests del backend
	@echo "$(CYAN)► Ejecutando tests...$(RESET)"
	cd backend && ./mvnw test

## ── Base de datos ──────────────────────────────────────────────
db-shell: ## Abre una consola psql en el contenedor de base de datos
	docker compose exec db psql -U students_user -d studentsdb

db-reset: ## Elimina el volumen de base de datos (¡borra todos los datos!)
	@echo "$(YELLOW)⚠ Eliminando volumen de base de datos...$(RESET)"
	docker compose down -v
	@echo "$(GREEN)✔ Volumen eliminado. Usa 'make up' para recrear.$(RESET)"

## ── Limpieza ───────────────────────────────────────────────────
clean: ## Elimina contenedores, imágenes y volúmenes del proyecto
	@echo "$(CYAN)► Limpiando recursos Docker...$(RESET)"
	docker compose down -v --rmi local
	@echo "$(GREEN)✔ Limpieza completa.$(RESET)"

clean-build: ## Elimina artefactos de build locales
	cd backend && ./mvnw clean
	rm -rf frontend/dist frontend/node_modules

## ── Estado ─────────────────────────────────────────────────────
status: ## Muestra el estado de los contenedores
	docker compose ps

health: ## Verifica el health de los servicios
	@echo "$(CYAN)Backend:$(RESET)"
	@curl -sf http://localhost:8080/api/v1/students > /dev/null \
		&& echo "  $(GREEN)✔ OK$(RESET)" || echo "  $(YELLOW)✗ No responde$(RESET)"
	@echo "$(CYAN)Frontend:$(RESET)"
	@curl -sf http://localhost:4200 > /dev/null \
		&& echo "  $(GREEN)✔ OK$(RESET)" || echo "  $(YELLOW)✗ No responde$(RESET)"
