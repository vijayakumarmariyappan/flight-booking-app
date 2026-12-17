# Step 1: Build the React app
FROM node:26-alpine AS build
WORKDIR /app
COPY . .
RUN npm config set strict-ssl false && npm ci
RUN npm run build

# Step 2: Serve built files via Nginx
FROM nginx:1.31-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
EXPOSE 80
ENTRYPOINT ["/entrypoint.sh"]
