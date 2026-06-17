'use client';

import { useState } from 'react';
import { useGatedAccess } from '@/app/hooks/use-gated-access';
import { Container, ContainerSizeTypes } from '@/app/partials/container';
import { Heading, HeadingTagTypes, HeadingSizeTypes } from '@/app/partials/heading';
import { Text, TextSizeTypes } from '@/app/partials/text';
import { Button, ButtonColor, ButtonType } from '@/app/partials/button';
import { TextInput, InputTypes, LabelPositions } from '@/app/partials/text-input';
import { TextArea } from '@/app/partials/text-area';

interface GatedContentProps {
  children: React.ReactNode;
  form: any;
  resourceId: string;
  onSuccess?: () => void;
}

export function GatedContent({
  children,
  form,
  resourceId,
  onSuccess,
}: GatedContentProps) {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const {
    hasAccess,
    isLoading,
    isSubmitting,
    error,
    successMessage,
    submitForm,
  } = useGatedAccess(resourceId, true, { onSuccess });

  // Don't render until loaded to avoid hydration issues
  if (isLoading) {
    return null;
  }

  // If user has access, show the content
  if (hasAccess) {
    return <>{children}</>;
  }

  const handleInputChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitForm(formData, form);
  };

  // Show the gate form
  return (
    <Container size={ContainerSizeTypes.SMALL} className="border border-gray-200 p-8 bg-white">
      <div className="mb-8">
        <Heading
          as={HeadingTagTypes.H2}
          size={HeadingSizeTypes.H3}
          className="mb-4"
        >
          {form.title || 'Get Access to This Content'}
        </Heading>
        <Text size={TextSizeTypes.BODY} className="">
          {form.description || 'Please fill out the form below to access this resource.'}
        </Text>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <Text size={TextSizeTypes.BODY} className="text-red-800">
            {error}
          </Text>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <Text size={TextSizeTypes.BODY} className="text-green-800">
            {successMessage}
          </Text>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {form.fields?.map((field: any) => {
          if (field.fieldType === 'textarea') {
            return (
              <TextArea
                key={field.name}
                id={field.name}
                label={field.label}
                placeholder={field.placeholder}
                required={field.required}
                labelPosition={LabelPositions.TOP}
                onChange={(e) => handleInputChange(field.name, e.target.value)}
                rows={field.rows || 4}
              />
            );
          }

          const inputType = field.fieldType === 'email'
            ? InputTypes.EMAIL
            : field.fieldType === 'tel'
              ? InputTypes.TEL
              : InputTypes.TEXT;

          return (
            <TextInput
              key={field.name}
              id={field.name}
              label={field.label}
              placeholder={field.placeholder}
              type={inputType}
              required={field.required}
              labelPosition={LabelPositions.TOP}
              onChange={(e) => handleInputChange(field.name, e.target.value)}
            />
          );
        })}

        <Button type={ButtonType.SUBMIT}
          color={ButtonColor.PRIMARY}
          disabled={isSubmitting}
          className="w-full"
          animationPreset="button.lift">
          {isSubmitting ? 'Submitting...' : 'Get Access'}
        </Button>
      </form>
    </Container>
  );
}