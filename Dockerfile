FROM node:22-alpine

WORKDIR /app
RUN apk add --no-cache chromium python3
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Copy dependency manifests first to cache npm install layers
COPY package*.json ./
RUN npm ci && npm install --no-save yaml-loader @types/node

# Copy the rest of the repository
COPY . .

EXPOSE 3000

# Bind to 0.0.0.0 so the dev server is accessible outside the container
CMD ["npm", "run", "start", "--", "--host", "0.0.0.0"]
