FROM node:22-bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends poppler-utils tesseract-ocr tesseract-ocr-eng tesseract-ocr-ben tesseract-ocr-hin espeak-ng \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json index.html ./
COPY server ./server
COPY public ./public
COPY vendor ./vendor
COPY demo ./demo
EXPOSE 10000
CMD ["node", "server/index.js"]
