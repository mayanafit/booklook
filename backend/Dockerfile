FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
# Use `npm install` instead of `npm ci` because a service-local
# package-lock.json may not exist inside each service context when
# building from the monorepo root. `npm install` will create node_modules
# and allow the subsequent `npm run build` to succeed.
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
# Copy the compiled node_modules from the build stage so native modules (better-sqlite3)
# do not need to be rebuilt in the slimmer runtime image.
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/data ./data
EXPOSE 5000
CMD ["node", "dist/index.js"]
