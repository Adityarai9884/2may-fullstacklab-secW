# Node.js URL Shortener (MongoDB)

A simple URL shortener API built with Node.js, Express, and MongoDB.

## 1) Install dependencies

```bash
npm install
```

## 2) Set environment variables

Copy `.env.example` values into your environment (or use a `.env` loader if you want).

Required values:

- `PORT`
- `MONGODB_URI`
- `BASE_URL`

## 3) Run server

```bash
npm start
```

For development:

```bash
npm run dev
```

## API Endpoints

### Create short URL

`POST /shorten`

Body:

```json
{
  "longUrl": "https://example.com/some/very/long/path"
}
```

Sample response:

```json
{
  "longUrl": "https://example.com/some/very/long/path",
  "shortCode": "AbC123x",
  "shortUrl": "http://localhost:3000/AbC123x"
}
```

### Redirect

`GET /:shortCode`

Example: `GET /AbC123x` redirects to the original URL.
