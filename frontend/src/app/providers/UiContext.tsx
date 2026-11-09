import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import type { CertificateData } from '@/src/shared/types';

interface UiContextValue {
  isSidebarOpen: boolean;
  setIsSidebarOpen: Dispatch<SetStateAction<boolean>>;
  isSearchOpen: boolean;
  setIsSearchOpen: Dispatch<SetStateAction<boolean>>;
  certificateModalData: CertificateData | null;
  setCertificateModalData: Dispatch<SetStateAction<CertificateData | null>>;
}

const UiContext = createContext<UiContextValue | undefined>(undefined);

export const UiProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [certificateModalData, setCertificateModalData] =
    useState<CertificateData | null>(null);

  const value = useMemo(
    () => ({
      isSidebarOpen,
      setIsSidebarOpen,
      isSearchOpen,
      setIsSearchOpen,
      certificateModalData,
      setCertificateModalData,
    }),
    [certificateModalData, isSearchOpen, isSidebarOpen]
  );
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
};

export const useUi = (): UiContextValue => {
  const context = useContext(UiContext);
  if (!context) throw new Error('useUi doit être utilisé dans <UiProvider>');
  return context;
};
