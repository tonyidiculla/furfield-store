import React from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/shared/components/ui/button";
import { ArrowLeft, LucideIcon } from "lucide-react";
import EntityHeader from '../headers/EntityHeader';

interface HMSPageLayoutProps {
  children: React.ReactNode;
  backRoute?: string;
  backLabel?: string;
  headerSpacing?: boolean;
  // Enhanced header options
  title?: string;
  description?: string;
  icon?: LucideIcon;
  showBackButton?: boolean;
  headerChildren?: React.ReactNode;
  // Layout options
  containerClassName?: string;
  contentClassName?: string;
}

const HMSPageLayout = ({ 
  children, 
  backRoute = "/hms-home",
  backLabel = "Back",
  headerSpacing = true,
  title,
  description,
  icon,
  showBackButton = false,
  headerChildren,
  containerClassName = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6",
  contentClassName
}: HMSPageLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Hide back button on organization pages
  const isOrganizationPage = location.pathname.startsWith('/org-');
  const shouldShowBackButton = showBackButton && !isOrganizationPage;
  
  // If title is provided, use the enhanced header
  if (title) {
    return (
      <div className="min-h-screen bg-background">
        <EntityHeader />
        <div className={containerClassName}>
          <div className={contentClassName}>
            {children}
          </div>
        </div>
      </div>
    );
  }
  
  // Legacy layout for backward compatibility
  return (
    <div className="min-h-screen bg-background">
      <div className={`border-b bg-card ${headerSpacing ? 'mb-6' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {shouldShowBackButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(backRoute)}
              className="flex items-center gap-2 mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              {backLabel}
            </Button>
          )}
        </div>
      </div>
      {children}
    </div>
  );
};

export default HMSPageLayout;