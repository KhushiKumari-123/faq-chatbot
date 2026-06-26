import { describe, it, expect } from "vitest";
import {
  preprocessText,
  createTermFrequency,
  cosineSimilarity,
  findBestMatch,
  formatConfidenceScore,
  getSuggestedQuestions,
} from "./nlp";

describe("NLP Utilities", () => {
  describe("preprocessText", () => {
    it("should lowercase and tokenize text", () => {
      const result = preprocessText("Hello World");
      expect(result).toEqual(["hello", "world"]);
    });

    it("should remove stop words", () => {
      const result = preprocessText("What is machine learning");
      expect(result).toContain("machine");
      expect(result).toContain("learning");
      expect(result).not.toContain("is");
      expect(result).not.toContain("what");
    });

    it("should remove punctuation", () => {
      const result = preprocessText("Hello, world!");
      expect(result).toEqual(["hello", "world"]);
    });

    it("should handle empty strings", () => {
      const result = preprocessText("");
      expect(result).toEqual([]);
    });

    it("should handle strings with only stop words", () => {
      const result = preprocessText("the is a");
      expect(result).toEqual([]);
    });
  });

  describe("createTermFrequency", () => {
    it("should create frequency map from tokens", () => {
      const tokens = ["hello", "world", "hello"];
      const result = createTermFrequency(tokens);
      expect(result.get("hello")).toBe(2);
      expect(result.get("world")).toBe(1);
    });

    it("should handle empty token array", () => {
      const result = createTermFrequency([]);
      expect(result.size).toBe(0);
    });

    it("should handle single token", () => {
      const result = createTermFrequency(["test"]);
      expect(result.get("test")).toBe(1);
    });
  });

  describe("cosineSimilarity", () => {
    it("should calculate similarity between identical texts", () => {
      const tokens = ["hello", "world"];
      const tf1 = createTermFrequency(tokens);
      const tf2 = createTermFrequency(tokens);
      const similarity = cosineSimilarity(tf1, tf2);
      expect(similarity).toBeCloseTo(1, 5);
    });

    it("should calculate similarity between different texts", () => {
      const tf1 = createTermFrequency(["hello", "world"]);
      const tf2 = createTermFrequency(["hello", "there"]);
      const similarity = cosineSimilarity(tf1, tf2);
      expect(similarity).toBeGreaterThan(0);
      expect(similarity).toBeLessThan(1);
    });

    it("should return 0 for completely different texts", () => {
      const tf1 = createTermFrequency(["hello", "world"]);
      const tf2 = createTermFrequency(["foo", "bar"]);
      const similarity = cosineSimilarity(tf1, tf2);
      expect(similarity).toBe(0);
    });

    it("should handle empty frequency maps", () => {
      const tf1 = createTermFrequency([]);
      const tf2 = createTermFrequency(["hello"]);
      const similarity = cosineSimilarity(tf1, tf2);
      expect(similarity).toBe(0);
    });
  });

  describe("findBestMatch", () => {
    const sampleFAQs = [
      {
        id: 1,
        question: "What is machine learning?",
        answer: "Machine learning is a subset of AI",
        keywords: "ML, learning, algorithms",
      },
      {
        id: 2,
        question: "What is deep learning?",
        answer: "Deep learning uses neural networks",
        keywords: "neural, networks, deep",
      },
      {
        id: 3,
        question: "What is data science?",
        answer: "Data science combines statistics and programming",
        keywords: "data, statistics, analysis",
      },
    ];

    it("should find the best matching FAQ", () => {
      const result = findBestMatch("Tell me about machine learning", sampleFAQs);
      expect(result).not.toBeNull();
      expect(result?.faqId).toBe(1);
      expect(result?.confidenceScore).toBeGreaterThan(0.5);
    });

    it("should return null for empty FAQ list", () => {
      const result = findBestMatch("What is AI?", []);
      expect(result).toBeNull();
    });

    it("should find match with keywords", () => {
      const result = findBestMatch("neural networks", sampleFAQs);
      expect(result).not.toBeNull();
      expect(result?.faqId).toBe(2);
    });

    it("should return highest confidence score", () => {
      const result = findBestMatch("machine learning algorithms", sampleFAQs);
      expect(result?.faqId).toBe(1);
      expect(result?.confidenceScore).toBeGreaterThan(0);
    });
  });

  describe("formatConfidenceScore", () => {
    it("should format score as percentage", () => {
      const result = formatConfidenceScore(0.85);
      expect(result).toBe("85%");
    });

    it("should round to nearest integer", () => {
      const result = formatConfidenceScore(0.856);
      expect(result).toBe("86%");
    });

    it("should handle edge cases", () => {
      expect(formatConfidenceScore(0)).toBe("0%");
      expect(formatConfidenceScore(1)).toBe("100%");
      expect(formatConfidenceScore(0.5)).toBe("50%");
    });
  });

  describe("getSuggestedQuestions", () => {
    const sampleFAQs = [
      { id: 1, question: "What is AI?" },
      { id: 2, question: "What is ML?" },
      { id: 3, question: "What is DL?" },
      { id: 4, question: "What is NLP?" },
    ];

    it("should return limited number of suggestions", () => {
      const result = getSuggestedQuestions(sampleFAQs, 2);
      expect(result.length).toBeLessThanOrEqual(2);
    });

    it("should return all FAQs if limit is larger", () => {
      const result = getSuggestedQuestions(sampleFAQs, 10);
      expect(result.length).toBe(4);
    });

    it("should return empty array for empty FAQ list", () => {
      const result = getSuggestedQuestions([]);
      expect(result).toEqual([]);
    });

    it("should default to 3 suggestions", () => {
      const result = getSuggestedQuestions(sampleFAQs);
      expect(result.length).toBeLessThanOrEqual(3);
    });
  });
});
