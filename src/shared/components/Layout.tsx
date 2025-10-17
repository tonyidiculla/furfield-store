import { ReactNode } from "react";
import CommonHeader from "./CommonHeader";
import Footer from "./Footer";
import { useFontLoader } from '@/shared/hooks/useFontLoader';
import { useEntity } from '@/contexts/EntityContext';

interface LayoutProps {
  children: ReactNode;
}

/**
 * Layout component that requires EntityProvider
 * Suitable for entity-specific pages (hospitals, stores, etc.)
 */
const Layout = ({ children }: LayoutProps) => {
  const { selectedEntityId, selectedEntityType } = useEntity();

  // Load and apply font configurations globally
  useFontLoader(selectedEntityId, selectedEntityType);
  console.log("Layout component is rendering with children:", children);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex flex-col">
      <CommonHeader />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;