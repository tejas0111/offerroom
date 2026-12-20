import fs from "node:fs/promises";
import path from "node:path";

/** Tiny JSON-file thread store for the app-owned chat history (.data/threads.json). */

export type StoredThread = {
  id: string;
  title: string;
  createdAt: string;
  messages: unknown[];
};

const FILE = path.join(process.cwd(), ".data", "threads.json");

// Serialize writes: a chat turn and a rename can land at the same time.
let queue: Promise<unknown> = Promise.resolve();
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function readAll(): Promise<StoredThread[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as StoredThread[];
  } catch {
    return [];
  }
}

async function writeAll(threads: StoredThread[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(threads));
}

export async function listThreads() {
  const threads = await readAll();
  return threads
    .map(({ id, title, createdAt }) => ({ id, title, createdAt }))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export function createThread(title: string) {
  return withLock(async () => {
    const threads = await readAll();
    const thread: StoredThread = {
      id: crypto.randomUUID(),
      title: title.trim().slice(0, 80) || "New negotiation",
      createdAt: new Date().toISOString(),
      messages: [],
    };
    threads.push(thread);
    await writeAll(threads);
    return { id: thread.id, title: thread.title, createdAt: thread.createdAt };
  });
}

export async function getThread(id: string) {
  return (await readAll()).find((t) => t.id === id) ?? null;
}

export function updateThread(id: string, patch: { title?: string }) {
  return withLock(async () => {
    const threads = await readAll();
    const thread = threads.find((t) => t.id === id);
    if (!thread) return null;
    if (patch.title) thread.title = patch.title.slice(0, 80);
    await writeAll(threads);
    return { id: thread.id, title: thread.title, createdAt: thread.createdAt };
  });
}

export function deleteThread(id: string) {
  return withLock(async () => {
    const threads = await readAll();
    await writeAll(threads.filter((t) => t.id !== id));
  });
}

export function appendMessages(id: string, messages: unknown[]) {
  return withLock(async () => {
    const threads = await readAll();
    const thread = threads.find((t) => t.id === id);
    if (!thread) return;
    thread.messages.push(...messages);
    await writeAll(threads);
  });
}
