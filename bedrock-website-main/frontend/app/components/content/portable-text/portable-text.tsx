/**
 * This component uses Portable Text to render a post body.
 *
 * You can learn more about Portable Text on:
 * https://www.sanity.io/docs/block-content
 * https://github.com/portabletext/react-portabletext
 * https://portabletext.org/
 *
 */

import {
  PortableText,
  type PortableTextComponents,
  type PortableTextBlock,
} from "next-sanity";
import Image from "next/image";
import { urlForImage } from "@/sanity/lib/utils";

import { ResolvedLink } from "@/app/components/shared/resolved-link";
import { Heading, HeadingSizeTypes } from "@/app/partials/heading";
import { Text, TextSizeTypes, TextTagTypes } from "@/app/partials/text";

export default function CustomPortableText({
  className,
  value,
  theme = 'light',
  size = TextSizeTypes.BODY,
  textColor: customTextColor,
}: {
  className?: string;
  value: PortableTextBlock[];
  theme?: 'light' | 'dark';
  size?: TextSizeTypes;
  textColor?: string;
}) {
  // Handle empty or invalid value
  if (!value || !Array.isArray(value) || value.length === 0) {
    return null;
  }

  // Theme-based text colors (can be overridden by customTextColor prop)
  const textColor = customTextColor || (theme === 'dark' ? 'text-neutral-100' : '');

  const components: PortableTextComponents = {
    block: {
      normal: ({ children }) => (
        <Text size={size} className={`mb-4 ${textColor}`} animationPreset="text.fadeIn">
          {children}
        </Text>
      ),
      h1: ({ children, value }) => (
        // Add an anchor to the h1
        <Heading size={HeadingSizeTypes.H1} className={`group relative ${textColor}`} animationPreset="text.slideUp">
          {children}
          <a
            href={`#${value?._key}`}
            className="absolute left-0 top-0 bottom-0 -ml-6 flex items-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
              />
            </svg>
          </a>
        </Heading>
      ),
      h2: ({ children, value }) => {
        // Add an anchor to the h2
        return (
          <Heading size={HeadingSizeTypes.H2} className={`group relative ${textColor}`} animationPreset="text.slideUp">
            {children}
            <a
              href={`#${value?._key}`}
              className="absolute left-0 top-0 bottom-0 -ml-6 flex items-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                />
              </svg>
            </a>
          </Heading>
        );
      },
      h3: ({ children }) => (
        <Heading size={HeadingSizeTypes.H3} className={`mt-6 mb-4 ${textColor}`} animationPreset="text.slideUp">
          {children}
        </Heading>
      ),
      h4: ({ children }) => (
        <Heading size={HeadingSizeTypes.H4} className={`mt-4 mb-2 ${textColor}`} animationPreset="text.slideUp">
          {children}
        </Heading>
      ),
      blockquote: ({ children }) => (
        <blockquote className={`border-l-4 border-brand pl-4 italic my-4 ${textColor}`}>
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => (
        <ul className={`list-disc mb-4 space-y-2 ${textColor}`}>
          {children}
        </ul>
      ),
      number: ({ children }) => (
        <Text as={TextTagTypes.OL} className={`list-decimal list-inside mb-4 space-y-2 ${textColor}`} animationPreset="text.fadeIn">
          {children}
        </Text>
      ),
    },
    listItem: {
      bullet: ({ children }) => (
        <Text as={TextTagTypes.LI} className={textColor} animationPreset="text.fadeIn">
          {children}
        </Text>
      ),
      number: ({ children }) => (
        <Text as={TextTagTypes.LI} className={textColor} animationPreset="text.fadeIn">
          {children}
        </Text>
      ),
    },
    marks: {
      link: ({ children, value: link }) => {
        return <ResolvedLink className={`${textColor}`} link={link}>{children}</ResolvedLink>;
      },
      strong: ({ children }) => (
        <strong className={`font-semibold ${textColor}`}>
          {children}
        </strong>
      ),
      em: ({ children }) => (
        <em className={`italic ${textColor}`}>
          {children}
        </em>
      ),
      code: ({ children }) => (
        <code className={`bg-gray-100 px-1 py-0.5 rounded text-sm font-mono ${theme === 'dark' ? 'bg-gray-800 text-neutral-100' : ''}`}>
          {children}
        </code>
      ),
    },
    types: {
      image: ({ value }) => {
        if (!value?.asset?._ref) {
          return null;
        }
        return (
          <div className="my-8">
            <Image
              src={urlForImage(value)?.url() || ""}
              alt={value.alt || ""}
              width={800}
              height={450}
              className="w-full rounded-lg"
            />
            {value.caption && (
              <Text size={TextSizeTypes.CAPTION} className={`mt-2 text-center ${textColor}`} animationPreset="text.fadeIn">
                {value.caption}
              </Text>
            )}
          </div>
        );
      },
      video: ({ value }) => {
        if (!value?.asset?._ref) {
          return null;
        }
        // For video files, we need to construct the URL from the asset reference
        // The URL pattern for Sanity files is: https://cdn.sanity.io/files/{projectId}/{dataset}/{fileId}.{extension}
        const ref = value.asset._ref;
        const [, id, extension] = ref.match(/^file-(.+)-(\w+)$/) || [];

        if (!id || !extension) {
          return null;
        }

        // You'll need to get these from your Sanity config
        const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
        const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
        const videoUrl = `https://cdn.sanity.io/files/${projectId}/${dataset}/${id}.${extension}`;

        return (
          <div className="my-8">
            <video
              controls
              className="w-full rounded-lg"
              src={videoUrl}
            >
              Your browser does not support the video tag.
            </video>
            {value.caption && (
              <Text size={TextSizeTypes.CAPTION} className={`mt-2 text-center ${textColor}`} animationPreset="text.fadeIn">
                {value.caption}
              </Text>
            )}
          </div>
        );
      },
      videoEmbed: ({ value }) => {
        if (!value?.url) {
          return null;
        }

        // Extract video ID and determine platform
        const getVideoEmbed = (url: string) => {
          // YouTube
          const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
          if (youtubeMatch) {
            return {
              platform: 'youtube',
              id: youtubeMatch[1],
              embedUrl: `https://www.youtube.com/embed/${youtubeMatch[1]}`
            };
          }

          // Vimeo
          const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
          if (vimeoMatch) {
            return {
              platform: 'vimeo',
              id: vimeoMatch[1],
              embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`
            };
          }

          return null;
        };

        const embedInfo = getVideoEmbed(value.url);

        if (!embedInfo) {
          return (
            <div className="my-8 p-4 bg-gray-100 rounded">
              <Text className={textColor} animationPreset="text.fadeIn">
                Video URL not supported. Please use YouTube or Vimeo URLs.
              </Text>
            </div>
          );
        }

        return (
          <div className="my-8">
            <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-lg">
              <iframe
                src={embedInfo.embedUrl}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              />
            </div>
            {value.caption && (
              <Text size={TextSizeTypes.CAPTION} className={`mt-2 text-center ${textColor}`} animationPreset="text.fadeIn">
                {value.caption}
              </Text>
            )}
          </div>
        );
      },
      table: ({ value }) => {
        if (!value?.rows || value.rows.length === 0) {
          return null;
        }

        const hasHeader = value.hasHeader ?? true;
        const rows = value.rows || [];

        // Separate header and body rows
        const headerRow = hasHeader && rows.length > 0 ? rows[0] : null;
        const bodyRows = hasHeader ? rows.slice(1) : rows;

        // Helper function to render cell content with portable text
        const renderCellContent = (content: any) => {
          if (!content || !Array.isArray(content)) {
            return null;
          }

          // Use a simplified portable text renderer for cell content
          const cellComponents: PortableTextComponents = {
            block: {
              normal: ({ children }) => <span>{children}</span>,
            },
            marks: {
              strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
              em: ({ children }) => <em className="italic">{children}</em>,
              code: ({ children }) => (
                <code className={`bg-gray-100 px-1 py-0.5 rounded text-sm font-mono ${theme === 'dark' ? 'bg-gray-800' : ''}`}>
                  {children}
                </code>
              ),
              link: ({ children, value }) => (
                <ResolvedLink link={value} className="text-brand hover:underline">
                  {children}
                </ResolvedLink>
              ),
            },
          };

          return <PortableText components={cellComponents} value={content} />;
        };

        return (
          <div className="my-8 overflow-x-auto not-prose">
            <table className={`min-w-full border-collapse ${theme === 'dark'
              ? 'border border-neutral-700'
              : 'border border-neutral-100'
              }`}>
              {value.caption && (
                <caption className={`text-sm mb-2 ${textColor}`}>
                  {value.caption}
                </caption>
              )}

              {headerRow && (
                <thead className={
                  theme === 'dark'
                    ? 'bg-neutral-700'
                    : 'bg-neutral-100'
                }>
                  <tr>
                    {headerRow.cells?.map((cell: any, cellIndex: number) => (
                      <th
                        key={cellIndex}
                        scope="col"
                        className={`!px-4 !py-3 text-left text-xs font-medium uppercase tracking-wider border ${theme === 'dark'
                          ? 'border-neutral-400 text-neutral-100'
                          : 'border-neutral-100 text-neutral-700'
                          }`}
                      >
                        {renderCellContent(cell.content)}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}

              <tbody>
                {bodyRows.map((row: any, rowIndex: number) => (
                  <tr
                    key={rowIndex}
                    className={
                      rowIndex % 2 === 0
                        ? theme === 'dark'
                          ? 'bg-brand-tertiary'
                          : 'bg-white'
                        : theme === 'dark'
                          ? 'bg-brand-tertiary/50'
                          : 'bg-neutral-50'
                    }
                  >
                    {row.cells?.map((cell: any, cellIndex: number) => (
                      <td
                        key={cellIndex}
                        className={`!px-4 !py-3 whitespace-normal text-sm border ${theme === 'dark'
                          ? 'border-neutral-400 text-neutral-100'
                          : 'border-neutral-100 text-neutral-700'
                          }`}
                      >
                        {renderCellContent(cell.content)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      },
    },
  };

  return (
    <div
      className={["prose prose-a:text-brand", className]
        .filter(Boolean)
        .join(" ")}
    >
      <PortableText components={components} value={value} />
    </div>
  );
}