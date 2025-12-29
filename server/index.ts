import { Hono } from "hono";
import { auth } from "./lib/auth";
import { todos } from "./routes/todo.routes";
import * as z from "zod";
import { password } from "bun";
import { zValidator } from "@hono/zod-validator";

const schema = z.strictObject({
  email: z.email({ error: "email is invalid" }),
  password: z.string({ error: "password is invalid" }).min(6),
  // hello: z.number({ error: "hello is invalid" }),
});

const app = new Hono()
  .basePath("/api")
  .post("/example", zValidator("json", schema), async (c) => {
    const payload = await c.req.json();

    console.log("THIS IS MY PAYLOAD: ", payload);
    return c.text("Todo route is working!");
  });

const router = app
  .on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw))
  .route("todos", todos)
  .get("/people", (c) => {
    return c.json([
      { id: 1, name: "Alice" },
      { id: 2, name: "Bob" },
      { id: 3, name: "Charlie" },
    ]);
  });

export type AppType = typeof router;
export default app;
function get(arg0: string, arg1: (c: any) => Promise<any>) {
  throw new Error("Function not implemented.");
}
