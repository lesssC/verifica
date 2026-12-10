FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY tsconfig.json ./
COPY src ./src
COPY public ./public
RUN npm run build:web
USER node
EXPOSE 3000
CMD ["npx", "tsx", "src/server.ts"]
