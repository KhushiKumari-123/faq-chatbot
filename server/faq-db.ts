import { eq, desc } from "drizzle-orm";
import { faqs, chatMessages, InsertFAQ, InsertChatMessage, FAQ, ChatMessage } from "../drizzle/schema";
import { getDb } from "./db";

/**
 * FAQ Database Operations
 */

export async function getAllFAQs(): Promise<FAQ[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db.select().from(faqs).orderBy(desc(faqs.createdAt));
    return result;
  } catch (error) {
    console.error("[FAQ DB] Failed to get all FAQs:", error);
    return [];
  }
}

export async function getFAQById(id: number): Promise<FAQ | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  try {
    const result = await db.select().from(faqs).where(eq(faqs.id, id)).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[FAQ DB] Failed to get FAQ by ID:", error);
    return undefined;
  }
}

export async function createFAQ(faqData: InsertFAQ): Promise<FAQ | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db.insert(faqs).values(faqData);
    const insertedId = (result as any)[0];
    const created = await getFAQById(insertedId);
    return created || null;
  } catch (error) {
    console.error("[FAQ DB] Failed to create FAQ:", error);
    return null;
  }
}

export async function updateFAQ(id: number, faqData: Partial<InsertFAQ>): Promise<FAQ | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    await db.update(faqs).set(faqData).where(eq(faqs.id, id));
    const updated = await getFAQById(id);
    return updated || null;
  } catch (error) {
    console.error("[FAQ DB] Failed to update FAQ:", error);
    return null;
  }
}

export async function deleteFAQ(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(faqs).where(eq(faqs.id, id));
    return true;
  } catch (error) {
    console.error("[FAQ DB] Failed to delete FAQ:", error);
    return false;
  }
}

/**
 * Chat Message Database Operations
 */

export async function saveChatMessage(messageData: InsertChatMessage): Promise<ChatMessage | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db.insert(chatMessages).values(messageData);
    const insertedId = (result as any)[0];
    const saved = await getChatMessageById(insertedId);
    return saved || null;
  } catch (error) {
    console.error("[Chat DB] Failed to save chat message:", error);
    return null;
  }
}

export async function getChatMessageById(id: number): Promise<ChatMessage | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  try {
    const result = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Chat DB] Failed to get chat message:", error);
    return undefined;
  }
}

export async function getUserChatHistory(userId: number, limit: number = 50): Promise<ChatMessage[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit);
    return result.reverse(); // Return in chronological order
  } catch (error) {
    console.error("[Chat DB] Failed to get user chat history:", error);
    return [];
  }
}

export async function deleteChatHistory(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(chatMessages).where(eq(chatMessages.userId, userId));
    return true;
  } catch (error) {
    console.error("[Chat DB] Failed to delete chat history:", error);
    return false;
  }
}

export async function getChatStatistics(): Promise<{
  totalMessages: number;
  totalFAQs: number;
}> {
  const db = await getDb();
  if (!db) return { totalMessages: 0, totalFAQs: 0 };

  try {
    const messageResult = await db.select().from(chatMessages);
    const faqResult = await db.select().from(faqs);

    return {
      totalMessages: messageResult.length,
      totalFAQs: faqResult.length,
    };
  } catch (error) {
    console.error("[Chat DB] Failed to get statistics:", error);
    return { totalMessages: 0, totalFAQs: 0 };
  }
}
