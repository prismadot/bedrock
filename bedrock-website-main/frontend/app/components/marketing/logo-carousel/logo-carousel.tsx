import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';


import {
  Heading,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Text, TextSizeTypes, TextColorTypes } from '@/app/partials/text';
import { Section } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { getSanityImageUrl } from '@/sanity/lib/utils';
import { LogoCarouselProps } from './types';


export function LogoCarousel({ block, index }: LogoCarouselProps) {
  const {
    heading = "Trusted by leading institutions and ground-breaking innovators",
    variant = 'default',
    logos = [],
    autoplay = true,
    autoplayDelay = 2500,
    loop = true,
  } = block;


  const swiperRef = useRef<any>(null);


  // Initialize Swiper with proper configuration
  useEffect(() => {
    if (swiperRef.current && autoplay) {
      swiperRef.current.swiper.autoplay.start();
    }
  }, [autoplay]);


  if (!logos || logos.length === 0) {
    return null;
  }

  const shouldUseCarousel = logos.length > 3;

  // `compact` is used by the customers-row variant, where many logos sit in a
  // single full-width row, so each logo is rendered small (~48px tall).
  const renderLogo = (logo: typeof logos[0], compact = false) => {
    const logoUrl = getSanityImageUrl(logo.logo);
    const content = (
      <div
        className={
          compact
            ? 'inline-flex items-center justify-center w-full'
            : 'inline-flex items-center justify-center px-4 h-32 lg:h-48 w-full'
        }
      >
        {logoUrl && (
          <Image
            src={logoUrl}
            alt={logo.logo.alt || logo.name || 'Company logo'}
            width={280}
            height={120}
            className={
              compact
                ? 'h-12 lg:h-14 w-auto max-w-[192px] object-contain'
                : 'max-h-32 lg:max-h-48 max-w-[280px] lg:max-w-[360px] w-full h-auto object-contain'
            }
            priority={index === 0}
          />
        )}
      </div>
    );

    if (logo.url) {
      return (
        <a
          href={logo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full h-full"
          aria-label={`Visit ${logo.name || 'company website'}`}
        >
          {content}
        </a>
      );
    }
    return content;
  };

  // Customers row: full-bleed strip, lime eyebrow label, all logos in one
  // evenly-spaced row on desktop, carousel fallback on smaller screens.
  if (variant === 'customers') {
    return (
      <Section className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden bg-accent-navy">
        {heading && (
          <div className="text-center mb-10 lg:mb-14">
            <Text
              size={TextSizeTypes.MEDIUM_BODY}
              color={TextColorTypes.ACCENT}
              className="tracking-wider"
            >
              {heading}
            </Text>
          </div>
        )}

        {/* Carousel: up to 6 logos per view on desktop, auto-scrolling through
            the rest (3 on tablet, 2 on mobile). */}
        <div className="max-w-[1800px] mx-auto px-6 lg:px-12">
          <Swiper
            ref={swiperRef}
            modules={[Autoplay]}
            loop={loop}
            autoplay={autoplay ? {
              delay: autoplayDelay,
              disableOnInteraction: false,
            } : false}
            slidesPerView={2}
            spaceBetween={24}
            breakpoints={{
              640: { slidesPerView: 3, spaceBetween: 32 },
              768: { slidesPerView: 4, spaceBetween: 40 },
              1024: { slidesPerView: 6, spaceBetween: 48 },
            }}
            className="logo-carousel-swiper"
          >
            {logos.map((logo) => (
              <SwiperSlide key={logo._key} className="inline-flex justify-center items-center">
                {renderLogo(logo, true)}
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </Section>
    );
  }

  return (
    <Section className="bg-gradient-to-b from-brand-tertiary to-brand-primary/30">
      <Container>
        <div className="w-full text-center space-y-4 mb-10 lg:mb-14">
          {heading && (
            <Heading
              size={HeadingSizeTypes.H4}
              as={HeadingTagTypes.H4}
            >
              {heading}
            </Heading>
          )}
        </div>

        <div className="lg:max-w-6xl mx-auto">
          {/* Mobile/Tablet: Always show carousel */}
          <div className={shouldUseCarousel ? 'block' : 'block lg:hidden'}>
            <Swiper
              ref={swiperRef}
              modules={[Autoplay]}
              loop={loop}
              autoplay={autoplay ? {
                delay: autoplayDelay,
                disableOnInteraction: false,
              } : false}
              slidesPerView={2}
              spaceBetween={16}
              breakpoints={{
                640: {
                  slidesPerView: 2,
                  spaceBetween: 20,
                },
                768: {
                  slidesPerView: 3,
                  spaceBetween: 24,
                },
                1024: {
                  slidesPerView: 3,
                  spaceBetween: 40,
                },
              }}
              className="logo-carousel-swiper"
            >
              {logos.map((logo) => (
                <SwiperSlide key={logo._key} className="inline-flex justify-center items-center">
                  {renderLogo(logo)}
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          {/* Desktop: Show centered grid for 3 or fewer logos */}
          {!shouldUseCarousel && (
            <div className="hidden lg:flex flex-wrap justify-center items-center gap-10">
              {logos.map((logo) => (
                <div key={logo._key} className="flex-1 max-w-[280px]">
                  {renderLogo(logo)}
                </div>
              ))}
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
