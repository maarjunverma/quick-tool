# Stage 1: Build static assets
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies (using npm install because the repo does not include package-lock.json)
COPY package.json ./
RUN npm install --no-audit --no-fund

# Copy application source and build production bundle into /app/dist
COPY . .
RUN npm run build

# Stage 2: Serve static files with lightweight Nginx
FROM nginx:1.27-alpine AS runner

# Remove default Nginx config and install production SPA config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built static output
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

# Built-in health check for Coolify container readiness
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz > /dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
