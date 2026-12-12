FROM node:22-alpine
WORKDIR /game
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
COPY public ./public
USER node
EXPOSE 8796
CMD ["node", "server.js"]
