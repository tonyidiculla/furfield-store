import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, Clock, Users, Mail, UserCheck } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface PendingUser {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  role?: string;
  created_at: string;
  organization_id?: string | null;
  full_name?: string;
  roleDisplayName?: string;
  id: string;
}

const AccountApprovalManager = () => {
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchPendingUsers = async () => {
    try {
      const { data, error } = await (supabase as any)
        .rpc('get_global_profiles')
        .select('id, user_id, email, first_name, last_name, created_at')
        .eq('is_approved', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // For each user, get their role from assignments
      const usersWithRoles = await Promise.all(
        (data || []).map(async (user) => {
          try {
            // Get user roles from assignments
            const { data: rolesData } = await supabase
              .rpc('get_user_roles', {
                p_user_id: user.user_id,
                p_hospital_id: null
              });

            let roleDisplayName = 'No Role';

            if (rolesData && rolesData.length > 0) {
              // Sort by level and get highest
              const sorted = rolesData.sort((a: any, b: any) => b.level - a.level);
              const primaryRole = sorted[0];
              roleDisplayName = primaryRole.display_name;
            }

            return {
              ...user,
              full_name: `${user.first_name} ${user.last_name}`.trim(),
              roleDisplayName
            };
          } catch (roleError) {
            console.error('Error fetching roles for user:', user.id, roleError);
            return {
              ...user,
              full_name: `${user.first_name} ${user.last_name}`.trim(),
              roleDisplayName: 'No Role'
            };
          }
        })
      );
      
      setPendingUsers(usersWithRoles);
    } catch (error) {
      console.error('Error fetching pending users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch pending approvals",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const handleApproval = async (userId: string, approved: boolean) => {
    setApproving(userId);
    try {
      const { error } = await (supabase as any)
        .rpc('get_global_user_profiles', { p_user_id: userId })
        .update({ is_approved: approved })
        .eq('user_id', userId);

      if (error) throw error;

      toast({
        title: approved ? "Account Approved" : "Account Rejected",
        description: `User account has been ${approved ? 'approved' : 'rejected'} successfully`,
        variant: approved ? "default" : "destructive"
      });

      // Refresh the list
      await fetchPendingUsers();
    } catch (error) {
      console.error('Error updating approval status:', error);
      toast({
        title: "Error",
        description: "Failed to update approval status",
        variant: "destructive"
      });
    } finally {
      setApproving(null);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Platform Managers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Platform Managers
          {pendingUsers.length > 0 && (
            <Badge variant="secondary" className="ml-2">
              {pendingUsers.length} pending
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {pendingUsers.length === 0 ? (
          <Alert>
            <UserCheck className="h-4 w-4" />
            <AlertDescription>
              No pending account approvals. All users are approved and active.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            {pendingUsers.map((user) => (
              <div
                key={user.user_id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div>
                      <h4 className="font-medium">{user.full_name}</h4>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-3 w-3" />
                        {user.email}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <Badge variant="outline">{user.roleDisplayName || user.role || 'No Role'}</Badge>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Requested: {new Date(user.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleApproval(user.user_id, false)}
                    disabled={approving === user.user_id}
                    className="text-destructive hover:text-destructive"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleApproval(user.user_id, true)}
                    disabled={approving === user.user_id}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Approve
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AccountApprovalManager;