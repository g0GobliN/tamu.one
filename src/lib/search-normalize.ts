/**
 * Search folding.
 *
 * The archive spells things more than one way: "Gurung" and "Tamu", Devanagari
 * and Latin, a macron in one chapter and none in the next. A reader should not
 * have to guess which spelling the chapter used, so both the query and the text
 * are reduced to the same rough Latin form before they are compared.
 */

/** Consonants, each carrying an inherent "a" unless a vowel sign follows. */
const CONSONANTS: Record<string, string> = {
  क: "k",
  ख: "kh",
  ग: "g",
  घ: "gh",
  ङ: "ng",
  च: "ch",
  छ: "chh",
  ज: "j",
  झ: "jh",
  ञ: "n",
  ट: "t",
  ठ: "th",
  ड: "d",
  ढ: "dh",
  ण: "n",
  त: "t",
  थ: "th",
  द: "d",
  ध: "dh",
  न: "n",
  प: "p",
  फ: "ph",
  ब: "b",
  भ: "bh",
  म: "m",
  य: "y",
  र: "r",
  ल: "l",
  व: "v",
  श: "sh",
  ष: "sh",
  स: "s",
  ह: "h",
  ळ: "l",
};

const VOWELS: Record<string, string> = {
  अ: "a",
  आ: "a",
  इ: "i",
  ई: "i",
  उ: "u",
  ऊ: "u",
  ऋ: "ri",
  ए: "e",
  ऐ: "ai",
  ओ: "o",
  औ: "au",
};

/** Vowel signs, which replace a consonant's inherent "a". */
const SIGNS: Record<string, string> = {
  "ा": "a",
  "ि": "i",
  "ी": "i",
  "ु": "u",
  "ू": "u",
  "ृ": "ri",
  "े": "e",
  "ै": "ai",
  "ो": "o",
  "ौ": "au",
  "ं": "n",
  "ँ": "n",
  "ः": "h",
};

const VIRAMA = "्";
const DIGITS = "०१२३४५६७८९";

/**
 * A coarse Devanagari → Latin transliteration, good enough to compare spellings
 * rather than to teach pronunciation. It does not try to be ISO 15919: the aim
 * is that "तामु", "tamu" and "Tamu" all land on the same string.
 */
export function transliterateDevanagari(input: string) {
  let out = "";
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i]!;
    const digit = DIGITS.indexOf(char);
    if (digit >= 0) {
      out += String(digit);
      continue;
    }
    const consonant = CONSONANTS[char];
    if (consonant) {
      out += consonant;
      const next = input[i + 1];
      if (next === VIRAMA) {
        i += 1;
      } else if (next && SIGNS[next]) {
        out += SIGNS[next];
        i += 1;
      } else if (next && (CONSONANTS[next] || VOWELS[next])) {
        // A consonant follows: this one's inherent vowel is written out, which
        // keeps comparison stable for words like "कास्की" → "kasaki".
        out += "a";
      } else {
        out += "a";
      }
      continue;
    }
    const vowel = VOWELS[char];
    if (vowel) {
      out += vowel;
      continue;
    }
    const sign = SIGNS[char];
    if (sign) {
      out += sign;
      continue;
    }
    out += char;
  }
  return out;
}

/**
 * Spellings that mean the same thing in this archive. Both sides of a search go
 * through the same map, so a reader who knows only one name still finds the
 * chapter that uses the other.
 */
const ALIASES: Record<string, string> = {
  gurung: "tamu",
  gurungs: "tamu",
  ghandrung: "ghandruk",
  ghandrukh: "ghandruk",
};

function foldToken(token: string) {
  return ALIASES[token] ?? token;
}

/**
 * The comparison form of a string: transliterated, accent-free, lower-case,
 * aliased and whitespace-collapsed. Applying it twice is harmless, so callers
 * can fold a query that was already lower-cased.
 */
export function foldText(input: string) {
  const transliterated = transliterateDevanagari(input);
  const bare = transliterated
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLocaleLowerCase()
    // A word-final inherent "a" is how Devanagari spells a final consonant;
    // dropping it makes "गुरुङ" (gurunga) meet "gurung".
    .replace(/([a-z])a\b/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return bare
    .split(" ")
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .map(foldToken)
    .join(" ");
}

/** True when a folded query occurs in folded text. */
export function foldedIncludes(haystack: string, needle: string) {
  return haystack.includes(needle);
}
