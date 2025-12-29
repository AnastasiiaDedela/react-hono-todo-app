import { and, desc, eq } from "drizzle-orm";
import { db } from "./db";
import { todos } from "./schema";

export const getTodosByUserId = async (userId: string) => {
  return await db
    .select()
    .from(todos)
    .where(eq(todos.userId, userId))
    .orderBy(desc(todos.createdAt));
};

export const createTodo = async (userId: string, title: string) => {
  const [todo] = await db
    .insert(todos)
    .values({
      userId,
      title,
    })
    .returning();

  return todo;
};

export const updateTodoById = async (
  userId: string,
  todoId: string,
  title: string
) => {
  const [todo] = await db
    .update(todos)
    .set({ title: title })
    .where(and(eq(todos.id, todoId), eq(todos.userId, userId)))
    .returning();

  return todo;
};

export const deleteTodoById = async (userId: string, todoId: string) => {
  const [deletedTodo] = await db
    .delete(todos)
    .where(and(eq(todos.id, todoId), eq(todos.userId, userId)))
    .returning();

  return deletedTodo;
};
