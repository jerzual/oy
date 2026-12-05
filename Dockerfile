FROM node:26-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN npm install -g corepack@latest && corepack enable
WORKDIR /app
# dependency manifests first: the install layers are reused while they don't change
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# download the pnpm version pinned in package.json now, not when the container starts
RUN corepack install

FROM base AS prod-deps
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod --frozen-lockfile --ignore-scripts

FROM base AS build
# no install scripts: the `prepare` script (husky, panda codegen) needs the sources, and
# native test-only deps (canvas) don't need building here
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --ignore-scripts
COPY . .
RUN pnpm exec panda codegen && pnpm run build

# runtime: node, production dependencies and the build output only
FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json ./
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
EXPOSE 4000
CMD [ "node", "dist/server.js" ]
