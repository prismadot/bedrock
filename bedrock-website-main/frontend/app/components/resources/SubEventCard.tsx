import Image from 'next/image'
import { CalendarIcon, ClockIcon, MapPinIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import { formatDate } from '@/lib/utils'
import { Heading, HeadingSizeTypes } from '@/app/partials/heading'
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text'
import { Label } from '@/app/partials/label'
import { Button, ButtonType } from '@/app/partials/button'

interface SubEventCardProps {
  subEvent: any
  parentSlug: string
}

export function SubEventCard({ subEvent, parentSlug }: SubEventCardProps) {
  const isUpcoming = subEvent.eventDate && new Date(subEvent.eventDate) > new Date()
  const hasGatedContent = subEvent.isGated && subEvent.gatedForm

  return (
    <div className="rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200">
      {/* Cover Image */}
      {subEvent.coverImage?.asset?.url && (
        <div className="relative h-48 w-full">
          <Image
            src={subEvent.coverImage.asset.url}
            alt={subEvent.coverImage.alt || subEvent.title || 'Event image'}
            fill
            className="object-cover"
          />
          {hasGatedContent && (
            <Text as={TextTagTypes.SPAN} size={TextSizeTypes.XSMALL_BODY} className="absolute top-3 right-3 px-2 py-1 rounded" animationPreset="text.fadeIn">
              🔒 Gated
            </Text>
          )}
        </div>
      )}

      <div className="p-6">
        {/* Event Type Badge */}
        {subEvent.eventType && (
          <Label className="mb-3">
            {subEvent.eventType?.charAt(0)?.toUpperCase() + subEvent.eventType?.slice(1)?.replace('-', ' ') || 'Event'}
          </Label>
        )}

        {/* Title */}
        <Heading size={HeadingSizeTypes.H3} className="mb-2 line-clamp-2" animationPreset="text.slideUp">
          {subEvent.title}
        </Heading>

        {/* Description */}
        {subEvent.excerpt && (
          <Text size={TextSizeTypes.BODY} className="mb-4 line-clamp-3" animationPreset="text.fadeIn">
            {subEvent.excerpt}
          </Text>
        )}

        {/* Event Details */}
        <div className="space-y-2 mb-4">
          {subEvent.eventDate && (
            <div className="flex items-center text-sm">
              <CalendarIcon className="w-4 h-4 mr-2 flex-shrink-0" />
              <span><strong>Start:</strong> {formatDate(subEvent.eventDate, true)}</span>
              {isUpcoming && (
                <Text as={TextTagTypes.SPAN} size={TextSizeTypes.XSMALL_BODY} className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800" animationPreset="text.fadeIn">
                  Upcoming
                </Text>
              )}
            </div>
          )}

          {subEvent.endDate && (
            <div className="flex items-center text-sm">
              <CalendarIcon className="w-4 h-4 mr-2 flex-shrink-0" />
              <span><strong>End:</strong> {formatDate(subEvent.endDate, true)}</span>
            </div>
          )}

          {subEvent.location?.venue && (
            <div className="flex items-center text-sm">
              <MapPinIcon className="w-4 h-4 mr-2 flex-shrink-0" />
              <span>{subEvent.location.venue}</span>
            </div>
          )}

          {subEvent.speakers && subEvent.speakers.length > 0 && (
            <div className="flex items-center text-sm">
              <UserGroupIcon className="w-4 h-4 mr-2 flex-shrink-0" />
              <span>
                {subEvent.speakers.length === 1
                  ? `${subEvent.speakers[0]?.firstName} ${subEvent.speakers[0]?.lastName}`
                  : `${subEvent.speakers.length} speakers`}
              </span>
            </div>
          )}

          {subEvent.agenda && subEvent.agenda.length > 0 && (
            <div className="flex items-center text-sm">
              <ClockIcon className="w-4 h-4 mr-2 flex-shrink-0" />
              <span>{subEvent.agenda.length} session{subEvent.agenda.length !== 1 ? 's' : ''}</span>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-between">
          <Button href={`/resources/${parentSlug}/${subEvent.slug}`}
            as={ButtonType.LINK}
            animationPreset="button.lift">
            {hasGatedContent ? 'Register to View' : 'View Details'}
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Button>

          {!isUpcoming && (
            <Text as={TextTagTypes.SPAN} size={TextSizeTypes.XSMALL_BODY} className="" animationPreset="text.fadeIn">Past Event</Text>
          )}
        </div>
      </div>
    </div>
  )
}