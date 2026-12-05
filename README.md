# Speak Up Circle

A full-stack college community platform focused on **Circles**, **Communities**, **Activities**, and **Events**, built with React, TypeScript, Tailwind CSS, Express.js, SQLite3, JWT, and `bcryptjs`.

## Running Locally in VS Code (Full-Stack)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the full-stack development server (Express API + Vite frontend on port `3000`):
   ```bash
   npm run dev
   ```
3. Build for production and start:
   ```bash
   npm run build
   npm start
   ```

## Standalone Backend Server (`backend/`)

You can also run the backend independently on port `5000` (see `backend/README.md` for all Postman endpoints):

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
