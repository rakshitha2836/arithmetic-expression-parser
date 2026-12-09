import { EmergencyType } from '../types';

export interface DetectionResult {
  isEmergency: boolean;
  matchedPhrase: string | null;
  emergencyType: EmergencyType;
  confidence: number;
  normalizedTranscript: string;
}

// Default trigger phrases
export const DEFAULT_TRIGGER_PHRASES = [
  'help me',
  'i need help',
  'emergency',
  'sos',
  'i am in danger',
  'send emergency alert',
  'please help me',
  'save me',
  'medical emergency',
  'accident',
  'call an ambulance',
  'danger',
];

// Keyword categorizers for emergency types
const CATEGORY_KEYWORDS: Record<EmergencyType, string[]> = {
  'Medical Emergency': [
    'medical',
    'ambulance',
    'doctor',
    'hospital',
    'chest pain',
    'heart attack',
    'bleeding',
    'unconscious',
    'fainted',
    'choking',
    'fracture',
    'asthma',
    'sick',
  ],
  'Security Threat': [
    'danger',
    'stalking',
    'stalker',
    'attack',
    'weapon',
    'knife',
    'gun',
    'robbery',
    'threat',
    'harassment',
    'intruder',
    'violence',
    'assault',
  ],
  'Accident': [
    'accident',
    'crash',
    'collision',
    'fire',
    'burn',
    'explosion',
    'electric shock',
    'fall',
    'fallen down',
  ],
  'Personal Safety': [
    'help me',
    'save me',
    'in danger',
    'trapped',
    'scared',
    'cannot move',
    'lost',
    'isolated',
    'protect me',
  ],
  'General Emergency': [
    'sos',
    'emergency',
    'send emergency alert',
    'i need help',
    'urgent',
    'alert',
  ],
};

/**
 * Normalizes voice transcript by trimming, lowercasing, and stripping punctuation.
 */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Rule-based emergency intent detector.
 * Transparently checks trigger phrases and keyword contexts within longer sentences.
 */
export function detectEmergencyIntent(
  rawTranscript: string,
  customPhrases: string[] = []
): DetectionResult {
  const normalized = normalizeText(rawTranscript);

  if (!normalized) {
    return {
      isEmergency: false,
      matchedPhrase: null,
      emergencyType: 'General Emergency',
      confidence: 0,
      normalizedTranscript: '',
    };
  }

  const allPhrases = Array.from(new Set([...DEFAULT_TRIGGER_PHRASES, ...customPhrases.map(p => normalizeText(p))]));

  // Sort phrases by descending length so multi-word phrases match before single-word substrings
  const sortedPhrases = allPhrases.sort((a, b) => b.length - a.length);

  let matchedPhrase: string | null = null;

  for (const phrase of sortedPhrases) {
    if (!phrase) continue;
    // Word boundary aware regex search or token matching
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|\\s)${escaped}(\\s|$)`, 'i');
    if (regex.test(normalized)) {
      matchedPhrase = phrase;
      break;
    }
  }

  // If no exact phrase matches, check for strong individual emergency tokens
  if (!matchedPhrase) {
    const strongTokens = ['sos', 'emergency', 'help'];
    for (const token of strongTokens) {
      const regex = new RegExp(`(^|\\s)${token}(\\s|$)`, 'i');
      if (regex.test(normalized)) {
        // Guard against casual queries like "can you help with homework" vs "help"
        if (token === 'help') {
          // If followed or preceded by conversational non-emergency markers, ignore
          const casualTokens = ['homework', 'code', 'math', 'project', 'assignment', 'question'];
          const hasCasual = casualTokens.some(ct => normalized.includes(ct));
          if (!hasCasual) {
            matchedPhrase = 'help';
          }
        } else {
          matchedPhrase = token;
        }
        break;
      }
    }
  }

  if (!matchedPhrase) {
    return {
      isEmergency: false,
      matchedPhrase: null,
      emergencyType: 'General Emergency',
      confidence: 0,
      normalizedTranscript: normalized,
    };
  }

  // Infer emergency category based on semantic presence in transcript
  let detectedType: EmergencyType = 'General Emergency';
  let bestScore = 0;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS) as [EmergencyType, string[]][]) {
    let score = 0;
    for (const kw of keywords) {
      if (normalized.includes(kw)) {
        score += 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      detectedType = category;
    }
  }

  // If still general, check if matched phrase directly hints at category
  if (bestScore === 0) {
    if (matchedPhrase.includes('danger') || matchedPhrase.includes('save')) {
      detectedType = 'Personal Safety';
    } else if (matchedPhrase.includes('medical') || matchedPhrase.includes('ambulance')) {
      detectedType = 'Medical Emergency';
    } else if (matchedPhrase.includes('accident')) {
      detectedType = 'Accident';
    }
  }

  return {
    isEmergency: true,
    matchedPhrase,
    emergencyType: detectedType,
    confidence: matchedPhrase.split(' ').length > 1 ? 0.95 : 0.85,
    normalizedTranscript: normalized,
  };
}
