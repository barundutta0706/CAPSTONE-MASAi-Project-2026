FROM node:18-slim

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Expose Vite development port
EXPOSE 3000

# Overwrite host config to listen on all interfaces inside container
CMD ["npx", "vite", "--host", "0.0.0.0", "--port", "3000"]
