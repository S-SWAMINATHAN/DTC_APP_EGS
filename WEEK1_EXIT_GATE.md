# Week 1 Exit Gate Checklist - DTC_APP_EGS

- [x] Project structure, Docker Compose, and environment templates configured
- [x] OpenAPI 3.1 specification (docs/api/openapi.yaml) and live Swagger UI (/api/docs)
- [X] Multi-tenant PostgreSQL migrations with RLS policies (hospitals, users, audit_logs, appointments)
- [x] NestJS Auth/JWT/RBAC guards (6 roles) verified for 401 Unauthorized & 403 Forbidden
- [x] Next.js admin layout, login screen, middleware, and Interactive Auth/RLS Test Console (/test-console)
- [x] Flutter Material 3 theme and login UI wired to /auth/login
- [x] Cross-tenant RLS isolation tested (hosp-1 vs hosp-2) with 403 blocking on cross-tenant queries
