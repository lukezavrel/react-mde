import * as React from 'react';
import { render, cleanup, queryByTestId } from '@testing-library/react';
import { ReactMdeEditor } from '../ReactMdeEditor';
import { ReactMdeProvider } from '../ReactMdeContext';

afterEach(cleanup);

describe('<ReactMdeEditor /> maxPreviewHeight', () => {
  const renderEditor = (maxPreviewHeight?: number, selectedTab?: 'write' | 'preview') =>
    render(
      <ReactMdeProvider>
        <ReactMdeEditor
          value="hello"
          onChange={() => undefined}
          generateMarkdownPreview={() => Promise.resolve('<p>hello</p>')}
          minHeight={200}
          maxPreviewHeight={maxPreviewHeight}
          selectedTab={selectedTab}
        />
      </ReactMdeProvider>,
    );

  it('leaves the write area unconstrained', () => {
    const { container } = renderEditor(120);
    const editor = container.querySelector('.react-mde-editor') as HTMLElement;
    const textArea = container.querySelector('.mde-text') as HTMLElement;

    expect(editor.style.maxHeight).toBe('');
    expect(textArea.style.maxHeight).toBe('');
    expect(textArea.style.minHeight).toBe('200px');
    expect(
      (container.querySelector('.mde-textarea-wrapper') as HTMLElement).style.resize,
    ).toBe('vertical');
  });

  it('caps only the preview', () => {
    const { container, getByTestId } = renderEditor(120, 'preview');
    const textArea = container.querySelector('.mde-text') as HTMLElement;
    const preview = getByTestId('mde-preview') as HTMLElement;

    expect(textArea.style.maxHeight).toBe('');
    expect(preview.style.maxHeight).toBe('120px');
  });

  it('hides the header on preview when hidePreviewHeader is set', () => {
    const { container, getByTestId } = render(
      <ReactMdeProvider>
        <ReactMdeEditor
          value="hello"
          onChange={() => undefined}
          generateMarkdownPreview={() => Promise.resolve('<p>hello</p>')}
          hidePreviewHeader
          selectedTab="preview"
        />
      </ReactMdeProvider>,
    );

    expect(container.querySelector('.mde-header')).toBeNull();
    expect(getByTestId('mde-preview-edit').textContent).toBe('Edit');
    expect(queryByTestId(container, 'write-button')).toBeNull();
  });
});
