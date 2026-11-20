import { Injectable, Logger } from '@nestjs/common';
import { FeatureCode } from '../common/constants/feature.constants';
import { IntentDefinition } from './ask.types';
import { AskNormalizer } from './normalizer';

export interface MatchResult {
  intent: IntentDefinition;
  score: number;
}

@Injectable()
export class AskRegistry {
  private readonly logger = new Logger(AskRegistry.name);
  private readonly intents = new Map<string, IntentDefinition>();

  registerIntent(intent: IntentDefinition): void {
    if (this.intents.has(intent.id)) {
      this.logger.warn(`Intent '${intent.id}' is being overwritten.`);
    }
    this.intents.set(intent.id, intent);
    this.logger.log(`Registered Ask AI intent: ${intent.id} (Feature: ${intent.module})`);
  }

  getIntent(id: string): IntentDefinition | undefined {
    return this.intents.get(id);
  }

  getAllIntents(): IntentDefinition[] {
    return Array.from(this.intents.values());
  }

  /**
   * Matches normalized query against registered intents using keyword and word-overlap scoring.
   * Filters out intents whose feature code is not in enabledFeatures.
   */
  match(normalizedQuery: string, enabledFeatures: FeatureCode[]): MatchResult | null {
    const queryTokens = new Set(
      AskNormalizer.normalize(normalizedQuery).split(' ').filter(Boolean),
    );
    if (queryTokens.size === 0) return null;

    let bestMatch: MatchResult | null = null;
    let highestScore = 0;

    for (const intent of this.intents.values()) {
      if (!enabledFeatures.includes(intent.module)) {
        continue; // Skip intents for disabled modules
      }

      for (const utterance of intent.utterances) {
        const normUtterance = AskNormalizer.normalize(utterance);

        // Exact match or contains phrase
        if (normalizedQuery === normUtterance) {
          return { intent, score: 1.0 };
        }

        if (normalizedQuery.includes(normUtterance) || normUtterance.includes(normalizedQuery)) {
          const score = 0.85;
          if (score > highestScore) {
            highestScore = score;
            bestMatch = { intent, score };
          }
          continue;
        }

        // Token overlap / Jaccard similarity
        const utteranceTokens = new Set(normUtterance.split(' ').filter(Boolean));
        let matchCount = 0;
        for (const token of queryTokens) {
          if (utteranceTokens.has(token)) matchCount++;
        }

        const overlapScore = matchCount / Math.max(queryTokens.size, utteranceTokens.size);
        if (overlapScore > 0.4 && overlapScore > highestScore) {
          highestScore = overlapScore;
          bestMatch = { intent, score: overlapScore };
        }
      }
    }

    return highestScore >= 0.4 ? bestMatch : null;
  }
}
