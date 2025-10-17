import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Label } from "@/shared/components/ui/label";
import { Separator } from "@/shared/components/ui/separator";
import { Edit, Download, Check, X, Trash2 } from "lucide-react";

interface ViewPurchaseRequestModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  request: any;
  onEdit?: (request: any) => void;
  onApprove?: (requestId: string) => void;
  onReject?: (requestId: string) => void;
  onDelete?: (requestId: string) => void;
}

export const ViewPurchaseRequestModal = ({ isOpen, onOpenChange, request, onEdit, onApprove, onReject, onDelete }: ViewPurchaseRequestModalProps) => {
  if (!request) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "approved": return "bg-green-100 text-green-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "converted": return "bg-blue-100 text-blue-800";
      case "cancelled": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "normal": return "bg-blue-100 text-blue-800";
      case "low": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleDownload = () => {
    // Create downloadable content
    const content = `
Purchase Request Details
-----------------------
Request Number: ${request.requestNumber}
Title: ${request.title}
Status: ${request.status}
Priority: ${request.priority}
Requested By: ${request.requestedBy}
Department: ${request.department}
Requested Date: ${request.requestedDate}
Estimated Total: $${request.estimatedTotal.toFixed(2)}
${request.approvedBy ? `Approved By: ${request.approvedBy}` : ''}
${request.approvedAt ? `Approved At: ${request.approvedAt}` : ''}

Description:
${request.description || 'No description provided'}

Justification:
${request.justification || 'No justification provided'}
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `purchase-request-${request.requestNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleApprove = () => {
    if (onApprove && request?.id) {
      onApprove(request.id);
      onOpenChange(false);
    }
  };

  const handleReject = () => {
    if (onReject && request?.id) {
      onReject(request.id);
      onOpenChange(false);
    }
  };

  const handleDelete = () => {
    if (onDelete && request?.id) {
      onDelete(request.id);
      onOpenChange(false);
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(request);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>Purchase Request Details</DialogTitle>
              <DialogDescription>
                View details for request {request.requestNumber}
              </DialogDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              {request.status === 'pending' && (
                <>
                  <Button variant="outline" size="sm" onClick={handleApprove} className="text-green-600 hover:text-green-800">
                    <Check className="h-4 w-4 mr-2" />
                    Approve
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleReject} className="text-red-600 hover:text-red-800">
                    <X className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleEdit}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                </>
              )}
              <Button variant="outline" size="sm" onClick={handleDelete} className="text-red-600 hover:text-red-800">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Basic Information</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Request Number</Label>
                <p className="text-sm font-medium">{request.requestNumber}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                <div className="mt-1">
                  <Badge className={getStatusColor(request.status)}>
                    {request.status}
                  </Badge>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Priority</Label>
                <div className="mt-1">
                  <Badge className={getPriorityColor(request.priority)}>
                    {request.priority}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Request Details */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Request Details</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Title</Label>
                <p className="text-sm">{request.title}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Department</Label>
                <p className="text-sm">{request.department}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Requested By</Label>
                <p className="text-sm">{request.requestedBy}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Estimated Total</Label>
                <p className="text-sm font-medium">${request.estimatedTotal.toFixed(2)}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Requested Date</Label>
                <p className="text-sm">{request.requestedDate}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Required By</Label>
                <p className="text-sm">{request.requiredBy}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Content */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Content</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                <p className="text-sm mt-1 p-3 bg-muted rounded-md">{request.description || 'No description provided'}</p>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Justification</Label>
                <p className="text-sm mt-1 p-3 bg-muted rounded-md whitespace-pre-wrap">{request.justification || 'No justification provided'}</p>
              </div>
            </div>
          </div>

          {/* Approval Information */}
          {(request.approvedBy || request.approvedAt) && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-3">Approval Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  {request.approvedBy && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Approved By</Label>
                      <p className="text-sm">{request.approvedBy}</p>
                    </div>
                  )}
                  {request.approvedAt && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Approved At</Label>
                      <p className="text-sm">{request.approvedAt}</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};