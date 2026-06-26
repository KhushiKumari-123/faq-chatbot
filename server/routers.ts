import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getAllFAQs, getFAQById, createFAQ, updateFAQ, deleteFAQ, getUserChatHistory, saveChatMessage, deleteChatHistory, getChatStatistics } from "./faq-db";
import { findBestMatch, formatConfidenceScore, getSuggestedQuestions } from "./nlp";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  chat: router({
    // Get a response for a user query
    query: protectedProcedure
      .input(z.object({ message: z.string().min(1) }))
      .mutation(async ({ ctx, input }) => {
        try {
          const faqs = await getAllFAQs();
          const match = findBestMatch(input.message, faqs);

          if (!match) {
            return {
              success: false,
              error: "No matching FAQ found",
            };
          }

          const confidenceScore = formatConfidenceScore(match.confidenceScore);

          // Save to chat history
          await saveChatMessage({
            userId: ctx.user.id,
            userMessage: input.message,
            botResponse: match.answer,
            matchedFaqId: match.faqId,
            confidenceScore,
          });

          return {
            success: true,
            answer: match.answer,
            question: match.question,
            confidenceScore,
            faqId: match.faqId,
          };
        } catch (error) {
          console.error("[Chat] Error processing query:", error);
          return {
            success: false,
            error: "Failed to process query",
          };
        }
      }),

    // Get chat history for current user
    history: protectedProcedure.query(async ({ ctx }) => {
      return await getUserChatHistory(ctx.user.id);
    }),

    // Clear chat history
    clearHistory: protectedProcedure.mutation(async ({ ctx }) => {
      const success = await deleteChatHistory(ctx.user.id);
      return { success };
    }),

    // Get suggested questions
    suggestions: publicProcedure.query(async () => {
      const faqs = await getAllFAQs();
      return getSuggestedQuestions(faqs, 3);
    }),
  }),

  faq: router({
    // Get all FAQs
    list: publicProcedure.query(async () => {
      return await getAllFAQs();
    }),

    // Get single FAQ
    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getFAQById(input.id);
      }),

    // Create FAQ (admin only)
    create: protectedProcedure
      .input(z.object({
        question: z.string().min(5),
        answer: z.string().min(10),
        category: z.string().optional(),
        keywords: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        return await createFAQ(input);
      }),

    // Update FAQ (admin only)
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        question: z.string().min(5).optional(),
        answer: z.string().min(10).optional(),
        category: z.string().optional(),
        keywords: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        const { id, ...data } = input;
        return await updateFAQ(id, data);
      }),

    // Delete FAQ (admin only)
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        const success = await deleteFAQ(input.id);
        return { success };
      }),

    // Get statistics
    stats: publicProcedure.query(async () => {
      return await getChatStatistics();
    }),
  }),
});

export type AppRouter = typeof appRouter;
