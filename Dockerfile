# ---------- Build stage ----------
FROM node:22-alpine AS builder
WORKDIR /app

# Instala todas as dependências (inclui dev: tsc, prisma)
COPY package*.json ./
RUN npm ci

# Gera o Prisma Client (precisa do schema + config)
COPY prisma.config.ts ./
COPY prisma ./prisma
RUN npx prisma generate

# Compila o TypeScript -> dist/
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ---------- Runtime stage ----------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Copia apenas o necessário para rodar (inclui node_modules com prisma CLI
# e o client já gerado, para permitir `prisma migrate deploy` no start)
COPY package*.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

EXPOSE 3000

# Aplica migrations pendentes e sobe o servidor
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
