FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
ARG VITE_API_URL=http://backend:5000/api
ARG VITE_GOOGLE_BOOKS_API_KEY=
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_GOOGLE_BOOKS_API_KEY=${VITE_GOOGLE_BOOKS_API_KEY}
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build


FROM node:20-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=build /app/dist ./dist
EXPOSE 4173
CMD ["serve", "-s", "dist", "-l", "4173"]
