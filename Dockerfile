FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --no-fund --no-audit
COPY index.js ./
COPY lib ./lib
COPY data ./data
COPY public ./public
USER node
EXPOSE 3000
CMD ["node", "index.js"]
