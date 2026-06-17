import { NextRequest, NextResponse } from "next/server";

const logger = {
  info: (message: string, data?: any) =>
    console.log(`ℹ️ ${message}`, data || ""),
  error: (message: string, data?: any) =>
    console.error(`❌ ${message}`, data || ""),
  warn: (message: string, data?: any) =>
    console.warn(`⚠️ ${message}`, data || ""),
};

// Environment validation
const requiredEnvVars = {
  HUBSPOT_TOKEN: process.env.HUBSPOT_TOKEN,
} as const;

for (const [key, value] of Object.entries(requiredEnvVars)) {
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const hubSpotToken = requiredEnvVars.HUBSPOT_TOKEN;

export async function POST(request: NextRequest) {
  try {
    logger.info("🚀 File Upload API: Received file upload request");

    // First, let's verify what scopes this token actually has
    logger.info("🔍 Step 0: Checking token scopes and permissions");

    try {
      const scopeCheckResponse = await fetch(
        "https://api.hubapi.com/oauth/v1/access-tokens/" + hubSpotToken,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${hubSpotToken}`,
          },
        }
      );

      if (scopeCheckResponse.ok) {
        const scopeData = await scopeCheckResponse.json();
        logger.info("✅ Token scope verification successful", {
          scopes: scopeData.scopes,
          token: scopeData.token?.substring(0, 15) + "...",
          hubId: scopeData.hub_id,
          appId: scopeData.app_id,
          hasFilesScope: scopeData.scopes?.includes("files"),
          hasFormsScope: scopeData.scopes?.includes("forms"),
        });
      } else {
        const errorText = await scopeCheckResponse.text();
        logger.warn("⚠️ Could not verify token scopes", {
          status: scopeCheckResponse.status,
          error: errorText,
        });
      }
    } catch (scopeError) {
      logger.warn("⚠️ Scope check failed", scopeError);
    }

    const formData = await request.formData();
    const uploadedFiles: {
      fieldName: string;
      signedUrl: string;
      filename: string;
    }[] = [];

    // Process each file in the FormData
    for (const [fieldName, file] of formData.entries()) {
      if (!(file instanceof File)) {
        continue; // Skip non-file fields
      }

      logger.info(
        `📁 Starting upload for file: ${file.name} (${file.size} bytes)`
      );

      try {
        // Step 1: Upload file to HubSpot Files API
        logger.info(`🔧 Step 1: Preparing file upload to HubSpot Files API`);
        const videoExtensions = ["mp4", "mov", "mpeg4","avi", "m4v"];
        const isVideo = videoExtensions.some(ext =>
          file.name.toLowerCase().endsWith(`.${ext}`)
        );
        const uploadFormData = new FormData();
        uploadFormData.append("file", file);
        const options = {
          access: isVideo ? "PUBLIC_INDEXABLE" : "PRIVATE", // Private files can get signed URLs, Video files need to be public for preview availability
          overwrite: false,
          duplicateValidationStrategy: "NONE",
          duplicateValidationScope: "ENTIRE_PORTAL",
        };
        uploadFormData.append("options", JSON.stringify(options));
        uploadFormData.append("folderPath", "/form-uploads");

        logger.info(`📤 Making request to HubSpot Files API`, {
          url: "https://api.hubapi.com/files/v3/files",
          method: "POST",
          fileName: file.name,
          fileSize: file.size,
          options: options,
          authToken: hubSpotToken?.substring(0, 15) + "...", // Log partial token for verification
        });

        const uploadResponse = await fetch(
          "https://api.hubapi.com/files/v3/files",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${hubSpotToken}`,
            },
            body: uploadFormData,
          }
        );

        logger.info(`📥 Received upload response`, {
          status: uploadResponse.status,
          statusText: uploadResponse.statusText,
          headers: Object.fromEntries(uploadResponse.headers.entries()),
        });

        if (!uploadResponse.ok) {
          const errorText = await uploadResponse.text();

          // Parse error to extract missing scopes
          let missingScopes = [];
          try {
            const errorJson = JSON.parse(errorText);
            if (
              errorJson.errors &&
              errorJson.errors[0] &&
              errorJson.errors[0].context &&
              errorJson.errors[0].context.requiredGranularScopes
            ) {
              missingScopes =
                errorJson.errors[0].context.requiredGranularScopes;
            }
          } catch (e) {
            // Error parsing is optional
          }

          logger.error(`❌ HubSpot file upload failed`, {
            fileName: file.name,
            status: uploadResponse.status,
            statusText: uploadResponse.statusText,
            errorResponse: errorText,
            missingScopes: missingScopes,
            requestUrl: "https://api.hubapi.com/files/v3/files",
            suggestion:
              missingScopes.length > 0
                ? `You need to add these scopes to your HubSpot app: ${missingScopes.join(", ")}`
                : "Check your HubSpot app permissions",
          });
          throw new Error(
            `HubSpot upload failed: ${uploadResponse.status} - ${errorText}`
          );
        }

        const uploadResult = await uploadResponse.json();
        logger.info(`✅ File uploaded successfully to HubSpot`, {
          fileId: uploadResult.id,
          fileName: uploadResult.name,
          fileUrl: uploadResult.url,
          access: uploadResult.access,
          fullResponse: uploadResult,
        });

        // Step 2: Get signed URL for the uploaded file
        logger.info(`🔧 Step 2: Getting signed URL for uploaded file`);

        const signedUrlEndpoint = `https://api.hubapi.com/files/v3/files/${uploadResult.id}/signed-url?expirationSeconds=3600`;
        logger.info(`📤 Making request to HubSpot Signed URL API`, {
          url: signedUrlEndpoint,
          method: "GET",
          fileId: uploadResult.id,
          expirationSeconds: 3600,
        });

        const signedUrlResponse = await fetch(signedUrlEndpoint, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${hubSpotToken}`,
          },
        });

        logger.info(`📥 Received signed URL response`, {
          status: signedUrlResponse.status,
          statusText: signedUrlResponse.statusText,
          headers: Object.fromEntries(signedUrlResponse.headers.entries()),
        });

        if (!signedUrlResponse.ok) {
          const errorText = await signedUrlResponse.text();
          logger.error(`❌ HubSpot signed URL request failed`, {
            fileName: file.name,
            fileId: uploadResult.id,
            status: signedUrlResponse.status,
            statusText: signedUrlResponse.statusText,
            errorResponse: errorText,
            requestUrl: signedUrlEndpoint,
          });
          throw new Error(
            `HubSpot signed URL failed: ${signedUrlResponse.status} - ${errorText}`
          );
        }

        const signedUrlResult = await signedUrlResponse.json();
        logger.info(`✅ Successfully got signed URL`, {
          fileName: file.name,
          fileId: uploadResult.id,
          signedUrl: signedUrlResult.url, // Log full URL for testing
          expiresAt: signedUrlResult.expiresAt,
          fullResponse: signedUrlResult,
        });

        if (uploadResult.access === "PUBLIC_INDEXABLE") {
          // Use public URL for videos (enables preview)
          uploadedFiles.push({
            fieldName,
            signedUrl: uploadResult.defaultHostingUrl,
            filename: file.name,
          });
        } else {
          // Use file ID for private files (maintains security)
          uploadedFiles.push({
            fieldName,
            signedUrl: uploadResult.id,
            filename: file.name,
          });
        }
      } catch (fileError) {
        logger.error(`❌ FAILED to process file ${file.name}`, {
          fileName: file.name,
          fieldName: fieldName,
          error:
            fileError instanceof Error ? fileError.message : String(fileError),
          errorStack: fileError instanceof Error ? fileError.stack : undefined,
          errorType:
            fileError instanceof Error
              ? fileError.constructor.name
              : typeof fileError,
        });

        // Continue with other files, don't fail entire request - use filename as fallback
        logger.warn(`⚠️ Using filename as fallback for field "${fieldName}"`);
        uploadedFiles.push({
          fieldName,
          signedUrl: file.name, // Fallback to filename
          filename: file.name,
        });
      }
    }

    logger.info(`📤 File upload complete`, {
      totalFiles: uploadedFiles.length,
      successful: uploadedFiles.filter((f) => f.signedUrl !== f.filename)
        .length,
    });

    return NextResponse.json({
      success: true,
      files: uploadedFiles,
    });
  } catch (error) {
    logger.error("File upload API error", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to upload files",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
