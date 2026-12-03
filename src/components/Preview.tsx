import * as React from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GenerateMarkdownPreview, RefObj } from '../index.js';

export type PreviewProps = {
  refObject?: RefObj<HTMLDivElement>;
  loadingPreview?: React.ReactNode;
  generateMarkdownPreview: GenerateMarkdownPreview;
  markdown: string;
  /** Caps the preview until the reader chooses to show more. */
  maxPreviewHeight?: number;
  showMoreLabel?: string;
  showLessLabel?: string;
};

export const Preview = (props: PreviewProps) => {
  const {
    markdown,
    loadingPreview,
    refObject,
    generateMarkdownPreview,
    maxPreviewHeight,
    showMoreLabel = 'Show more',
    showLessLabel = 'Show less',
  } = props;
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<React.ReactNode>();
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const finalHtml = loading ? loadingPreview : preview;
  const collapsed = maxPreviewHeight != null && !expanded;

  const generatePreview = () => {
    setLoading(true);
    generateMarkdownPreview(markdown).then((html) => {
      setPreview(html);
      setLoading(false);
    });
  };

  useEffect(() => {
    generatePreview();
  }, [markdown]);

  useEffect(() => {
    setExpanded(false);
  }, [maxPreviewHeight]);

  useLayoutEffect(() => {
    if (!collapsed) {
      setOverflowing(false);
      return undefined;
    }
    const content = contentRef.current;
    if (!content) {
      return undefined;
    }
    const update = () => {
      setOverflowing(content.scrollHeight > maxPreviewHeight);
    };
    update();
    if (typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(update);
    observer.observe(content);
    return () => observer.disconnect();
  }, [collapsed, maxPreviewHeight, finalHtml]);

  const assignContentRef = (node: HTMLDivElement | null) => {
    contentRef.current = node;
    if (refObject) {
      refObject.current = node;
    }
  };

  let content;

  if (typeof finalHtml === 'string') {
    content = (
      <div
        className="mde-preview-content"
        dangerouslySetInnerHTML={{ __html: finalHtml || '<p>&nbsp;</p>' }}
        ref={assignContentRef}
      />
    );
  } else {
    content = (
      <div className="mde-preview-content" ref={assignContentRef}>
        {finalHtml}
      </div>
    );
  }

  return (
    <div
      className={`mde-preview${collapsed ? ' mde-preview-collapsed' : ''}`}
      data-testid="mde-preview"
      style={
        collapsed
          ? { maxHeight: maxPreviewHeight, minHeight: 0 }
          : undefined
      }>
      {content}
      {collapsed && overflowing && (
        <div className="mde-preview-show-all">
          <div className="mde-preview-toggle">
            <span className="mde-preview-toggle-line" aria-hidden="true" />
            <button
              type="button"
              className="mde-preview-toggle-button"
              data-testid="mde-preview-show-all"
              onClick={() => setExpanded(true)}>
              {showMoreLabel}
            </button>
            <span className="mde-preview-toggle-line" aria-hidden="true" />
          </div>
        </div>
      )}
      {expanded && maxPreviewHeight != null && (
        <div className="mde-preview-hide-all">
          <div className="mde-preview-toggle">
            <span className="mde-preview-toggle-line" aria-hidden="true" />
            <button
              type="button"
              className="mde-preview-toggle-button"
              data-testid="mde-preview-hide-all"
              onClick={() => setExpanded(false)}>
              {showLessLabel}
            </button>
            <span className="mde-preview-toggle-line" aria-hidden="true" />
          </div>
        </div>
      )}
    </div>
  );
};
