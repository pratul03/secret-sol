/**
 * Text normalization and small talk handling for Ask AI engine.
 */

export interface SmallTalkResult {
  isSmallTalk: boolean;
  reply?: string;
  queryRemainder?: string;
}

const GREETING_PATTERNS = [
  /^(hi|hello|hey|greetings|good morning|good afternoon|good evening)\b[!,.]*/i,
  /^what('s| is) up\b[!,.]*/i,
  /^how are you\b[!,.]*/i,
];

const HELP_PATTERNS = [/^(help|what can you do|how do i use this|show commands|options)\b[!,.]*/i];

export class AskNormalizer {
  /**
   * Normalizes input query: trim whitespace, lowercase, remove extraneous punctuation.
   */
  static normalize(text: string): string {
    if (!text) return '';
    return text
      .trim()
      .toLowerCase()
      .replace(/[\?.,!;:~`"']/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Checks if input contains small-talk or greetings and splits it from business query.
   */
  static detectSmallTalk(rawText: string): SmallTalkResult {
    const trimmed = rawText.trim();
    if (!trimmed) {
      return { isSmallTalk: true, reply: 'How can I assist you with your business today?' };
    }

    for (const pattern of HELP_PATTERNS) {
      if (pattern.test(trimmed)) {
        return {
          isSmallTalk: true,
          reply:
            'I can answer questions across Sales, CRM, HRMS, Inventory, and Accounting! Try asking:\n' +
            '• "What are the total sales this month?"\n' +
            '• "Who is on leave today?"\n' +
            '• "Show me low stock items"\n' +
            '• "What is our cash and bank balance?"\n' +
            '• "Show open deals by stage"',
        };
      }
    }

    for (const pattern of GREETING_PATTERNS) {
      const match = trimmed.match(pattern);
      if (match) {
        const remainder = trimmed
          .slice(match[0].length)
          .replace(/^[,!.\s]+/, '')
          .trim();
        if (!remainder) {
          return {
            isSmallTalk: true,
            reply:
              'Hello! How can I help you manage your business today? Feel free to ask about sales, stock, attendance, or finances.',
          };
        }
        return {
          isSmallTalk: false,
          queryRemainder: remainder,
        };
      }
    }

    return { isSmallTalk: false, queryRemainder: trimmed };
  }
}
