FROM node:20-alpine

WORKDIR /app

COPY package.json yarn.lock ./
COPY frontend/package.json ./frontend/package.json
COPY studio/package.json ./studio/package.json

RUN yarn install --frozen-lockfile

COPY frontend ./frontend
COPY studio ./studio

WORKDIR /app/frontend

EXPOSE 3000

CMD ["yarn", "dev", "--hostname", "0.0.0.0"]
