# Connection Health Check Documentation

## Endpoint
- **Method:** `GET`
- **URL:** `http://localhost:3000/health`

## Services Verified
1. **PostgreSQL Database:** Runs `SELECT 1` against `DATABASE_URL`.
2. **Redis Cache:** Sends `PING` to `REDIS_URL`.
3. **Cloud Storage (S3):** Runs `HeadBucketCommand` on `S3_BUCKET_NAME`.

## How to Test
1. Copy `.env.example` to `.env` and fill in valid credentials.
2. Start the server: `npm run start:dev`
3. Open `http://localhost:3000/health` in your browser or Postman.
4. Healthy response returns HTTP `200` with `"status": "ok"`.
