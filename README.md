# Task Tracker

Three-tier starter architecture for a task tracker with:

- `client/`: React + Vite UI
- `server/`: FastAPI API and business logic
- `database/`: Postgres bootstrap assets

## Structure

```text
.
|-- client/
|-- database/
|   `-- init/
|-- server/
|   `-- app/
`-- docker-compose.yml
```

## Services

- Client: [http://localhost:5173](http://localhost:5173)
- Server: [http://localhost:8000/api/v1](http://localhost:8000/api/v1)
- Docs: [http://localhost:8000/docs](http://localhost:8000/docs)
- Postgres: `localhost:5432`

## Start

```bash
docker compose up --build
```

The starter app includes:

- health check endpoint
- task list and task creation API
- React UI that reads and creates tasks through the API
- Postgres wired as the persistence layer
