import React, { useState } from 'react';
import { LucideIcon, Save, X, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { Label } from "@/shared/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Switch } from "@/shared/components/ui/switch";
import { Badge } from "@/shared/components/ui/badge";
import { Separator } from "@/shared/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useToast } from "@/shared/hooks/use-toast";

// ============= Field Types =============
export interface BaseField {
  key: string;
  label: string;
  required?: boolean;
  disabled?: boolean;
  description?: string;
  placeholder?: string;
  className?: string;
  validation?: (value: any) => string | null;
}

export interface InputField extends BaseField {
  type: 'text' | 'email' | 'number' | 'password' | 'url' | 'tel';
  defaultValue?: string | number;
  min?: number;
  max?: number;
  step?: number;
}

export interface TextareaField extends BaseField {
  type: 'textarea';
  defaultValue?: string;
  rows?: number;
}

export interface SelectField extends BaseField {
  type: 'select';
  options: { value: string; label: string; disabled?: boolean }[];
  defaultValue?: string;
  multiple?: boolean;
}

export interface CheckboxField extends BaseField {
  type: 'checkbox';
  defaultValue?: boolean;
}

export interface SwitchField extends BaseField {
  type: 'switch';
  defaultValue?: boolean;
}

export interface ArrayField extends BaseField {
  type: 'array';
  itemSchema: FormField[];
  defaultValue?: any[];
  addButtonText?: string;
  maxItems?: number;
  minItems?: number;
}

export interface MultiCheckboxField extends BaseField {
  type: 'multi-checkbox';
  options: { value: string; label: string; disabled?: boolean }[];
  defaultValue?: string[];
}

export interface SectionField {
  type: 'section';
  title: string;
  description?: string;
  fields: FormField[];
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

export type FormField = 
  | InputField 
  | TextareaField 
  | SelectField 
  | CheckboxField 
  | SwitchField 
  | MultiCheckboxField
  | ArrayField 
  | SectionField;

// ============= Form Configuration =============
export interface FormSection {
  id: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  fields: FormField[];
}

export interface FormAction {
  label: string;
  icon?: LucideIcon;
  onClick: (formData: Record<string, any>) => void | Promise<void>;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost';
  position?: 'primary' | 'secondary';
  requiresValidation?: boolean;
  loading?: boolean;
}

interface UnifiedFormProps {
  // Configuration
  title?: string;
  description?: string;
  icon?: LucideIcon;
  
  // Form Structure
  fields?: FormField[];
  sections?: FormSection[];
  tabs?: { value: string; label: string; icon?: LucideIcon; sections: FormSection[] }[];
  
  // Data
  initialData?: Record<string, any>;
  onChange?: (data: Record<string, any>, isValid: boolean) => void;
  
  // Actions
  actions?: FormAction[];
  showDefaultActions?: boolean;
  onSubmit?: (data: Record<string, any>) => void | Promise<void>;
  onCancel?: () => void;
  
  // Validation
  validateOnChange?: boolean;
  showValidationSummary?: boolean;
  
  // Layout
  layout?: 'vertical' | 'horizontal' | 'grid';
  columns?: 1 | 2 | 3;
  spacing?: 'tight' | 'normal' | 'loose';
  
  // State
  loading?: boolean;
  disabled?: boolean;
  
  // Modal
  isModal?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  
  className?: string;
}

const UnifiedForm = ({
  title,
  description,
  icon,
  fields = [],
  sections = [],
  tabs = [],
  initialData = {},
  onChange,
  actions = [],
  showDefaultActions = true,
  onSubmit,
  onCancel,
  validateOnChange = true,
  showValidationSummary = false,
  layout = 'vertical',
  columns = 1,
  spacing = 'normal',
  loading = false,
  disabled = false,
  isModal = false,
  isOpen = true,
  onOpenChange,
  className
}: UnifiedFormProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<Record<string, any>>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const spacingClasses = {
    tight: "space-y-3",
    normal: "space-y-4",
    loose: "space-y-6"
  };

  const gridClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
  };

  // Validation
  const validateField = (field: FormField, value: any): string | null => {
    if (field.type === 'section' || field.type === 'array') return null;
    
    if (field.required && (!value || value === '')) {
      return `${field.label} is required`;
    }
    
    if (field.validation) {
      return field.validation(value);
    }
    
    return null;
  };

  const validateForm = (data: Record<string, any> = formData): Record<string, string> => {
    const newErrors: Record<string, string> = {};
    
    const validateFields = (fieldList: FormField[]) => {
      fieldList.forEach(field => {
        if (field.type === 'section') {
          validateFields(field.fields);
        } else {
          const error = validateField(field, data[field.key]);
          if (error) {
            newErrors[field.key] = error;
          }
        }
      });
    };

    if (tabs.length > 0) {
      tabs.forEach(tab => {
        tab.sections.forEach(section => {
          validateFields(section.fields);
        });
      });
    } else if (sections.length > 0) {
      sections.forEach(section => {
        validateFields(section.fields);
      });
    } else {
      validateFields(fields);
    }

    return newErrors;
  };

  const handleFieldChange = (key: string, value: any) => {
    const newData = { ...formData, [key]: value };
    setFormData(newData);

    if (validateOnChange) {
      const fieldErrors = validateForm(newData);
      setErrors(fieldErrors);
      onChange?.(newData, Object.keys(fieldErrors).length === 0);
    } else {
      onChange?.(newData, true);
    }
  };

  const handleSubmit = async () => {
    if (!onSubmit) return;

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form before submitting.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      toast({
        title: "Success",
        description: "Form submitted successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit form. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: FormField) => {
    if (field.type === 'section') {
      return (
        <div key={field.title} className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold">{field.title}</h3>
            {field.description && (
              <p className="text-sm text-muted-foreground">{field.description}</p>
            )}
          </div>
          <div className={`${layout === 'grid' ? `grid ${gridClasses[columns]} gap-4` : spacingClasses[spacing]}`}>
            {field.fields.map(renderField)}
          </div>
        </div>
      );
    }

    const value = formData[field.key] || field.defaultValue;
    const error = errors[field.key];
    const isFieldDisabled = disabled || field.disabled;

    return (
      <div key={field.key} className={`space-y-2 ${field.className || ''}`}>
        <div className="flex items-center gap-2">
          <Label htmlFor={field.key} className={field.required ? 'required' : ''}>
            {field.label}
            {field.required && <span className="text-destructive ml-1">*</span>}
          </Label>
          {field.description && (
            <p className="text-xs text-muted-foreground">{field.description}</p>
          )}
        </div>

        {field.type === 'text' || field.type === 'email' || field.type === 'number' || field.type === 'password' || field.type === 'url' || field.type === 'tel' ? (
          <Input
            id={field.key}
            type={field.type}
            placeholder={field.placeholder}
            value={value || ''}
            onChange={(e) => handleFieldChange(field.key, field.type === 'number' ? Number(e.target.value) : e.target.value)}
            disabled={isFieldDisabled}
            min={field.min}
            max={field.max}
            step={field.step}
            className={error ? 'border-destructive' : ''}
          />
        ) : field.type === 'textarea' ? (
          <Textarea
            id={field.key}
            placeholder={field.placeholder}
            value={value || ''}
            onChange={(e) => handleFieldChange(field.key, e.target.value)}
            disabled={isFieldDisabled}
            rows={field.rows}
            className={error ? 'border-destructive' : ''}
          />
        ) : field.type === 'select' ? (
          <Select
            value={value || ''}
            onValueChange={(newValue) => handleFieldChange(field.key, newValue)}
            disabled={isFieldDisabled}
          >
            <SelectTrigger className={error ? 'border-destructive' : ''}>
              <SelectValue placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {field.options.map((option) => (
                <SelectItem 
                  key={option.value} 
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : field.type === 'checkbox' ? (
          <div className="flex items-center space-x-2">
            <Checkbox
              id={field.key}
              checked={!!value}
              onCheckedChange={(checked) => handleFieldChange(field.key, checked)}
              disabled={isFieldDisabled}
            />
            <Label htmlFor={field.key} className="text-sm font-normal">
              {field.placeholder || field.label}
            </Label>
          </div>
        ) : field.type === 'switch' ? (
          <div className="flex items-center space-x-2">
            <Switch
              id={field.key}
              checked={!!value}
              onCheckedChange={(checked) => handleFieldChange(field.key, checked)}
              disabled={isFieldDisabled}
            />
            <Label htmlFor={field.key} className="text-sm font-normal">
              {field.placeholder || field.label}
            </Label>
          </div>
        ) : field.type === 'multi-checkbox' ? (
          <div className="space-y-2">
            {field.options.map((option) => {
              const isChecked = Array.isArray(value) ? value.includes(option.value) : false;
              return (
                <div key={option.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${field.key}-${option.value}`}
                    checked={isChecked}
                    onCheckedChange={(checked) => {
                      const currentValue = Array.isArray(value) ? value : [];
                      if (checked) {
                        handleFieldChange(field.key, [...currentValue, option.value]);
                      } else {
                        handleFieldChange(field.key, currentValue.filter(v => v !== option.value));
                      }
                    }}
                    disabled={isFieldDisabled || option.disabled}
                  />
                  <Label 
                    htmlFor={`${field.key}-${option.value}`} 
                    className="text-sm font-normal cursor-pointer"
                  >
                    {option.label}
                  </Label>
                </div>
              );
            })}
          </div>
        ) : null}

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}
      </div>
    );
  };

  const renderActions = () => {
    const primaryActions = actions.filter(a => a.position !== 'secondary');
    const secondaryActions = actions.filter(a => a.position === 'secondary');

    return (
      <div className="flex items-center justify-between pt-6 border-t">
        <div className="flex gap-2">
          {secondaryActions.map((action, index) => (
            <Button
              key={index}
              variant={action.variant || 'outline'}
              onClick={() => action.onClick(formData)}
              disabled={disabled || action.loading || (action.requiresValidation && Object.keys(errors).length > 0)}
            >
              {action.icon && <action.icon className="h-4 w-4 mr-2" />}
              {action.loading ? 'Loading...' : action.label}
            </Button>
          ))}
        </div>

        <div className="flex gap-2">
          {showDefaultActions && onCancel && (
            <Button variant="outline" onClick={onCancel} disabled={disabled || isSubmitting}>
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          )}
          
          {primaryActions.map((action, index) => (
            <Button
              key={index}
              variant={action.variant || 'default'}
              onClick={() => action.onClick(formData)}
              disabled={disabled || action.loading || (action.requiresValidation && Object.keys(errors).length > 0)}
            >
              {action.icon && <action.icon className="h-4 w-4 mr-2" />}
              {action.loading ? 'Loading...' : action.label}
            </Button>
          ))}

          {showDefaultActions && onSubmit && (
            <Button onClick={handleSubmit} disabled={disabled || isSubmitting}>
              <Save className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    const Icon = icon;

    return (
      <div className={className}>
        {(title || description) && (
          <div className="space-y-2 mb-6">
            <div className="flex items-center gap-2">
              {Icon && <Icon className="h-6 w-6 text-primary" />}
              {title && <h2 className="text-2xl font-bold">{title}</h2>}
            </div>
            {description && (
              <p className="text-muted-foreground">{description}</p>
            )}
          </div>
        )}

        {showValidationSummary && Object.keys(errors).length > 0 && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-destructive mb-2">Please fix the following errors:</h3>
            <ul className="text-sm text-destructive space-y-1">
              {Object.entries(errors).map(([key, error]) => (
                <li key={key}>• {error}</li>
              ))}
            </ul>
          </div>
        )}

        {tabs.length > 0 ? (
          <Tabs defaultValue={tabs[0].value} className="space-y-6">
            <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
              {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="flex items-center gap-2">
                  {tab.icon && <tab.icon className="h-4 w-4" />}
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {tabs.map((tab) => (
              <TabsContent key={tab.value} value={tab.value} className={spacingClasses[spacing]}>
                {tab.sections.map((section) => (
                  <Card key={section.id}>
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        {section.icon && <section.icon className="h-5 w-5 text-primary" />}
                        <div>
                          <CardTitle>{section.title}</CardTitle>
                          {section.description && <CardDescription>{section.description}</CardDescription>}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className={spacingClasses[spacing]}>
                      {section.fields.map(renderField)}
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
            ))}
          </Tabs>
        ) : sections.length > 0 ? (
          <div className={spacingClasses[spacing]}>
            {sections.map((section) => (
              <Card key={section.id}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    {section.icon && <section.icon className="h-5 w-5 text-primary" />}
                    <div>
                      <CardTitle>{section.title}</CardTitle>
                      {section.description && <CardDescription>{section.description}</CardDescription>}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className={spacingClasses[spacing]}>
                  {section.fields.map(renderField)}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className={`${layout === 'grid' ? `grid ${gridClasses[columns]} gap-4` : spacingClasses[spacing]}`}>
            {fields.map(renderField)}
          </div>
        )}

        {(actions.length > 0 || showDefaultActions) && renderActions()}
      </div>
    );
  };

  if (isModal) {
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {title && (
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {icon && React.createElement(icon, { className: "h-5 w-5" })}
                {title}
              </DialogTitle>
              {description && <DialogDescription>{description}</DialogDescription>}
            </DialogHeader>
          )}
          {renderContent()}
        </DialogContent>
      </Dialog>
    );
  }

  return <Card className={className}><CardContent className="p-6">{renderContent()}</CardContent></Card>;
};

export default UnifiedForm;