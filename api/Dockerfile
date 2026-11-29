FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json* tsconfig.json ./
RUN npm install
COPY server.ts ./
COPY scripts ./scripts
RUN npx tsc -p tsconfig.json
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
CMD ["node", "dist/server.js"]
