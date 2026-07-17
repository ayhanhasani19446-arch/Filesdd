FROM node:20-bookworm-slim

# Install mimo CLI (downloads from Xiaomi CDN)
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates curl xz-utils \
    && rm -rf /var/lib/apt/lists/*

# Install mimo
RUN curl -fsSL https://mimo.xiaomi.com/install | bash

# App
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --omit=dev
COPY server.js ./
COPY public ./public
COPY start.sh /start.sh
RUN chmod +x /start.sh

# Persistent data dir for mimo workspace
RUN mkdir -p /data
ENV MIMO_WORKDIR=/data
ENV PORT=3000
EXPOSE 3000

CMD ["/start.sh"]
