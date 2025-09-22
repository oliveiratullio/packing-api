# Use Node.js 18 Alpine como base
FROM node:18-alpine

# Instala pnpm globalmente
RUN npm install -g pnpm

# Define o diretório de trabalho
WORKDIR /app

# Copia os arquivos de dependências
COPY package.json pnpm-lock.yaml ./

# Instala as dependências
RUN pnpm install --frozen-lockfile

# Copia o código fonte
COPY . .

# Compila a aplicação
RUN pnpm run build

# Expõe a porta 3000
EXPOSE 8080

# Define variáveis de ambiente
ENV NODE_ENV=production
ENV PORT=8080

# Comando para iniciar a aplicação
CMD ["node", "dist/main"]
