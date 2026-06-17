'use client';

import { useGatedAccess } from '@/app/hooks/use-gated-access';
import { Button, ButtonColor, ButtonVariant, ButtonType } from '@/app/partials/button';

interface DownloadButtonProps {
  resource: any;
}

export function DownloadButton({ resource }: DownloadButtonProps) {
  const pdfUrl = (resource as any).downloadFile?.asset?.url;
  const { hasAccess } = useGatedAccess(resource._id, resource.isGated);

  // Don't show button if no PDF or no access (for gated content)
  if (!pdfUrl || (resource.isGated && !hasAccess)) {
    return null;
  }

  return (
    <div className="mt-8">
      <Button
        href={pdfUrl}
        as={ButtonType.LINK}
        color={ButtonColor.PRIMARY}
        variant={ButtonVariant.SOLID}
        download
        className=""
      >
        Download PDF
      </Button>
    </div>
  );
}