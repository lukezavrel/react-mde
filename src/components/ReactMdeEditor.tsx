import * as React from 'react';
import { useCallback } from 'react';
import { Preview, Toolbar, TextArea, useReactMde } from './index.js';
import ReactMdeContext from './ReactMdeContext.js';
import {
  ChildProps,
  GenerateMarkdownPreview,
  GetIcon,
  L18n,
  Suggestion,
  Tab,
  UploadFileHandler,
} from '../index.js';
import {
  UploadFileDragDropCommand,
  UploadFileInputCommand,
  UploadFilePasteCommand,
} from '../commands/index.js';

export type ReactMdeEditorProps = {
  value: string;
  onChange: (value: string) => void;
  /**
   * Controlled write/preview tab. Takes precedence over `ReactMdeProvider`'s `selectedTab`.
   * Omit it to use the provider tab state.
   */
  selectedTab?: Tab;
  generateMarkdownPreview: GenerateMarkdownPreview;
  customLayout?: React.ReactNode;
  uploadFile?: UploadFileHandler;
  getIcon?: GetIcon;
  loadingPreview?: React.ReactNode;
  readOnly?: boolean;
  disablePreview?: boolean;
  suggestionTriggerCharacters?: string[];
  loadSuggestions?: (text: string) => Promise<Suggestion[]>;
  childProps?: ChildProps;
  l18n?: L18n;
  textAreaComponent?: any;
  minHeight?: number;
  /**
   * Maximum height of the preview, in pixels.
   * Taller content stays clipped until "Show more".
   */
  maxPreviewHeight?: number;
  /** Hides the header on the preview tab; shows an Edit control on container hover. */
  hidePreviewHeader?: boolean;
  children?: any;
};

export const ReactMdeEditor = React.forwardRef((props: ReactMdeEditorProps, ref) => {
  const {
    customLayout,
    loadingPreview,
    readOnly = false,
    disablePreview = false,
    value,
    childProps = {},
    generateMarkdownPreview,
    loadSuggestions,
    suggestionTriggerCharacters = ['@'],
    textAreaComponent,
    onChange,
    minHeight,
    maxPreviewHeight,
    hidePreviewHeader = false,
    uploadFile,
    selectedTab: selectedTabProp,
  } = props;

  const reactMde = useReactMde();
  const { maximized, preview, l18n } = reactMde;
  const limitPreview = maxPreviewHeight != null && !maximized;
  const selectedTab = selectedTabProp ?? reactMde.selectedTab;
  const previewHeaderHidden = hidePreviewHeader && selectedTab === 'preview';

  const setSelectedTab = useCallback((value: React.SetStateAction<Tab>) => {
    const next = typeof value === 'function' ? value(selectedTab) : value;
    if (next === selectedTab) {
      return;
    }
    if (reactMde.selectedTab !== next) {
      reactMde.setSelectedTab(next);
    } else {
      // The provider can already be on this tab while `selectedTab` shows the other one.
      reactMde.onTabChange(next);
    }
  }, [selectedTab, reactMde.selectedTab, reactMde.setSelectedTab, reactMde.onTabChange]);

  const contextValue = {
    ...reactMde,
    selectedTab,
    setSelectedTab,
  };

  return (
    <ReactMdeContext.Provider value={contextValue}>
      <div
        className={`react-mde ${maximized ? 'maximized' : ''}${
          previewHeaderHidden ? ' react-mde-preview-header-hidden' : ''
        }`}
        ref={ref as React.RefObject<HTMLDivElement>}>
        {!previewHeaderHidden && (
          <Toolbar customLayout={customLayout} disablePreview={disablePreview} />
        )}
        {previewHeaderHidden && (
          <button
            type="button"
            className="mde-preview-edit-button"
            data-testid="mde-preview-edit"
            onClick={() => setSelectedTab('write')}>
            {l18n?.edit ?? 'Edit'}
          </button>
        )}
        <div
          className="react-mde-editor"
          style={{
            display: selectedTab !== 'write' ? 'none' : 'flex',
          }}>
          <TextArea
            onChange={(newValue: string) => {
              if (onChange) {
                onChange(newValue);
              }
            }}
            readOnly={readOnly}
            maximized={maximized}
            textAreaComponent={textAreaComponent}
            textAreaProps={childProps.textArea}
            value={value}
            suggestionTriggerCharacters={suggestionTriggerCharacters}
            loadSuggestions={loadSuggestions}
            minHeight={minHeight}
          />
          {uploadFile && (
            <>
              <UploadFilePasteCommand uploadFile={uploadFile} />
              <UploadFileDragDropCommand uploadFile={uploadFile} />
              <UploadFileInputCommand uploadFile={uploadFile} />
            </>
          )}
        </div>
        {selectedTab !== 'write' && (
          <Preview
            refObject={preview}
            loadingPreview={loadingPreview}
            generateMarkdownPreview={generateMarkdownPreview}
            markdown={value}
            maxPreviewHeight={limitPreview ? maxPreviewHeight : undefined}
            showMoreLabel={l18n?.showMore}
            showLessLabel={l18n?.showLess}
          />
        )}
      </div>
    </ReactMdeContext.Provider>
  );
});
