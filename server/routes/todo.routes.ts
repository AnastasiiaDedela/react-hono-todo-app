import { Hono } from "hono";
import {
  createTodo,
  deleteTodoById,
  getTodosByUserId,
  updateTodoById,
} from "../db/queries";
import { authMiddleware } from "../middlewares/auth.middleware";
import { HonoEnv } from "../types";
import { validator } from "hono/validator";
import { user } from "../../auth-schema";

export const todos = new Hono<HonoEnv>()
  .use(authMiddleware)
  .get("/", async (c) => {
    const user = c.get("user");
    try {
      const todos = await getTodosByUserId(user.id);
      return c.json(todos);
    } catch (error) {
      console.error(`Failed to fetch todos : ${error}`);
      return c.json({ error: "Failed to fetch todos" }, 500);
    }
  })
  .post("/", async (c) => {
    const user = c.get("user");
    const { title } = await c.req.json();
    try {
      if (!title || typeof title !== "string") {
        return c.json({ error: "Title is required" }, 400);
      }
      const todo = await createTodo(user.id, title);
      return c.json(todo);
    } catch (error) {
      console.error(`Failed to create todo : ${error}`);
      return c.json({ error: "Failed to create todo" }, 500);
    }
  })
  .put(
    "/:id",
    validator("json", (value, c) => {
      return {
        todoId: value["todoId"],
        title: value["title"],
      } as { todoId: string; title: string };
    }),
    async (c) => {
      const user = c.get("user");
      const { todoId, title } = await c.req.json();

      try {
        if (!title || typeof title !== "string") {
          return c.json({ error: "New title is required" }, 400);
        }

        const todo = await updateTodoById(user.id, todoId, title);
        return c.json(todo);
      } catch (error) {
        console.error(`Failed to update todo : ${error}`);
        return c.json({ error: "Failed to update todo" }, 500);
      }
    }
  )
  .delete(
    "/:id",
    validator("json", (value, c) => {
      return {
        todoId: value["todoId"],
      } as { todoId: string };
    }),
    async (c) => {
      const user = c.get("user");
      const { todoId } = await c.req.json();

      try {
        const deletedTodo = deleteTodoById(user.id, todoId);
        return c.json(deletedTodo);
      } catch (error) {
        console.error(`Failed to delete todo : ${error}`);
        return c.json({ error: "Failed to delete todo" }, 500);
      }
    }
  );
