FROM node:24-alpine AS build
WORKDIR /app

# The static build uses only Node's built-in modules; no install is needed.
COPY package.json ./
COPY scripts/build.mjs ./scripts/build.mjs
COPY index.html styles.css app.js state.js words.js favicon.svg ./
RUN npm run build

FROM nginx:stable-alpine
COPY --from=build /app/dist/ /usr/share/nginx/html/
EXPOSE 80
