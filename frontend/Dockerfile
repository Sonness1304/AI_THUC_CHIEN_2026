# Multi-stage Dockerfile for frontend Next.js app (@team/web)
FROM node:22-alpine AS builder
WORKDIR /app

ARG NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
ENV NEXT_PUBLIC_API_BASE_URL=${NEXT_PUBLIC_API_BASE_URL}
ENV DOCKER_BUILD=1

COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/contracts/package.json packages/contracts/
COPY frontend/package.json frontend/
RUN npm ci --workspace=@team/contracts --workspace=@team/web

COPY packages/contracts/ packages/contracts/
COPY frontend/ frontend/
RUN npm run build --workspace=@team/contracts && npm run build --workspace=@team/web

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/frontend/.next/standalone ./
COPY --from=builder /app/frontend/.next/static ./frontend/.next/static
COPY --from=builder /app/frontend/public ./frontend/public

EXPOSE 3000
CMD ["node", "frontend/server.js"]
