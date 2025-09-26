// README-config-summary.md (short guide)
# Config + Infra (summary)

1. Start Elasticsearch and Kibana:
   docker-compose up -d

2. Backend (root):
   npm install
   npm run dev

3. Frontend (frontend/):
   cd frontend
   npm install
   npm run dev

Environment variables:
 - copy .env.example -> .env and adjust ELASTICSEARCH_NODE and ELASTICSEARCH_INDEX if needed.

Notes:
 - Elasticsearch in docker is configured for single-node dev with security disabled for convenience.
 - Backend uses @elastic/elasticsearch client (configured via ELASTICSEARCH_NODE).
 - Codebase will be in TypeScript; frontend components will be TSX.
