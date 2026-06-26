/**
 * NLP utilities for text preprocessing and similarity matching
 */

// Common English stop words
const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "he",
  "in", "is", "it", "its", "of", "on", "or", "that", "the", "to", "was", "will",
  "with", "i", "me", "my", "we", "you", "your", "this", "these", "those", "what",
  "which", "who", "where", "when", "why", "how", "do", "does", "did", "have",
  "had", "can", "could", "should", "would", "may", "might", "must", "shall"
]);

/**
 * Preprocess text: lowercase, tokenize, remove stop words and punctuation
 */
export function preprocessText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ") // Remove punctuation
    .split(/\s+/) // Split into words
    .filter((word) => word.length > 0 && !STOP_WORDS.has(word));
}

/**
 * Create a term frequency map for a tokenized text
 */
export function createTermFrequency(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const token of tokens) {
    tf.set(token, (tf.get(token) || 0) + 1);
  }
  return tf;
}

/**
 * Calculate cosine similarity between two term frequency maps
 * Returns a score between 0 and 1
 */
export function cosineSimilarity(
  tf1: Map<string, number>,
  tf2: Map<string, number>
): number {
  // Get all unique terms
  const allTerms = new Set<string>();
  tf1.forEach((_, term) => allTerms.add(term));
  tf2.forEach((_, term) => allTerms.add(term));

  if (allTerms.size === 0) return 0;

  let dotProduct = 0;
  let magnitude1 = 0;
  let magnitude2 = 0;

  allTerms.forEach((term) => {
    const val1 = tf1.get(term) || 0;
    const val2 = tf2.get(term) || 0;

    dotProduct += val1 * val2;
    magnitude1 += val1 * val1;
    magnitude2 += val2 * val2;
  })

  magnitude1 = Math.sqrt(magnitude1);
  magnitude2 = Math.sqrt(magnitude2);

  if (magnitude1 === 0 || magnitude2 === 0) return 0;

  return dotProduct / (magnitude1 * magnitude2);
}

/**
 * Find the best matching FAQ for a user query
 * Returns { faqId, question, answer, confidenceScore }
 */
export function findBestMatch(
  userQuery: string,
  faqs: Array<{ id: number; question: string; answer: string; keywords?: string | null }>
): {
  faqId: number;
  question: string;
  answer: string;
  confidenceScore: number;
} | null {
  if (faqs.length === 0) return null;

  const queryTokens = preprocessText(userQuery);
  const queryTf = createTermFrequency(queryTokens);

  let bestMatch = null;
  let bestScore = 0;

  for (const faq of faqs) {
    // Combine question and keywords for better matching
    const searchText = faq.keywords
      ? `${faq.question} ${faq.keywords}`
      : faq.question;

    const faqTokens = preprocessText(searchText);
    const faqTf = createTermFrequency(faqTokens);

    const similarity = cosineSimilarity(queryTf, faqTf);

    if (similarity > bestScore) {
      bestScore = similarity;
      bestMatch = {
        faqId: faq.id,
        question: faq.question,
        answer: faq.answer,
        confidenceScore: similarity,
      };
    }
  }

  return bestMatch;
}

/**
 * Format confidence score as a percentage string
 */
export function formatConfidenceScore(score: number): string {
  const percentage = Math.round(score * 100);
  return `${percentage}%`;
}

/**
 * Get suggested questions based on FAQ dataset
 * Returns up to 3 random FAQs for quick-reply suggestions
 */
export function getSuggestedQuestions(
  faqs: Array<{ id: number; question: string }>,
  limit: number = 3
): Array<{ id: number; question: string }> {
  if (faqs.length === 0) return [];

  // Shuffle and return random FAQs
  const shuffled = faqs.slice().sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(limit, faqs.length));
}
