.PHONY: help build up down logs restart clean test init-db

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

build: ## Build Docker images
	docker-compose build

up: ## Start containers
	docker-compose up -d

down: ## Stop containers
	docker-compose down

logs: ## Show logs
	docker-compose logs -f api

logs-db: ## Show database logs
	docker-compose logs -f db

logs-all: ## Show all logs
	docker-compose logs -f

restart: ## Restart containers
	docker-compose restart

clean: ## Stop and remove containers, volumes
	docker-compose down -v
	docker system prune -f

test: ## Run tests
	docker-compose exec api pytest

init-db: ## Initialize database
	docker-compose exec api python -m app.database.init_db

shell: ## Open shell in API container
	docker-compose exec api /bin/bash

dev: ## Start development environment
	docker-compose -f docker-compose.dev.yml up -d

dev-logs: ## Show development logs
	docker-compose -f docker-compose.dev.yml logs -f api

dev-down: ## Stop development environment
	docker-compose -f docker-compose.dev.yml down

status: ## Show container status
	docker-compose ps

