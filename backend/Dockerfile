FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

# Wait for MongoDB to start before running seed and server
CMD npm run start
