# Local development

This is a monorepo containing one or more application layers plus their
infrastructure. You can run the whole project locally with **one command** —
regardless of what language each layer is written in.

## Getting started

### Prerequisites

- Docker with Compose v2 (`docker compose version`)

### Run the containers

```sh
make dev
```

or, without `make`:

```sh
docker compose up --build --watch
```

Each container layer runs as its own service, built from
`APP/<LAYER>/Dockerfile`. Hot-reload is enabled via Compose Watch: edits
under a layer rebuild and restart that service automatically. Stop
everything with `make down` (or `Ctrl+C`).

### Services

| Layer | Folder | URL |
|-------|--------|-----|
| API | APP/API | http://localhost:8080 |
| UI | APP/UI | http://localhost:3000 |

### Configuration

Copy `.env.example` to `.env` and adjust the per-layer ports as needed.

## Project structure

```
APP/
  API/    # API layer — application code
  UI/    # UI layer — application code
IAC/
  API/    # API layer — Pulumi infrastructure
  UI/    # UI layer — Pulumi infrastructure
compose.yaml   # local dev: one service per container layer
Makefile       # `make dev` to start everything
```

## Notes

- A layer only runs locally if `APP/<LAYER>/Dockerfile` exists.
- For a faster inner loop on a specific service, see the commented `sync+restart`
  block under that service in `compose.yaml`.
