FROM node:22-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package*.json ./
RUN npm ci

FROM deps AS development
COPY . .
EXPOSE 8000
CMD ["npm", "run", "start:dev"]

FROM deps AS production
ENV NODE_ENV=production
COPY . .
RUN npx prisma generate
EXPOSE 8000
CMD ["npm", "start"]

