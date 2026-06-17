'use client';

import React, { useEffect, useRef } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import {
  Button,
  ButtonSize,
  ButtonType,
  ButtonColor,
} from '@/app/partials/button';
import { Container } from '@/app/partials/container';
import {
  Heading,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Section } from '@/app/partials/section';
import { Text, TextColorTypes, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { useHubspotForm, SubmissionStatus } from '@/app/hooks/use-hubspot-form';
import { PortableText } from '@/app/components/content/portable-text';
import { FormComponentProps, FormBlockProps, FormFieldConfig } from './types';
import { FieldMapper } from './field-mapper';
import { Grid } from '@/app/partials/grid';
import { Checkbox, CheckboxSizes } from '@/app/partials/checkbox';
import { useEntranceAnimation } from '@/app/lib/animations';

// Helper function to extract plain text from portable text
const extractPlainText = (portableText: any[]): string => {
  return portableText
    ?.map(block =>
      block?.children
        ?.map((child: any) => child?.text || '')
        .join(' ')
    )
    .join(' ') || '';
};

export function Form({ block }: FormBlockProps) {
  return (
    <FormComponent
      heading={block.heading}
      description={block.description}
      content={block.content}
      layout={block.layout}
      formReference={block.formReference}
    />
  );
}

export default function FormComponent({
  heading,
  description,
  content,
  layout = 'side-by-side',
  formReference,
  className,
  contained = false,
  showLabels = true,
}: FormComponentProps) {
  // Always call hooks at the top level, before any early returns
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<Record<string, any>>();
  const { submitForm, status, error, resetStatus } =
    useHubspotForm<Record<string, any>>();

  // reCAPTCHA v3 hook
  const { executeRecaptcha } = useGoogleReCaptcha();

  // Animation hooks
  const contentAnimation = useEntranceAnimation('text.slideIn');
  const formAnimation = useEntranceAnimation('text.slideUp', { delay: 0.2 });

  useEffect(() => {
    if (status === SubmissionStatus.SUCCESS) {
      reset();
      const timer = setTimeout(() => {
        resetStatus();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [status, reset, resetStatus]);

  useEffect(() => {
    return () => resetStatus();
  }, [resetStatus]);

  // Early return after all hooks have been called
  if (!formReference) {
    return null;
  }

  const { fields, hubspotFormId, footer, consentField, enableCaptcha, webhookUrl } = formReference;

  // Footer is now always an array (block content), no need for legacy string handling
  const footerContent = footer;


  const onSubmit: SubmitHandler<Record<string, any>> = async (data) => {

    const consentFieldName = consentField ? consentField.hubspotFieldName : undefined;
    const consentText = consentField?.content ? extractPlainText(consentField.content) : '';

    let processedData = { ...data };
    if (consentField && data.LEGAL_CONSENT && typeof data.LEGAL_CONSENT === 'object') {
      // Extract the actual consent value from the nested object
      const consentKey = consentField.hubspotFieldName.replace('LEGAL_CONSENT.', '');
      const consentValue = data.LEGAL_CONSENT[consentKey];

      // Remove the nested LEGAL_CONSENT object and add the correct field
      delete processedData.LEGAL_CONSENT;
      processedData[consentField.hubspotFieldName] = consentValue;

    }

    if (webhookUrl) {
      void fetch(webhookUrl, {
        method: 'POST',
        body: JSON.stringify(processedData),
      });
    }

    // Get reCAPTCHA v3 token if enabled
    let captchaToken: string | undefined;
    if (enableCaptcha && executeRecaptcha) {
      try {
        captchaToken = await executeRecaptcha('form_submit');
      } catch (error) {
        console.error('reCAPTCHA execution failed:', error);
      }
    }

    await submitForm(hubspotFormId, processedData, consentFieldName, consentText, captchaToken);
  };

  const renderContent = () => (
    <m.div
      ref={contentAnimation.ref}
      {...contentAnimation.bind}
      className='pr-6'
    >
      <Heading
        size={HeadingSizeTypes.H3}
        as={HeadingTagTypes.H3}
        className='mb-6'
        animationPreset="text.slideUp"
      >
        {heading}
      </Heading>
      {description && (
        <Heading
          size={HeadingSizeTypes.H6}
          as={HeadingTagTypes.H6}
          className='mb-8'
          animationPreset="text.fadeIn"
        >
          {description}
        </Heading>
      )}
      {content && content.length > 0 && (
        <m.div
          className='max-w-none'
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <PortableText value={content} theme="dark" />
        </m.div>
      )}
    </m.div>
  );
  const columns: number = fields.length > 3 ? 2 : 1;

  const renderForm = () => (
    <m.div
      ref={formAnimation.ref}
      {...formAnimation.bind}
      className='w-1/1'
    >
      <AnimatePresence mode="wait">
        {status === SubmissionStatus.SUCCESS && (
          <m.div
            key="success"
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className='text-brand-tertiary bg-semantic-success px-4 py-3 relative mb-4'
            role='alert'
          >
            <Text as={TextTagTypes.SPAN} className='block sm:inline'>
              Thank you. A data security specialist will contact you shortly.
            </Text>
          </m.div>
        )}
        {status === SubmissionStatus.ERROR && (
          <m.div
            key="error"
            initial={{ opacity: 0, x: -10 }}
            animate={{
              opacity: 1,
              x: [0, -5, 5, -5, 5, 0], // Shake animation
            }}
            exit={{ opacity: 0, x: -10 }}
            transition={{
              opacity: { duration: 0.3 },
              x: { duration: 0.6, ease: "easeOut" }
            }}
            className='text-brand-tertiary bg-semantic-error px-4 py-3 relative mb-4'
            role='alert'
          >
            <Text as={TextTagTypes.SPAN} className='block sm:inline'>
              {' '}
              {error?.message || 'An error occurred while submitting the form.'}
            </Text>
            <m.button
              onClick={resetStatus}
              className='absolute top-0 bottom-0 right-0 px-4 py-3'
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <span className='sr-only'>Close</span>
              <svg
                className='fill-current h-6 w-6 text-semantic-error'
                role='button'
                xmlns='http://www.w3.org/2000/svg'
                viewBox='0 0 20 20'
              >
                <title>Close</title>
                <path d='M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z' />
              </svg>
            </m.button>
          </m.div>
        )}
      </AnimatePresence>
      <m.form
        onSubmit={handleSubmit(onSubmit)}
        className='space-y-4 bg-neutral-0 text-neutral-500 p-6'
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <Grid cols={{ tablet: columns, desktop: columns }} className="gap-y-4">
          {fields.map((field, index) => (
            <m.div
              key={`${field.name}-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: 0.1 * index,
                ease: [0.25, 0.46, 0.45, 0.94]
              }}
            >
              <FieldMapper
                field={field}
                register={register}
                errors={errors}
                showLabels={showLabels}
              />
            </m.div>
          ))}
        </Grid>

        {/* Consent Checkbox */}
        {consentField && (() => {
          return (
            <m.div
              className="mt-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: 0.1 * fields.length + 0.2,
                ease: [0.25, 0.46, 0.45, 0.94]
              }}
            >
              <Checkbox
                id="consent-checkbox"
                size={CheckboxSizes.MD}
                error={errors[consentField.hubspotFieldName]?.message as string}
                label={
                  <div className="prose prose-sm max-w-none">
                    <PortableText value={consentField.content} />
                  </div>
                }
                {...register(consentField.hubspotFieldName, {
                  required: consentField.required
                    ? 'You must agree to the terms to continue'
                    : false,
                })}
              />
            </m.div>
          );
        })()}

        {/* reCAPTCHA v3 is invisible - no widget needed */}

        <m.div
          className='flex flex-col items-start'
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.3,
            delay: 0.1 * fields.length + 0.4,
            ease: [0.25, 0.46, 0.45, 0.94]
          }}
        >
          {footerContent && footerContent.length > 0 && (
            <m.div
              className='mb-4 prose prose-sm max-w-none text-gray-600 [&_a]:text-blue-600 [&_a]:underline [&_a]:hover:text-blue-800'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.1 * fields.length + 0.5 }}
            >
              <PortableText value={footerContent} />
            </m.div>
          )}

          <m.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.3,
              delay: 0.1 * fields.length + 0.6,
              ease: [0.25, 0.46, 0.45, 0.94]
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              type={ButtonType.SUBMIT}
              size={ButtonSize.LG}
              color={ButtonColor.PRIMARY}
              className='min-w-32 mt-6'
              disabled={status === SubmissionStatus.SUBMITTING}
              animationPreset={status === SubmissionStatus.SUBMITTING ? "button.none" : "button.lift"}
            >
              {status === SubmissionStatus.SUBMITTING
                ? 'Submitting...'
                : 'Submit'}
            </Button>
          </m.div>
        </m.div>
      </m.form>
    </m.div>
  );

  // Minimal layout for footer/inline use
  if (layout === 'minimal') {
    return (
      <m.div
        className={className}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className='space-y-4'>
          {heading && (
            <Heading
              size={HeadingSizeTypes.H6}
              as={HeadingTagTypes.H3}
              className=''
              animationPreset="text.fadeIn"
            >
              {heading}
            </Heading>
          )}
          <AnimatePresence mode="wait">
            {status === SubmissionStatus.SUCCESS && (
              <m.div
                key="minimal-success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className='bg-green-100 text-semantic-success px-3 py-2 rounded text-sm'
                role='alert'
              >
                <strong className='font-bold'>Success!</strong>
                <span className='block sm:inline'>
                  {' '}
                  Your form has been submitted successfully.
                </span>
              </m.div>
            )}
            {status === SubmissionStatus.ERROR && (
              <m.div
                key="minimal-error"
                initial={{ opacity: 0, x: -10 }}
                animate={{
                  opacity: 1,
                  x: [0, -5, 5, -5, 5, 0]
                }}
                exit={{ opacity: 0, x: -10 }}
                transition={{
                  opacity: { duration: 0.3 },
                  x: { duration: 0.6, ease: "easeOut" }
                }}
                className='bg-red-100 text-semantic-error px-3 py-2 rounded text-sm'
                role='alert'
              >
                <strong className='font-bold'>Error!</strong>
                <span className='block sm:inline'>
                  {' '}
                  {error?.message ||
                    'An error occurred while submitting the form.'}
                </span>
              </m.div>
            )}
          </AnimatePresence>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-3'>
            {fields.map((field, index) => (
              <FieldMapper
                key={`${field.name}-${index}`}
                field={field}
                register={register}
                errors={errors}
              />
            ))}

            {/* Consent Checkbox - Minimal Layout */}
            {consentField && (() => {
              return (
                <Checkbox
                  id="consent-checkbox-minimal"
                  size={CheckboxSizes.MD}
                  error={errors[consentField.hubspotFieldName]?.message as string}
                  label={
                    <div className="prose prose-xs max-w-none">
                      <PortableText value={consentField.content} />
                    </div>
                  }
                  {...register(consentField.hubspotFieldName, {
                    required: consentField.required
                      ? 'You must agree to the terms to continue'
                      : false,
                  })}
                />
              );
            })()}

            {/* reCAPTCHA v3 is invisible - no widget needed */}

            {footerContent && footerContent.length > 0 && (
              <div className='prose prose-xs max-w-none text-gray-600 mt-3 [&_a]:text-blue-600 [&_a]:underline [&_a]:hover:text-blue-800'>
                <PortableText value={footerContent} />
              </div>
            )}

            <Button type={ButtonType.SUBMIT}
              size={ButtonSize.MD}
              color={ButtonColor.PRIMARY}
              className='w-full'
              disabled={status === SubmissionStatus.SUBMITTING}
              animationPreset="button.lift">
              {status === SubmissionStatus.SUBMITTING
                ? 'Submitting...'
                : 'Submit'}
            </Button>
          </form>
        </div>
      </m.div>
    );
  }

  // Detect if there's content to show
  const hasContent = heading || description || (content && content.length > 0);

  const formLayout = (
    <div
      className={`flex flex-col gap-6 ${layout === 'side-by-side' && hasContent ? 'lg:grid lg:grid-cols-2 lg:gap-8 lg:items-start' : ''}`}
    >
      {hasContent && renderContent()}
      {renderForm()}
    </div>
  );

  // If contained is true, don't render Section/Container wrappers
  if (contained) {
    return <div className={className}>{formLayout}</div>;
  }

  // Default behavior with Section/Container
  return (
    <Section className={className}>
      <Container>
        {formLayout}
      </Container>
    </Section>
  );
}

