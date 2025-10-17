import { Button } from "@/shared/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useLocation } from "@/lib/navigation";

const BackToLandingButton = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Don't show on landing page itself
  if (location.pathname === "/" || location.pathname === "/hms-home") {
    return null;
  }

  const handleBackToLanding = () => {
    navigate("/");
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleBackToLanding}
      className="flex items-center gap-2 h-8"
    >
      <ArrowLeft className="h-4 w-4" />
      <span className="hidden sm:inline">Home</span>
    </Button>
  );
};

export default BackToLandingButton;