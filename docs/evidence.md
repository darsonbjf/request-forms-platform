# Evidencias de Validacao

Ultima atualizacao: 2026-07-07

Este documento registra os checks que tornam a aplicacao adequada para servir
como workload de referencia no portfolio DevOps.

## Escopo Validado

| Area | Evidencia | Resultado esperado |
| --- | --- | --- |
| Prisma | `npm run prisma:validate` | Schema valido |
| API | `npm run test:api` | Health e metrics endpoints respondem |
| Frontends | `npm run build` | Builds de `apps/web` e `apps/admin` concluidos |
| Compose | `docker compose -f docker-compose.yml config` | Compose de producao valido |
| Compose dev | `docker compose -f docker-compose-dev.yml config` | Compose local valido |
| Docker | `TAG=ci REGISTRY_NAMESPACE=local ./scripts/build-images.sh` | Imagens API, web e admin buildam |
| Secrets | `./scripts/check-sensitive-files.sh` | Sem `.env`, secrets, chaves ou dumps versionados |
| Publicacao | `./scripts/check-public-readiness.sh` | Sem marcadores internos conhecidos |
| Scan | `make security-check` | Trivy sem findings HIGH/CRITICAL |

## Endpoints Operacionais

- `GET /livez`: liveness sem dependencia externa.
- `GET /health`: health basico da API.
- `GET /readyz`: readiness com validacao de banco via Prisma.
- `GET /metrics`: metricas Prometheus via `prom-client`.

## Proximo Uso no Portfolio

Esta aplicacao deve ser usada como workload real para demonstrar:

- build de imagem;
- scan de seguranca;
- push para registry;
- deploy no template Kubernetes/GitOps;
- coleta de metricas/logs/traces no stack de observabilidade.
