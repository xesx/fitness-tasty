# Build from the repository root to use the shared pnpm lockfile.
FROM node:22-alpine AS builder
RUN corepack enable && corepack prepare pnpm@10 --activate
WORKDIR /repo

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/frontend-landing/package.json apps/frontend-landing/
RUN pnpm --filter @fitness-tasty/frontend-landing... install --frozen-lockfile

COPY apps/frontend-landing/ apps/frontend-landing/
ARG LANDING_ORIGIN
RUN LANDING_ORIGIN="$LANDING_ORIGIN" pnpm --filter @fitness-tasty/frontend-landing build

FROM nginx:alpine
COPY --from=builder /repo/apps/frontend-landing/dist/ /usr/share/nginx/html/
EXPOSE 80
