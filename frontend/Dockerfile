# ─────────────────────────────────────────────
# Stage 1 – Build Angular 19 app
# ─────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies (uses local node_modules/.bin/ng)
COPY package*.json ./
RUN npm install --silent

# Copy source
COPY . .

# Build using npx to ensure local ng is used
RUN npx ng build --configuration production

# ─────────────────────────────────────────────
# Stage 2 – Serve with Nginx
# ─────────────────────────────────────────────
FROM nginx:1.25-alpine

RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/student-management-frontend/browser /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
