# Build from the repo root to use the shared pnpm lockfile.
FROM node:24-alpine AS builder
RUN npm install -g pnpm@10
WORKDIR /repo

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/frontend-landing/package.json apps/frontend-landing/
COPY lib/package.json lib/
RUN pnpm --filter @ft/frontend-landing... install --frozen-lockfile

COPY lib/ lib/
RUN pnpm --filter @ft/lib build
COPY apps/frontend-landing/ apps/frontend-landing/
ARG VITE_LANDING_SITE_HOST
ARG VITE_LANDING_SITE_ORIGIN
ARG VITE_LANDING_CONTACT_EMAIL
ARG VITE_LANDING_USER_API_URL=/api
RUN pnpm --filter @ft/frontend-landing build

FROM nginx:alpine
COPY --from=builder /repo/apps/frontend-landing/dist/ /usr/share/nginx/html/
EXPOSE 80
