# Enosis local development workspace.
.PHONY: dev up down logs build ps

# Start the whole stack with hot-reload (one command).
dev:
	docker compose up --build --watch

# Start in the background.
up:
	docker compose up -d --build

# Stop and remove containers.
down:
	docker compose down

# Tail logs for all services.
logs:
	docker compose logs -f

# Build images without starting.
build:
	docker compose build

# List services.
ps:
	docker compose ps
