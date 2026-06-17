FROM node:20-alpine

WORKDIR /app

COPY package.json yarn.lock ./
COPY frontend/package.json ./frontend/package.json
COPY studio/package.json ./studio/package.json

RUN yarn install --frozen-lockfile

COPY studio ./studio

WORKDIR /app/studio

EXPOSE 3333

CMD ["yarn", "dev", "--host", "0.0.0.0"]
