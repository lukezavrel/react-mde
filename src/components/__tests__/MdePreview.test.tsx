import * as React from 'react';
import * as Showdown from 'showdown';
import { render, cleanup, waitFor, fireEvent } from '@testing-library/react';
import { Preview } from '../Preview';

afterEach(cleanup);

describe('<MdePreview />', () => {
  const converter = new Showdown.Converter({
    tables: true,
    simplifiedAutoLink: true,
    strikethrough: true,
    tasklists: true,
  });
  let props;

  beforeEach(() => {
    props = {
      minHeight: 200,
      generateMarkdownPreview: jest.fn((markdown) => {
        return Promise.resolve(converter.makeHtml(markdown));
      }),
    };
  });

  it('renders without crashing', async () => {
    const { getByTestId } = render(<Preview {...props} />);

    await waitFor(() => {
      expect(getByTestId('mde-preview'));
    });
  });

  it('generates markdown preview after loading', async () => {
    render(<Preview {...props} />);

    await waitFor(() => {
      expect(props.generateMarkdownPreview).toHaveBeenCalled();
    });
  });

  it('shows the full preview when content fits in maxPreviewHeight', async () => {
    const scrollHeight = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'scrollHeight',
    );
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => 40,
    });
    try {
      const { getByTestId, queryByTestId } = render(
        <Preview
          {...props}
          markdown="short"
          maxPreviewHeight={120}
        />,
      );

      await waitFor(() => {
        expect(getByTestId('mde-preview'));
      });
      expect(queryByTestId('mde-preview-show-all')).toBeNull();
      expect((getByTestId('mde-preview') as HTMLElement).style.maxHeight).toBe(
        '120px',
      );
    } finally {
      if (scrollHeight) {
        Object.defineProperty(HTMLElement.prototype, 'scrollHeight', scrollHeight);
      }
    }
  });

  it('expands the preview past maxPreviewHeight after Show more', async () => {
    const scrollHeight = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'scrollHeight',
    );
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => 400,
    });
    try {
      const { getByTestId, queryByTestId } = render(
        <Preview
          {...props}
          markdown="long"
          maxPreviewHeight={80}
          showMoreLabel="Show more"
          showLessLabel="Show less"
        />,
      );

      await waitFor(() => {
        expect(getByTestId('mde-preview-show-all').textContent).toBe('Show more');
      });
      const preview = getByTestId('mde-preview') as HTMLElement;
      expect(preview.style.maxHeight).toBe('80px');
      expect(preview.className).toContain('mde-preview-collapsed');

      fireEvent.click(getByTestId('mde-preview-show-all'));

      expect(preview.style.maxHeight).toBe('');
      expect(preview.className).not.toContain('mde-preview-collapsed');
      expect(queryByTestId('mde-preview-show-all')).toBeNull();
      expect(getByTestId('mde-preview-hide-all').textContent).toBe('Show less');

      fireEvent.click(getByTestId('mde-preview-hide-all'));

      expect(preview.style.maxHeight).toBe('80px');
      expect(preview.className).toContain('mde-preview-collapsed');
      expect(queryByTestId('mde-preview-hide-all')).toBeNull();
      expect(getByTestId('mde-preview-show-all')).toBeTruthy();
    } finally {
      if (scrollHeight) {
        Object.defineProperty(HTMLElement.prototype, 'scrollHeight', scrollHeight);
      }
    }
  });
});
