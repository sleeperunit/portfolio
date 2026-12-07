FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runner
ENV PORT=80

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY docker-start.sh /docker-start.sh
RUN chmod +x /docker-start.sh
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["/bin/sh", "/docker-start.sh"]
