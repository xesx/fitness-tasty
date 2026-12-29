# Build with the repository root as the context.
FROM node:24-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /repo

FROM base AS workspace
RUN npm install -g pnpm@10
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend-user-api/package.json apps/backend-user-api/
COPY lib/package.json lib/
COPY repo/package.json repo/
COPY prisma/package.json prisma/

FROM workspace AS dependencies
RUN pnpm --filter @ft/backend-user-api... install --frozen-lockfile

FROM dependencies AS migrate
COPY prisma/ prisma/
CMD ["pnpm", "prisma:migrate:deploy"]

FROM migrate AS builder
COPY lib/ lib/
COPY repo/ repo/
COPY apps/backend-user-api/ apps/backend-user-api/
RUN pnpm --filter @ft/backend-user-api... build

FROM workspace AS production
RUN pnpm --filter @ft/backend-user-api... install --prod --frozen-lockfile

FROM base AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends runit \
    && rm -rf /var/lib/apt/lists/*
COPY --from=production /repo/ ./
COPY --from=builder /repo/lib/dist/ lib/dist/
COPY --from=builder /repo/prisma/dist/ prisma/dist/
COPY --from=builder /repo/repo/dist/ repo/dist/
COPY --from=builder /repo/apps/backend-user-api/dist/ apps/backend-user-api/dist/
COPY template/ template/
WORKDIR /repo/apps/backend-user-api
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/main.js"]
