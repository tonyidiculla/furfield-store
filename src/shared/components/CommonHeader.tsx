import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEntity } from "@/contexts/EntityContext";
import StandardizedHeader from "./StandardizedHeader";

const CommonHeader = () => {
  const location = useLocation();
  const { user, role, privilegeLevel, getHomeRoute } = useAuth();
  const { entityName, selectedEntityId } = useEntity();

  // Determine header type based on route only, not user
  const getHeaderType = () => {
    if (location.pathname.startsWith('/platform-')) {
      return 'platform';
    }
    if (location.pathname.startsWith('/org-')) {
      return 'organization';
    }
    // Treat coupons and other platform-level routes as platform routes
    if (location.pathname === '/coupons' || location.pathname.startsWith('/coupons/')) {
      return 'platform';
    }
    return 'entity';
  };

  // Get title based on route and context
  const getTitle = () => {
    if (location.pathname.startsWith('/hms-') && selectedEntityId && entityName) {
      return entityName;
    }
    return undefined; // Let StandardizedHeader use its defaults
  };

  return (
    <StandardizedHeader 
      type={getHeaderType()}
      title={getTitle()}
      homeRoute={getHomeRoute()}
    />
  );
};

export default CommonHeader;