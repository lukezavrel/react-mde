import * as React from 'react';
import { useReactMde } from './ReactMdeContext.js';

export type ToolbarButtonGroupProps = {
  className?: string;
  children: React.ReactNode;
};

export const ToolbarButtonGroup = (props: ToolbarButtonGroupProps) => {
  const { children, className = '' } = props;
  const reactMde = useReactMde();
  const onPreviewTab = reactMde.selectedTab === 'preview';

  return (
    <ul
      className={`mde-header-group ${className}`}
      style={{
        display: onPreviewTab ? 'none' : undefined,
      }}>
      {children}
    </ul>
  );
};
