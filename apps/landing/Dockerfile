# Build từ gốc repo: docker build -f apps/landing/Dockerfile .
FROM node:20-alpine AS build
WORKDIR /repo
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_APP_URL=/app/
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/landing/package.json apps/landing/
COPY packages/design-tokens/package.json packages/design-tokens/
RUN npm ci --no-audit --no-fund
COPY packages packages
COPY apps/landing apps/landing
RUN npm run build:landing

FROM node:20-alpine
WORKDIR /repo
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /repo/apps/landing/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/landing/.next/static apps/landing/.next/static
COPY --from=build --chown=node:node /repo/apps/landing/public apps/landing/public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=6s CMD wget -qO /dev/null http://127.0.0.1:3000/ || exit 1
CMD ["node", "apps/landing/server.js"]
