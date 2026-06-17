import { Image } from "next-sanity/image";

import { urlForImage } from "@/sanity/lib/utils";
import { Text, TextSizeTypes } from "@/app/partials/text";

type Props = {
  person: {
    firstName: string | null;
    lastName: string | null;
    title?: string | null;
    picture?: any;
  };
  small?: boolean;
};

export const Avatar: React.FC<Props> = ({ person, small = false }) => {
  const { firstName, lastName, title, picture } = person;

  return (
    <div className="flex items-center font-mono">
      {picture?.asset?._ref ? (
        <div className={`${small ? "h-6 w-6 mr-2" : "h-9 w-9 mr-4"}`}>
          <Image
            alt={picture?.alt || ""}
            className="h-full rounded-full object-cover"
            height={small ? 32 : 48}
            width={small ? 32 : 48}
            src={
              urlForImage(picture)
                ?.height(small ? 64 : 96)
                .width(small ? 64 : 96)
                .fit("crop")
                .url() as string
            }
          />
        </div>
      ) : (
        <div className="mr-1">By </div>
      )}
      <div className="space-y-1">
        {firstName && lastName && (
          <Text size={TextSizeTypes.SMALL_BODY} className="font-bold">
            {firstName} {lastName}
          </Text>
        )}
        <Text size={TextSizeTypes.XSMALL_BODY}>
          {title}
        </Text>
      </div>
    </div>
  );
}