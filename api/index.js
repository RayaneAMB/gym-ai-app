// Vercel function: every /api/* request lands here (see vercel.json).
// The API itself lives in server/ and is compiled to server/dist at build time.
export { default } from "../server/dist/vercel.js";
