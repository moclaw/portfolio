# syntax=docker/dockerfile:1.6

ARG VITE_API_URL=https://api.moclawr.com

# Base stage keeps shared env and working directory setup
FROM node:20.18.0-alpine3.20 AS base
WORKDIR /app
RUN apk upgrade --no-cache

# Stage 1: install dependencies with caching
FROM base AS deps
COPY package*.json ./
RUN npm install --force

# Stage 2: build the application
FROM base AS builder
# Re-declare ARG to make it available in this stage
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN echo "Building with VITE_API_URL=${VITE_API_URL}" && npm run build

# Stage 3: Serve with Nginx
FROM nginx:alpine AS runner
ENV NODE_ENV=production

# Copy built files vào thư mục public của nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy cấu hình Nginx tùy chỉnh để handle SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Mặc định Nginx chạy trên cổng 80, bạn có thể map ra ngoài 5300 khi chạy container
EXPOSE 80

# Khởi chạy Nginx
CMD ["nginx", "-g", "daemon off;"]
