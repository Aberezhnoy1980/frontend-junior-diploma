FROM node:22

WORKDIR /usr/src/app

COPY frontend/package.json frontend/package-lock.json ./frontend/
WORKDIR /usr/src/app/frontend
RUN npm ci

COPY frontend ./
RUN npm run build

WORKDIR /usr/src/app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev

COPY backend ./

ENV PORT=3001

EXPOSE 3001

CMD ["npm", "start"]
