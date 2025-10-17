import React, { useState } from 'react';
import { User, Users, Mail, Phone, Building, MapPin, Calendar, Shield, Search, Filter, Check, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { Button } from '@/shared/components/ui/button';
import { useUsersWithRoles } from '@/shared/hooks/useUserRoleFromAssignments';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/shared/hooks/use-toast';

const UserDirectory = () => {
  const { users, loading, error, totalCount, refresh } = useUsersWithRoles();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [approvingUser, setApprovingUser] = useState<string | null>(null);
  const { toast } = useToast();

  // Get unique roles for filter dropdown
  const uniqueRoles = Array.from(
    new Set(
      users.flatMap(user => 
        user.roles?.map(role => role.role_name) || []
      )
    )
  ).filter(Boolean);

  const filteredUsers = users.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    
    const matchesSearch = !searchTerm || [
      user.first_name,
      user.last_name,
      user.email,
      user.phone,
      user.platform_id,
      user.privilege_level,
      user.organization_name,
      user.hospital_name,
      ...(user.roles?.map(role => [role.display_name, role.role_name, role.department].filter(Boolean)).flat() || [])
    ].some(field => 
      field && field.toString().toLowerCase().includes(searchLower)
    );
    
    const matchesRole = roleFilter === 'all' || user.roles?.some(role => role.role_name === roleFilter);
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'approved' && user.is_approved) ||
      (statusFilter === 'pending' && !user.is_approved);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getPrivilegeLevelColor = (level?: string) => {
    switch (level) {
      case 'platform_admin': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'organization_admin': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'entity_admin': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'department_manager': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'medical_practitioner': return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getRoleDisplayText = (roleName: string): string => {
    return roleName
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase() || 'U';
  };

  const handleApproval = async (userId: string, approved: boolean) => {
    console.log('🔄 Starting approval process for user:', userId, 'approved:', approved);
    setApprovingUser(userId);
    try {
      const { data, error } = await supabase.rpc('update_user_approval_status', {
        target_user_id: userId,
        approved: approved
      });

      console.log('📡 RPC response:', { data, error });

      if (error) {
        console.error('❌ RPC error:', error);
        throw error;
      }

      console.log('✅ User approval status updated successfully');

      toast({
        title: approved ? "User Approved" : "User Rejected",
        description: `User has been ${approved ? 'approved' : 'rejected'} successfully`,
        variant: approved ? "default" : "destructive"
      });

      refresh();
    } catch (error) {
      console.error('❌ Error updating approval status:', error);
      toast({
        title: "Error",
        description: `Failed to update approval status: ${error.message || 'Unknown error'}`,
        variant: "destructive"
      });
    } finally {
      setApprovingUser(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium mb-2">Error loading users</h3>
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">User Directory</h2>
          <p className="text-muted-foreground">
            Browse and manage platform users ({totalCount} total)
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users by name, email, ID, or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            {uniqueRoles.map(role => (
              <SelectItem key={role} value={role}>
                {getRoleDisplayText(role)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="pending">Pending Approval</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredUsers.length} of {totalCount} users
      </div>

      {/* User Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.map((user) => (
          <Card key={user.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback>
                    {getInitials(user.first_name, user.last_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-lg truncate">
                    {user.first_name && user.last_name 
                      ? `${user.first_name} ${user.last_name}` 
                      : user.email?.split('@')[0] || 'Unknown User'}
                  </CardTitle>
                  <CardDescription className="truncate">
                    {user.email}
                  </CardDescription>
                </div>
                 <div className="flex flex-col items-end gap-1">
                   <div className="flex items-center gap-2">
                     <Badge 
                       variant={user.is_approved ? "default" : "secondary"}
                       className="text-xs"
                     >
                       {user.is_approved ? 'Approved' : 'Pending'}
                     </Badge>
                      {!user.is_approved && (
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              console.log('🔘 Reject button clicked for user:', user.id, user.user_id);
                              handleApproval(user.id, false);
                            }}
                            disabled={approvingUser === user.id}
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => {
                              console.log('✅ Approve button clicked for user:', user.id, user.user_id);
                              handleApproval(user.id, true);
                            }}
                            disabled={approvingUser === user.id}
                            className="h-6 w-6 p-0"
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                        </div>
                     )}
                   </div>
                   {user.privilege_level && (
                     <Badge 
                       className={`text-xs ${getPrivilegeLevelColor(user.privilege_level)}`}
                     >
                       {user.privilege_level.replace(/_/g, ' ')}
                     </Badge>
                   )}
                 </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {/* Contact Information */}
              <div className="space-y-2">
                {user.phone && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Phone className="h-4 w-4 mr-2" />
                    {user.phone}
                  </div>
                )}
                {user.platform_id && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <User className="h-4 w-4 mr-2" />
                    ID: {user.platform_id}
                  </div>
                )}
              </div>

              {/* Location */}
              {(user.city || user.state) && (
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-2" />
                  {[user.city, user.state].filter(Boolean).join(', ')}
                </div>
              )}

              {/* Organization & Hospital */}
              <div className="space-y-1">
                {user.organization_name && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Building className="h-4 w-4 mr-2" />
                    Org: {user.organization_name}
                  </div>
                )}
                {user.hospital_name && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Building className="h-4 w-4 mr-2" />
                    Hospital: {user.hospital_name}
                  </div>
                )}
                {!user.organization_name && !user.hospital_name && (
                  <div className="text-xs text-muted-foreground">
                    No organization/hospital assigned
                  </div>
                )}
              </div>

              {/* Roles */}
              <div className="space-y-2">
                <div className="text-sm font-medium">
                  Roles ({user.roles?.length || 0}):
                </div>
                <div className="flex flex-wrap gap-1">
                  {user.roles && user.roles.length > 0 ? (
                    user.roles.map((role, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {getRoleDisplayText(role.role_name)}
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="outline" className="text-xs text-muted-foreground">
                      No roles assigned
                    </Badge>
                  )}
                </div>
              </div>

              {/* Member since */}
              {user.created_at && (
                <div className="flex items-center text-xs text-muted-foreground pt-2 border-t">
                  <Calendar className="h-3 w-3 mr-1" />
                  Member since {format(new Date(user.created_at), 'MMM yyyy')}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty state */}
      {filteredUsers.length === 0 && !loading && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No users found</h3>
          <p className="text-muted-foreground">
            {searchTerm || roleFilter !== 'all' || statusFilter !== 'all'
              ? 'Try adjusting your search or filter criteria'
              : 'No users have been added to the platform yet'}
          </p>
        </div>
      )}
    </div>
  );
};

export default UserDirectory;