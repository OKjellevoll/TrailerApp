# ./Dockerfile  (backend root with src/server.js)
FROM node:22-bookworm-slim
WORKDIR /app
COPY package*.json ./
# build tools + ffmpeg (prebuilt b-sqlite3 usually OK, tools are a safe fallback)
RUN apt-get update \
 && apt-get install -y ffmpeg build-essential python3 \
 && rm -rf /var/lib/apt/lists/*
RUN npm ci --omit=dev
COPY src ./src
RUN mkdir -p uploads && chown -R node:node /app
USER node
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
CMD ["node","src/server.js"]