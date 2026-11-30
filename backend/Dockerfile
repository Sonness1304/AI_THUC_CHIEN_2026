# Multi-stage Dockerfile for backend REST API (@team/api)
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/contracts/package.json packages/contracts/
COPY backend/package.json backend/
RUN npm ci --workspace=@team/contracts --workspace=@team/api

COPY packages/contracts/ packages/contracts/
COPY backend/ backend/
RUN npm run build --workspace=@team/contracts && npm run build --workspace=@team/api

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV API_PORT=4000
ENV API_HOST=0.0.0.0

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/packages/contracts/package.json packages/contracts/
COPY --from=builder /app/packages/contracts/dist packages/contracts/dist
COPY --from=builder /app/backend/package.json backend/
COPY --from=builder /app/backend/dist backend/dist
COPY --from=builder /app/backend/data backend/data
RUN npm ci --omit=dev --workspace=@team/contracts --workspace=@team/api

EXPOSE 4000
CMD ["node", "backend/dist/server.js"]
