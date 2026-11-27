FROM node:20-alpine AS web
WORKDIR /app/frontend
COPY frontend/package.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=4000
COPY backend/package.json backend/
RUN cd backend && npm install --omit=dev
COPY backend/ backend/
COPY --from=web /app/frontend/dist frontend/dist
EXPOSE 4000
CMD ["node", "backend/server.js"]
