import React from 'react';
import { sanityFetch } from '@/sanity/lib/live';
import { footerQuery } from '@/sanity/lib/queries';
import { FormDocument } from '@/app/components/ui/form/types';

import { Container } from '@/app/partials/container';
import FooterSection from './footer-section';
import FooterNav from './footer-nav';
import FooterSocial from './footer-social';
import FooterLegal from './footer-legal';
import FormComponent from '@/app/components/ui/form/form';
import { Image } from '@/app/partials/image';
import { Heading } from '@/app/partials/heading/heading';
import { Text } from '@/app/partials/text/text';
import { HeadingSizeTypes, HeadingTagTypes } from '@/app/partials/heading';
import { TextColorTypes } from '@/app/partials/text';
import { TextSizeTypes } from '@/app/partials/text/types';

interface FooterData {
  logo?: {
    asset: any;
    alt: string;
  };
  navigation?: Array<{
    title: string;
    subcategories: Array<{
      title: string;
      links: any[];
    }>;
  }>;
  social?: Array<{
    platform: string;
    url: string;
    customLabel?: string;
  }>;
  awards?: {
    enabled: boolean;
    title?: string;
    logos: Array<{
      name: string;
      link?: string;
      image: {
        asset: {
          _id: string;
          url: string;
        };
        alt: string;
      };
    }>;
  };
  legal?: any[];
  form?: FormDocument;
  copyright?: string;
}

export async function Footer() {
  const { data: footerData } = await sanityFetch({
    query: footerQuery,
  });

  const footer = (footerData || {}) as FooterData;
  const currentYear = new Date().getFullYear();

  return (
    <footer className='relative footer'>
      <div className='absolute inset-0 bg-size-[17px] opacity-20 bg-position-[0_1]' />
      <Container className='relative'>
        <div className='py-16 lg:py-20'>
          {/* Logo Section - Above Everything */}
          <div className='mb-12 lg:mb-16'>
            {footer?.logo ? (
              <div>
                <Image
                  src={footer.logo.asset}
                  alt={footer.logo.alt || 'Bedrock Logo'}
                  width={32}
                  height={32}
                  className='h-10 w-auto'
                />
              </div>
            ) : (
              <Heading size={HeadingSizeTypes.H3} animationPreset="text.slideUp">
                Bedrock
              </Heading>
            )}
          </div>

          {/* Main Footer Content */}
          <div className='grid grid-cols-1 gap-8 lg:grid-cols-12'>
            {/* Form & Social Section */}
            <FooterSection className='lg:col-span-4'>
              <div className='flex flex-col h-full'>
                <div className='space-y-6 flex-grow'>
                  {/* Form */}
                  {footer?.form && (
                    <FormComponent
                      heading={footer.form.title}
                      layout="minimal"
                      formReference={footer.form}
                      className="footer-newsletter"
                    />
                  )}

                  {/* Social Media */}
                  {footer?.social && footer.social.length > 0 && (
                    <FooterSocial socialLinks={footer.social} />
                  )}
                </div>

                {/* Awards Section - Positioned at bottom */}
                {footer?.awards?.enabled && footer.awards.logos && footer.awards.logos.length > 0 && (
                  <div className='mt-8'>
                    {footer.awards.title && (
                      <Heading as={HeadingTagTypes.H3}
                        size={HeadingSizeTypes.H6}
                        className='mb-4'
                        animationPreset="text.slideUp">
                        {footer.awards.title}
                      </Heading>
                    )}
                    <div className='flex gap-4'>
                      {footer.awards.logos.map((logo, index) => (
                        <div key={index} className='flex items-center justify-center'>
                          {logo.link ? (
                            <a
                              href={logo.link}
                              target='_blank'
                              rel='noopener noreferrer'
                              className='block transition-opacity hover:opacity-80'
                              title={logo.name}
                            >
                              <Image
                                src={logo.image.asset.url}
                                alt={logo.image.alt}
                                width={96}
                                height={96}
                                className='h-16 lg:h-24 w-auto max-w-full object-contain'
                              />
                            </a>
                          ) : (
                            <Image
                              src={logo.image.asset.url}
                              alt={logo.image.alt}
                              width={96}
                              height={96}
                              className='h-16 lg:h-24 w-auto max-w-full object-contain'
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </FooterSection>

            {/* Navigation Sections - Condensed to the right */}
            {footer?.navigation && footer.navigation.length > 0 && (
              <FooterSection className='lg:col-span-8 lg:col-start-6'>
                <div className='grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6'>
                  {footer.navigation.map((section, sectionIndex) => (
                    <div key={sectionIndex} className='space-y-4'>
                      <Text color={TextColorTypes.WHITE} size={TextSizeTypes.BODY} className='mb-4' animationPreset="text.fadeIn">
                        {section.title}
                      </Text>
                      {section.subcategories &&
                        section.subcategories.length > 0 && (
                          <div className='grid grid-cols-1 gap-8'>
                            {section.subcategories.map(
                              (subcategory, subIndex) => (
                                <FooterNav
                                  key={subIndex}
                                  title={subcategory.title}
                                  links={subcategory.links}
                                  isSubcategory={true}
                                />
                              )
                            )}
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              </FooterSection>
            )}
          </div>


          {/* Bottom Section */}
          <div className='mt-12 pt-8 relative after:content-[""] after:absolute after:top-2 after:left-0 after:w-full after:h-[0.75px] after:bg-[linear-gradient(to_right,_#ffffff,_#9c9ea0)]'>
            <div className='flex flex-col lg:items-center justify-between space-y-4 lg:flex-row lg:space-y-0'>
              {/* Copyright */}
              <Text color={TextColorTypes.GRAY} size={TextSizeTypes.CAPTION} animationPreset="text.fadeIn">
                {footer?.copyright || `© {currentYear} Bedrock. All rights reserved.`}
              </Text>

              {/* Legal Links */}
              {footer?.legal && footer.legal.length > 0 && (
                <FooterLegal legalLinks={footer.legal} />
              )}
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
