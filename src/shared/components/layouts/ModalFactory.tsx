import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Separator } from "@/shared/components/ui/separator";
import { Loader2 } from "lucide-react";

export interface ModalSection {
  title: string;
  content: React.ReactNode;
  className?: string;
}

export interface ModalAction {
  label: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  onClick: () => void;
  icon?: React.ComponentType<{ className?: string }>;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export interface ModalConfig {
  type: "view" | "create" | "edit" | "confirm" | "custom";
  title: string;
  description?: string;
  sections?: ModalSection[];
  content?: React.ReactNode;
  actions?: ModalAction[];
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl";
  showCloseButton?: boolean;
  loading?: boolean;
  className?: string;
}

export interface ModalFactoryProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  config: ModalConfig;
}

export const ModalFactory: React.FC<ModalFactoryProps> = ({
  isOpen,
  onOpenChange,
  config,
}) => {
  const {
    type,
    title,
    description,
    sections,
    content,
    actions = [],
    maxWidth = "lg",
    showCloseButton = true,
    loading = false,
    className,
  } = config;

  const getMaxWidthClass = (size: string) => {
    const sizes = {
      sm: "max-w-sm",
      md: "max-w-md", 
      lg: "max-w-lg",
      xl: "max-w-xl",
      "2xl": "max-w-2xl",
      "3xl": "max-w-3xl",
      "4xl": "max-w-4xl",
      "5xl": "max-w-5xl",
      "6xl": "max-w-6xl",
      "7xl": "max-w-7xl",
    };
    return sizes[size as keyof typeof sizes] || sizes.lg;
  };

  const renderActions = () => {
    if (!actions.length) return null;

    return (
      <DialogFooter className="gap-2">
        {actions.map((action, index) => (
          <Button
            key={index}
            variant={action.variant || "default"}
            onClick={action.onClick}
            disabled={action.disabled || loading}
            className={action.className}
          >
            {action.loading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : action.icon ? (
              <action.icon className="h-4 w-4 mr-2" />
            ) : null}
            {action.label}
          </Button>
        ))}
      </DialogFooter>
    );
  };

  const renderSections = () => {
    if (!sections?.length) return null;

    return (
      <div className="space-y-6">
        {sections.map((section, index) => (
          <div key={index} className={section.className}>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">
              {section.title}
            </h4>
            <div className="space-y-2">{section.content}</div>
            {index < sections.length - 1 && <Separator className="mt-4" />}
          </div>
        ))}
      </div>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      );
    }

    return (
      <>
        {sections ? renderSections() : content}
        {renderActions()}
      </>
    );
  };

  // For confirmation dialogs, use AlertDialog
  if (type === "confirm") {
    return (
      <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
        <AlertDialogContent className={className}>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {description && (
              <AlertDialogDescription>{description}</AlertDialogDescription>
            )}
          </AlertDialogHeader>
          {content && <div className="py-4">{content}</div>}
          <AlertDialogFooter>
            {actions.map((action, index) => {
              if (action.variant === "destructive") {
                return (
                  <AlertDialogAction
                    key={index}
                    onClick={action.onClick}
                    disabled={action.disabled || loading}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {action.loading ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : action.icon ? (
                      <action.icon className="h-4 w-4 mr-2" />
                    ) : null}
                    {action.label}
                  </AlertDialogAction>
                );
              }
              return (
                <AlertDialogCancel
                  key={index}
                  onClick={action.onClick}
                  disabled={action.disabled || loading}
                >
                  {action.loading ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : action.icon ? (
                    <action.icon className="h-4 w-4 mr-2" />
                  ) : null}
                  {action.label}
                </AlertDialogCancel>
              );
            })}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  // For all other modal types, use regular Dialog
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent 
        className={`${getMaxWidthClass(maxWidth)} ${className || ""}`}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="max-h-[70vh] overflow-y-auto">
          {renderContent()}
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Helper function to create view modal configs
export const createViewModalConfig = (
  title: string,
  sections: ModalSection[],
  actions?: ModalAction[]
): ModalConfig => ({
  type: "view",
  title,
  sections,
  actions,
  maxWidth: "2xl",
});

// Helper function to create form modal configs
export const createFormModalConfig = (
  title: string,
  content: React.ReactNode,
  actions: ModalAction[],
  description?: string
): ModalConfig => ({
  type: "create",
  title,
  description,
  content,
  actions,
  maxWidth: "lg",
});

// Helper function to create confirmation modal configs
export const createConfirmModalConfig = (
  title: string,
  description: string,
  onConfirm: () => void,
  onCancel: () => void,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false
): ModalConfig => ({
  type: "confirm",
  title,
  description,
  actions: [
    {
      label: cancelLabel,
      variant: "outline",
      onClick: onCancel,
    },
    {
      label: confirmLabel,
      variant: destructive ? "destructive" : "default",
      onClick: onConfirm,
    },
  ],
});

// Utility components for common modal content patterns
export const ModalField: React.FC<{
  label: string;
  value: React.ReactNode;
  className?: string;
}> = ({ label, value, className }) => (
  <div className={`flex justify-between items-start ${className || ""}`}>
    <span className="text-sm font-medium text-muted-foreground">{label}:</span>
    <span className="text-sm text-right max-w-xs">{value}</span>
  </div>
);

export const ModalBadgeField: React.FC<{
  label: string;
  value: string;
  variant?: "default" | "secondary" | "destructive" | "outline";
  className?: string;
}> = ({ label, value, variant = "default", className }) => (
  <div className={`flex justify-between items-center ${className || ""}`}>
    <span className="text-sm font-medium text-muted-foreground">{label}:</span>
    <Badge variant={variant}>{value}</Badge>
  </div>
);

export const ModalDateField: React.FC<{
  label: string;
  date: string | Date;
  format?: "short" | "long";
  className?: string;
}> = ({ label, date, format = "short", className }) => {
  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    return format === "long" 
      ? d.toLocaleDateString("en-US", { 
          weekday: "long", 
          year: "numeric", 
          month: "long", 
          day: "numeric" 
        })
      : d.toLocaleDateString();
  };

  return (
    <ModalField 
      label={label} 
      value={formatDate(date)} 
      className={className}
    />
  );
};