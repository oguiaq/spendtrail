FROM node:24-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Dependências em camada própria: só reinstala quando o package-lock muda.
FROM base AS deps
# O Prisma usa o OpenSSL nas migrações.
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

# Aplica as migrações e termina.
FROM deps AS migrate
CMD ["npx", "prisma", "migrate", "deploy"]

FROM deps AS build
COPY . .
RUN npx prisma generate && BUILD_STANDALONE=1 npm run build

# O Next só copia a pasta public se ela existir; aqui, ela sempre existe.
RUN mkdir -p public

# Imagem final: só o servidor gerado, sem código-fonte nem ferramentas.
FROM base AS app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
