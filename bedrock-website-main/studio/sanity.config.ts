/**
 * This config is used to configure your Sanity Studio.
 * Learn more: https://www.sanity.io/docs/configuration
 */

import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './src/schemaTypes'
import {structure} from './src/structure'
import {unsplashImageAsset} from 'sanity-plugin-asset-source-unsplash'
import {
  presentationTool,
  defineDocuments,
  defineLocations,
  type DocumentLocation,
} from 'sanity/presentation'
import {assist} from '@sanity/assist'
import {embeddingsIndexDashboard, embeddingsIndexReferenceInput} from '@sanity/embeddings-index-ui'
import {imageHotspotArrayPlugin} from 'sanity-plugin-hotspot-array'
import {RESOURCE_TYPE_NAMES} from './src/lib/constants'

// Environment variables for project configuration
const projectId =
  process.env.SANITY_STUDIO_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'dlhsngeu'
const dataset =
  process.env.SANITY_STUDIO_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

// Preview URL for presentation tool - uses environment-specific configuration
const SANITY_STUDIO_PREVIEW_URL = process.env.SANITY_STUDIO_PREVIEW_URL || 'http://localhost:3000'


// Define the home location for the presentation tool
const homeLocation = {
  title: 'Home',
  href: '/',
} satisfies DocumentLocation

// Helper function to create resource location definitions
function createResourceLocationDefinition(resourceType: string) {
  return defineLocations({
    select: {
      title: 'title',
      slug: 'slug.current',
    },
    resolve: (doc) => ({
      locations: [
        {
          title: doc?.title || 'Untitled',
          href: resolveHref(resourceType, doc?.slug)!,
        },
        homeLocation,
      ].filter(Boolean) as DocumentLocation[],
    }),
  })
}

// resolveHref() is a convenience function that resolves the URL
// path for different document types and used in the presentation tool.
function resolveHref(documentType?: string, slug?: string): string | undefined {
  switch (documentType) {
    case 'page':
      return slug ? `/${slug}` : undefined
    default:
      // Check if it's a resource type
      if (RESOURCE_TYPE_NAMES.includes(documentType as any)) {
        return slug ? `/resources/${slug}` : undefined
      }
      console.warn('Invalid document type:', documentType)
      return undefined
  }
}

// Main Sanity configuration
export default defineConfig({
  name: 'default',
  title: 'Bedrock',

  projectId,
  dataset,

  plugins: [
    structureTool({
      structure, // Custom studio structure configuration, imported from ./src/structure.ts
    }),
    // Conditionally include presentation tool - only for development and production
    ...(process.env.NODE_ENV === 'development' || dataset === 'production'
      ? [
          presentationTool({
            previewUrl: {
              origin: SANITY_STUDIO_PREVIEW_URL,
              previewMode: {
                enable: '/api/draft-mode/enable',
              },
            },
      resolve: {
        // The Main Document Resolver API provides a method of resolving a main document from a given route or route pattern. https://www.sanity.io/docs/presentation-resolver-api#57720a5678d9
        mainDocuments: defineDocuments([
          {
            route: '/',
            filter: `_type == "settings" && _id == "siteSettings"`,
          },
          {
            route: '/:slug',
            filter: `_type == "page" && slug.current == $slug || _id == $slug`,
          },
          {
            route: '/resources/:slug',
            filter: `_type in [${RESOURCE_TYPE_NAMES.map((type) => `"${type}"`).join(', ')}] && slug.current == $slug || _id == $slug`,
          },
        ]),
        // Locations Resolver API allows you to define where data is being used in your application. https://www.sanity.io/docs/presentation-resolver-api#8d8bca7bfcd7
        locations: {
          settings: defineLocations({
            locations: [homeLocation],
            message: 'This document is used on all pages',
            tone: 'positive',
          }),
          page: defineLocations({
            select: {
              name: 'name',
              slug: 'slug.current',
            },
            resolve: (doc) => ({
              locations: [
                {
                  title: doc?.name || 'Untitled',
                  href: resolveHref('page', doc?.slug)!,
                },
              ],
            }),
          }),
          // Generate location definitions for all resource types
          ...Object.fromEntries(
            RESOURCE_TYPE_NAMES.map((resourceType) => [
              resourceType,
              createResourceLocationDefinition(resourceType),
            ]),
          ),
        },
      },
    })
        ]
      : []),
    // Additional plugins for enhanced functionality
    unsplashImageAsset(),
    assist(),
    // Embeddings Index plugins
    embeddingsIndexReferenceInput({
      // Default configuration for reference fields
      indexName: 'main-content-index', // We'll create this index next
      maxResults: 10,
      searchMode: 'embeddings',
    }),
    // Embeddings dashboard enabled for all environments
    embeddingsIndexDashboard(),
    // Hotspot array plugin for interactive image hotspots
    imageHotspotArrayPlugin(),
    visionTool(),
  ],

  // Schema configuration, imported from ./src/schemaTypes/index.ts
  schema: {
    types: schemaTypes,
  },
})
