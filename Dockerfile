# The API, for Cloud Run. Build from the repository root.
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY api/package.json api/
COPY web/package.json web/
RUN npm ci -w api --include-workspace-root
COPY api api
RUN npm run build -w api

FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY api/package.json api/
COPY web/package.json web/
RUN npm ci -w api --omit=dev && npm cache clean --force
COPY --from=build /app/api/dist api/dist
# To create or update the tables, run the same image with: node api/scripts/migrate.ts
COPY api/scripts/migrate.ts api/scripts/
COPY api/db api/db
USER node
CMD ["node", "api/dist/index.js"]
