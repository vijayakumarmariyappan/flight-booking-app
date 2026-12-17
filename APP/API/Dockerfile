# Node 26 (current LTS); the major tag picks up patch releases on rebuild
FROM node:26-alpine

# Create app directory
WORKDIR /app

# Copy package files first (for caching)
COPY package*.json ./

# Install dependencies
RUN npm config set strict-ssl false && npm install --omit=dev

# Copy the rest of the app
COPY . .

# Expose port 80 (ECS default)
EXPOSE 80

# Start the server
CMD ["npm", "start"]