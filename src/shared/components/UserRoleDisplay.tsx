import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { User, Shield, Building, Mail } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export const UserRoleDisplay = () => {
  const { user, profile, role, privilegeLevel, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <Card className="w-full max-w-md">
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Loading your role information...</p>
        </CardContent>
      </Card>
    );
  }

  if (!isAuthenticated) {
    return (
      <Card className="w-full max-w-md">
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Please sign in to view your role</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Your Role Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs">{profile?.email}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs font-medium">Role:</span>
          <Badge variant="secondary" className="text-xs px-2 py-0.5">
            {role || 'No role assigned'}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Building className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Privilege Level:</span>
          <Badge variant="outline">
            {privilegeLevel || 'No privilege level'}
          </Badge>
        </div>

        {profile?.full_name && (
          <div className="pt-2 border-t">
            <p className="text-sm text-muted-foreground">
              Signed in as: <span className="font-medium">{profile.full_name}</span>
            </p>
          </div>
        )}

        {profile?.platform_id && (
          <div className="text-xs text-muted-foreground">
            Platform ID: {profile.platform_id}
          </div>
        )}
      </CardContent>
    </Card>
  );
};