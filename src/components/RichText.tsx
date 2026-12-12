import React, { useMemo } from 'react';
import { AUTO_LINK_TERMS, HYPERLINK_DB } from '../data/wikiDb';
import { injectSmartHyperlinks } from '../utils/hyperlinks';

interface RichTextProps {
  html: string;
  className?: string;
  onOpenWiki: (wikiId: string) => void;
  enableClozeToggle?: boolean;
  enableRecallToggle?: boolean;
}

export const RichText: React.FC<RichTextProps> = ({
  html,
  className = '',
  onOpenWiki,
  enableClozeToggle = false,
  enableRecallToggle = false,
}) => {
  const processedHtml = useMemo(
    () => injectSmartHyperlinks(html, HYPERLINK_DB, AUTO_LINK_TERMS),
    [html]
  );

  const handleInteraction = (e: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>) => {
    if ('key' in e && e.key !== 'Enter' && e.key !== ' ') {
      return;
    }

    const target = e.target as HTMLElement | null;
    if (!target) return;

    const smartLink = target.closest('.smart-link') as HTMLElement | null;
    if (smartLink) {
      const clozeHost = smartLink.closest('span[class^="hl-"]');
      const isHiddenByCloze =
        enableClozeToggle &&
        smartLink.closest('.cloze-active') &&
        clozeHost &&
        !clozeHost.classList.contains('cloze-revealed');

      if (!isHiddenByCloze) {
        const wikiId = smartLink.getAttribute('data-wiki-id');
        if (wikiId) {
          e.preventDefault();
          e.stopPropagation();
          onOpenWiki(wikiId);
          return;
        }
      }
    }

    if (enableClozeToggle) {
      const hlSpan = target.closest('span[class^="hl-"]') as HTMLElement | null;
      if (hlSpan && hlSpan.closest('.cloze-active')) {
        e.preventDefault();
        hlSpan.classList.toggle('cloze-revealed');
        return;
      }
    }

    if (enableRecallToggle) {
      const recallRow = target.closest('.recall-row') as HTMLElement | null;
      if (recallRow && recallRow.closest('.recall-active')) {
        e.preventDefault();
        recallRow.classList.toggle('recall-revealed');
      }
    }
  };

  return (
    <span
      className={className}
      onClick={handleInteraction}
      onKeyDown={handleInteraction}
      dangerouslySetInnerHTML={{ __html: processedHtml }}
    />
  );
};
