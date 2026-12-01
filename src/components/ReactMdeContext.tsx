import * as React from 'react';
import {
  createContext,
  Dispatch,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  GetIcon,
  L18n,
  RefObj,
  SelectionRange,
  Tab,
  TextState,
} from '../index.js';
import TextAreaTextApi from '../commands/TextAreaTextApi.js';
import enL18n from '../l18n/react-mde.en.js';
import SvgIcon from './SvgIcon.js';

type EventFilter = (
  e:
    | React.KeyboardEvent<HTMLTextAreaElement>
    | React.ClipboardEvent<HTMLTextAreaElement>
    | React.DragEvent<HTMLTextAreaElement>
    | React.ChangeEvent<HTMLInputElement>,
) => boolean;

type EventRegistration = {
  filter: EventFilter;
  handler: (e: any) => boolean;
};

export type ReactMdeContextData = {
  l18n: any;
  textarea: React.MutableRefObject<null | HTMLTextAreaElement>;
  preview: RefObj<HTMLDivElement>;
  selectedTab: Tab;
  setSelectedTab: Dispatch<SetStateAction<Tab>>;
  /** Notifies the provider listener without changing an already-matching tab. */
  onTabChange: (tab: Tab) => void;
  getIcon: GetIcon;
  getTextState: () => TextState;
  textApi: TextAreaTextApi;
  registerEventHandler: (reg: EventRegistration) => void;
  handlePossibleEvent: EventFilter;
  disableMaximize?: boolean;
  enableTextColor?: boolean;
  enableBackgroundColor?: boolean;
  initialMaximized?: boolean;
  onMaximizedChange?: (isMaximized: boolean) => void;
  maximized: boolean;
  setMaximized: Dispatch<SetStateAction<boolean>>;
  /** Increments when textarea selection/caret may have changed (toolbar active state). */
  selectionRevision: number;
  bumpSelection: () => void;
};

const ReactMdeContext = createContext<ReactMdeContextData | undefined>(
  undefined,
);

export type ReactMdeProviderProps = {
  children: any;
  /** Controlled write/preview tab. Omit to let the provider keep its own tab state. */
  selectedTab?: Tab;
  onTabChange?: (tab: Tab) => void;
  getIcon?: GetIcon;
  disableMaximize?: boolean;
  enableTextColor?: boolean;
  enableBackgroundColor?: boolean;
  initialMaximized?: boolean;
  onMaximizedChange?: (isMaximized: boolean) => void;
  l18n?: L18n;
};

export const ReactMdeProvider = (props: ReactMdeProviderProps) => {
  const {
    selectedTab: selectedTabProp,
    onTabChange,
    getIcon = (name, additionalProps) => <SvgIcon icon={name} additionalProps={additionalProps} />,
    disableMaximize,
    enableTextColor = false,
    enableBackgroundColor = false,
    initialMaximized,
    onMaximizedChange,
    l18n = enL18n,
    children,
  } = props;
  const textarea = useRef<null | HTMLTextAreaElement>(null);
  const [selectionRevision, setSelectionRevision] = useState(0);
  const bumpSelection = useCallback(() => {
    setSelectionRevision((n) => n + 1);
  }, []);
  const eventHandlers = useRef<EventRegistration[]>([]);
  const getTextState = useCallback(() => {
    if (textarea.current == null) {
      const selection: SelectionRange = {
        start: 0,
        end: 0,
      };
      return {
        selection,
        text: '',
        selectedText: '',
      };
    }
    const selection: SelectionRange = {
      start: textarea.current?.selectionStart,
      end: textarea.current?.selectionEnd,
    };
    return {
      selection,
      text: textarea.current?.value,
      selectedText: textarea.current?.value.slice(
        textarea.current?.selectionStart,
        textarea.current?.selectionEnd,
      ),
    };
  }, [textarea.current]);

  const registerEventHandler = useCallback((reg: EventRegistration) => {
    eventHandlers.current.push(reg);
  }, []);

  const handlePossibleEvent = (
    e: React.KeyboardEvent<HTMLTextAreaElement> | React.ClipboardEvent<HTMLTextAreaElement> | React.DragEvent<HTMLTextAreaElement> | React.ChangeEvent<HTMLInputElement>,
  ): boolean => {
    for (let i = 0; i < eventHandlers.current.length; i += 1) {
      const { filter, handler } = eventHandlers.current[i];
      if (filter(e)) {
        return handler(e);
      }
    }
    return false;
  };

  const textApi = useRef(new TextAreaTextApi(getTextState, textarea));

  useEffect(() => {
    textApi.current.notifySelectionChange = bumpSelection;
    return () => {
      textApi.current.notifySelectionChange = undefined;
    };
  }, [bumpSelection]);

  const preview = useRef<null | HTMLDivElement>(null);
  const [uncontrolledTab, setUncontrolledTab] = useState<Tab>(selectedTabProp ?? 'write');
  const selectedTab = selectedTabProp ?? uncontrolledTab;
  const selectedTabRef = useRef(selectedTab);
  selectedTabRef.current = selectedTab;
  const selectedTabPropRef = useRef(selectedTabProp);
  selectedTabPropRef.current = selectedTabProp;
  const onTabChangeRef = useRef(onTabChange);
  onTabChangeRef.current = onTabChange;

  const notifyTabChange = useCallback((tab: Tab) => {
    onTabChangeRef.current?.(tab);
  }, []);

  const setSelectedTab = useCallback((value: SetStateAction<Tab>) => {
    const current = selectedTabRef.current;
    const next = typeof value === 'function' ? value(current) : value;
    if (next === current) {
      return;
    }
    if (selectedTabPropRef.current === undefined) {
      selectedTabRef.current = next;
      setUncontrolledTab(next);
    }
    onTabChangeRef.current?.(next);
  }, []);

  const [maximized, setMaximized] = useState(initialMaximized || false);

  const adjustTextareaHeight = () => {
    if (textarea.current && maximized) {
      textarea.current.style.height = 'auto';
    }
  };

  useEffect(() => {
    if (onMaximizedChange) {
      if (maximized !== undefined){
        onMaximizedChange(maximized);
      }
    }
    adjustTextareaHeight();
  }, [maximized, textarea]);

  useEffect(() => {
    adjustTextareaHeight();
  }, [textarea]);

  return (
    <ReactMdeContext.Provider
      value={{
        l18n,
        textApi: textApi.current,
        selectedTab,
        setSelectedTab,
        onTabChange: notifyTabChange,
        getIcon,
        preview,
        textarea,
        getTextState,
        registerEventHandler,
        handlePossibleEvent,
        disableMaximize,
        enableTextColor,
        enableBackgroundColor,
        maximized,
        setMaximized,
        selectionRevision,
        bumpSelection,
      }}>
      {children}
    </ReactMdeContext.Provider>
  );
};

export const useReactMde = () => {
  const context = useContext(ReactMdeContext);
  if (!context) {
    throw new Error("useReactMde can't find a container ReactMdeProvider");
  }
  return context;
};

export default ReactMdeContext;
