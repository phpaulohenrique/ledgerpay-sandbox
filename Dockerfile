FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS development
COPY prisma ./prisma
RUN pnpm prisma generate
COPY . .
EXPOSE 3000
CMD ["pnpm", "run", "start:dev"]

FROM base AS build
COPY prisma ./prisma
RUN pnpm prisma generate
COPY . .
RUN pnpm run build

FROM node:22-alpine AS production
ENV NODE_ENV=production
WORKDIR /app
RUN corepack enable
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY package.json pnpm-lock.yaml ./
EXPOSE 3000
CMD ["node", "dist/src/main.js"]
