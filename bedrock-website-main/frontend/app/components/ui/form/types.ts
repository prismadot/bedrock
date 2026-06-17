export interface DropdownOption {
  label: string;
  value: string;
}

export interface FormFieldConfig {
  name: string;
  label?: string | null;
  placeholder?: string | null;
  fieldType: "text" | "email" | "tel" | "url" | "textarea" | "dropdown" | "radio" | "checkbox" | "file";
  required?: boolean | null;
  requiredMessage?: string | null;
  rows?: number | null;
  options?: DropdownOption[] | null;
  defaultValue?: string | null;
  orientation?: "horizontal" | "vertical" | null;
  description?: string | null;
  acceptedFileTypes?: string[] | null;
  maxFileSize?: number | null;
  allowMultiple?: boolean | null;
}

export interface ConsentFieldConfig {
  content: any[]; // Portable text array
  required?: boolean | null;
  hubspotFieldName: string;
}

export interface FormDocument {
  _id: string;
  title: string;
  slug: {
    current: string;
  };
  fields: FormFieldConfig[];
  footer?: any[]; // Portable text array
  enableConsent?: boolean | null;
  consentField?: ConsentFieldConfig | null;
  enableCaptcha?: boolean | null;
  hubspotFormId: string;
  webhookUrl?: string | null;
}

export interface FormComponent {
  formReference: FormDocument;
  heading?: string;
  description?: string;
  content?: any[];
  layout: "stacked" | "side-by-side" | "minimal";
}

export interface FormComponentProps {
  heading?: string;
  description?: string;
  content?: any[];
  layout?: "stacked" | "side-by-side" | "minimal";
  formReference?: FormDocument;
  className?: string;
  contained?: boolean; // If true, don't render Section/Container wrappers
  showLabels?: boolean; // If false, hide field labels
}

export type FormBlockProps = {
  block: FormComponent;
  index: number;
};
