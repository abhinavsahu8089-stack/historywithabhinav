import type { AutoLinkTerm, WikiEntry } from '../types';

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Single-pass HTML-safe smart hyperlink injector.
 * Replaces matching historical terms ONLY inside plain text nodes (never inside HTML tags,
 * attributes like title="...", or already-existing .smart-link spans).
 */
export function injectSmartHyperlinks(
  htmlString: string,
  wikiDb: Record<string, WikiEntry>,
  autoLinkTerms: AutoLinkTerm[]
): string {
  if (!htmlString) return '';

  // Build pattern -> entry lookup sorted longest-first to avoid partial shadowing
  const patternMap = new Map<string, WikiEntry>();
  const allPatterns: string[] = [];

  for (const item of autoLinkTerms) {
    const dbEntry = wikiDb[item.key];
    if (!dbEntry) continue;
    for (const pat of item.patterns) {
      if (pat && !patternMap.has(pat)) {
        patternMap.set(pat, dbEntry);
        allPatterns.push(pat);
      }
    }
  }

  if (allPatterns.length === 0) return htmlString;

  allPatterns.sort((a, b) => b.length - a.length);
  const combinedRegex = new RegExp(allPatterns.map(escapeRegExp).join('|'), 'g');

  // Split by HTML tags
  const parts = htmlString.split(/(<[^>]+>)/g);
  let smartLinkDepth = 0;

  return parts
    .map((part) => {
      if (!part) return part;

      if (part.startsWith('<')) {
        // Normalize legacy inline onclick="openHyperlinkWiki('id')" to data-wiki-id="id"
        let normalizedTag = part;
        const legacyMatch = part.match(/openHyperlinkWiki\(\s*['"]([a-zA-Z0-9_]+)['"]\s*\)/);
        if (legacyMatch) {
          normalizedTag = part
            .replace(/\s*onclick="[^"]*"/g, '')
            .replace('<span', `<span data-wiki-id="${legacyMatch[1]}"`);
        }

        if (/^<span\b/i.test(normalizedTag) && normalizedTag.includes('smart-link')) {
          smartLinkDepth += 1;
        } else if (/^<\/span>/i.test(normalizedTag) && smartLinkDepth > 0) {
          smartLinkDepth -= 1;
        }
        return normalizedTag;
      }

      if (smartLinkDepth > 0) {
        return part;
      }

      // Single-pass replacement on plain text segment so injected attributes are never re-scanned
      return part.replace(combinedRegex, (matchedText) => {
        const dbEntry = patternMap.get(matchedText);
        if (!dbEntry) return matchedText;
        const safeTitle = escapeHtmlAttr(`क्लिक करें: ${dbEntry.title} (नया विकि टैब खुलेगा)`);
        return `<span class="smart-link" data-wiki-id="${dbEntry.id}" title="${safeTitle}" role="button" tabindex="0">${dbEntry.icon} ${matchedText}</span>`;
      });
    })
    .join('');
}

export function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}
