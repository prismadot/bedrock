import { useState, useCallback, useRef, useEffect } from "react";
import { API_ENDPOINTS } from "@/app/lib/api-endpoints";

export enum SubmissionStatus {
  IDLE = "IDLE",
  SUBMITTING = "SUBMITTING",
  SUCCESS = "SUCCESS",
  ERROR = "ERROR",
}

interface UseHubspotFormResult<T> {
  submitForm: (
    formId: string,
    fieldsData: T,
    consentFieldName?: string,
    consentText?: string,
    captchaToken?: string
  ) => Promise<void>;
  status: SubmissionStatus;
  error: Error | null;
  resetStatus: () => void;
}

const convertToFormData = (data: Record<string, any>) => {
  return Object.entries(data)
    .filter(([key, value]) => {
      // Skip null, undefined, and empty values
      if (value === null || value === undefined || value === '') {
        return false;
      }
      return true;
    })
    .map(([key, value]) => {
      let fieldValue: string;
      
      if (value instanceof FileList) {
        // Convert FileList to filename(s) - will be replaced with signed URLs later
        const filenames = Array.from(value).map(file => file.name);
        fieldValue = filenames.join("; ");
        console.info(`📎 Converting FileList field "${key}" to filename(s): ${fieldValue}`);
      } else if (value instanceof File) {
        // Convert File to filename - will be replaced with signed URL later
        fieldValue = value.name;
        console.info(`📎 Converting File field "${key}" to filename: ${fieldValue}`);
      } else {
        // Handle regular values
        fieldValue = Array.isArray(value) ? value.join(";") : String(value);
      }
      
      return {
        name: key,
        value: fieldValue,
      };
    });
};

// Helper function to upload files and get signed URLs
const uploadFilesAndGetSignedUrls = async (fieldsData: Record<string, any>) => {
  // Check if we have any files to upload
  const hasFiles = Object.values(fieldsData).some(value => 
    value instanceof FileList || value instanceof File
  );
  
  if (!hasFiles) {
    return fieldsData; // No files, return original data
  }
  
  console.info("📁 Files detected, uploading to HubSpot...");
  
  try {
    // Create FormData with files
    const uploadFormData = new FormData();
    
    Object.entries(fieldsData).forEach(([key, value]) => {
      if (value instanceof FileList) {
        // Add each file from FileList
        Array.from(value).forEach((file) => {
          uploadFormData.append(key, file);
        });
      } else if (value instanceof File) {
        uploadFormData.append(key, value);
      }
    });
    
    // Upload files to get signed URLs
    const uploadResponse = await fetch('/api/upload-file', {
      method: 'POST',
      body: uploadFormData,
    });
    
    if (!uploadResponse.ok) {
      throw new Error(`Upload failed: ${uploadResponse.status}`);
    }
    
    const uploadResult = await uploadResponse.json();
    
    if (!uploadResult.success) {
      throw new Error(uploadResult.details || 'Upload failed');
    }
    
    // Replace file values with signed URLs
    const updatedFieldsData = { ...fieldsData };
    
    uploadResult.files.forEach((uploadedFile: any) => {
      console.info(`🔗 Replacing field "${uploadedFile.fieldName}" with signed URL`);
      updatedFieldsData[uploadedFile.fieldName] = uploadedFile.signedUrl;
    });
    
    console.info("✅ File upload and URL replacement complete");
    return updatedFieldsData;
    
  } catch (error) {
    console.error("❌ File upload failed, falling back to filenames", error);
    // Fallback: convert files to filenames (current behavior)
    const fallbackData = { ...fieldsData };
    
    Object.entries(fallbackData).forEach(([key, value]) => {
      if (value instanceof FileList) {
        const filenames = Array.from(value).map(file => file.name);
        fallbackData[key] = filenames.join("; ");
      } else if (value instanceof File) {
        fallbackData[key] = value.name;
      }
    });
    
    return fallbackData;
  }
};

export const useHubspotForm = <
  T extends Record<string, any>,
>(): UseHubspotFormResult<T> => {
  const [status, setStatus] = useState<SubmissionStatus>(SubmissionStatus.IDLE);
  const [error, setError] = useState<Error | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetStatus = useCallback(() => {
    setStatus(SubmissionStatus.IDLE);
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const submitForm = useCallback(
    async (
      formId: string,
      fieldsData: T,
      consentFieldName?: string,
      consentText?: string,
      captchaToken?: string
    ) => {
      setStatus(SubmissionStatus.SUBMITTING);
      setError(null);

      try {
        // Step 1: Upload files and get signed URLs first
        const processedFieldsData = await uploadFilesAndGetSignedUrls(fieldsData);

        // Get HubSpot tracking cookie
        const getHubSpotToken = () => {
          if (typeof document === "undefined") return undefined;

          // Try different HubSpot cookie names
          const cookieNames = ["hubspotutk", "__hstc", "__hssc", "__hsfp"];

          for (const cookieName of cookieNames) {
            const cookie = document.cookie
              .split(";")
              .find((c) => c.trim().startsWith(`${cookieName}=`));
            if (cookie) {
              const value = cookie.split("=")[1];
              // console.log(`Found HubSpot cookie ${cookieName}:`, value);
              return value;
            }
          }

          return undefined;
        };

        // Capture page context
        const pageContext =
          typeof window !== "undefined"
            ? {
                pageUri: window.location.href,
                pageName: document.title,
                hutk: getHubSpotToken(),
              }
            : {};

        // Step 2: Submit form with processed data (files replaced with signed URLs)
        const jsonData = {
          formId,
          fields: convertToFormData(processedFieldsData),
          context: pageContext,
          consentText: consentText,
          captchaToken: captchaToken,
        };
        
        const body = JSON.stringify(jsonData);
        const headers: Record<string, string> = {
          "Content-Type": "application/json"
        };

        const response = await fetch(API_ENDPOINTS.HUBSPOT_SUBMIT, {
          method: "POST",
          headers,
          body,
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Error response:", errorData);

          // Use the user-friendly error message from the API
          const errorMessage = errorData?.error || "Form submission failed. Please try again.";
          throw new Error(errorMessage);
        }

        setStatus(SubmissionStatus.SUCCESS);

        timeoutRef.current = setTimeout(() => {
          setStatus(SubmissionStatus.IDLE);
        }, 5000);
      } catch (err) {
        console.error("Form submission error:", err);
        setStatus(SubmissionStatus.ERROR);
        setError(
          err instanceof Error ? err : new Error("An unknown error occurred")
        );
      }
    },
    []
  );

  return { submitForm, status, error, resetStatus };
};
