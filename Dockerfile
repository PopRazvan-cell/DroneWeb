# syntax=docker/dockerfile:1

# Stagiul 1: construiește aplicația cu Node 22 LTS.
FROM node:22-alpine AS build
WORKDIR /app

# Copiem întâi manifestele, ca stratul de dependențe să fie cache-uit între build-uri.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stagiul 2: nginx:alpine non-root, pe portul 8080.
FROM nginx:alpine AS runtime

# Configurație proprie: fallback SPA, cache pentru /assets, gzip, headere de securitate.
COPY nginx.conf /etc/nginx/nginx.conf

# Fără configurația/pagina implicită și fără scripturile de entrypoint (nu sunt necesare ca non-root).
RUN rm -f /etc/nginx/conf.d/default.conf \
    && rm -rf /docker-entrypoint.d /usr/share/nginx/html/*

COPY --from=build --chown=nginx:nginx /app/dist /usr/share/nginx/html

USER nginx
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
