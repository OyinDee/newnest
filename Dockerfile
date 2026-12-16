# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:24-bookworm-slim AS build
WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci

COPY tsconfig*.json nest-cli.json ./
COPY src ./src
RUN npm run build

# ---- Runtime stage ----
FROM node:24-bookworm-slim AS runtime
WORKDIR /usr/src/app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /usr/src/app/dist ./dist

USER node
EXPOSE 3000

CMD ["node", "dist/main.js"]
