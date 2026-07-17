#!/bin/sh
# start mimo-web server in background
cd /app
export PATH=/root/.mimocode/bin:$PATH
export PORT=${PORT:-3000}
export MIMO_WORKDIR=/data
mkdir -p /data
node server.js
