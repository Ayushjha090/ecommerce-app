# Backend Docker Compose

The backend owns its Compose setup in this directory. It runs the API and its MariaDB database.

## Local Backend

```bash
cd ecommerce_app
cp .env.example .env
docker compose up --build
```

The API runs on `http://localhost:8000`. The database starts automatically, Prisma generates the client, and migrations run with `prisma migrate deploy`.

## Production-style Run

```bash
cd ecommerce_app
docker compose --env-file .env.production -f compose.yaml -f compose.prod.yaml up --build -d
```

`compose.prod.yaml` requires real values from the server environment, CI/CD secrets, or an uncommitted `.env.production`.

## GitHub-safe Secrets

Commit these:

- `compose.yaml`
- `compose.prod.yaml`
- `.env.example`
- `Dockerfile`

Do not commit these:

- `.env`
- `.env.local`
- `.env.production`
- real database passwords
- real S3 keys
- production JWT private keys

The backend expects JWT keys at `certs/private.pem` and `certs/public.pem`. For production, keep those files on the server or in your secret manager and set `JWT_CERTS_PATH` to the directory that contains them.

Use placeholders in committed Compose files:

```yaml
DB_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD outside git}
```

Then provide real values from an uncommitted env file, CI/CD secrets, or your deployment platform.

