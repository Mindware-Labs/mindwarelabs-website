import { answer } from "../server/contact/answer.ts";

/* La función de Vercel. En desarrollo y en un servidor propio responde lo mismo
   `server/contact/node.ts`. */
export default {
  fetch: (request: Request) => answer(request, request.headers.get("x-real-ip") ?? ""),
};
