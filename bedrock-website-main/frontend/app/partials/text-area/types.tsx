import { InputSizes, LabelPositions } from "@/app/partials/text-input";

export interface TextAreaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  error?: string;
  id: string;
  isDisabled?: boolean;
  label: string;
  labelPosition?: LabelPositions;
  size?: InputSizes;
  rows?: number;
}