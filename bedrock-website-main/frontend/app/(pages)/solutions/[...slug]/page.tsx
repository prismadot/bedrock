import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { client } from '@/sanity/lib/client';
import {
  getSolutionCategoryQuery,
  getSolutionsByCategoryQuery,
  solutionCategoryPageComponentsQuery,
  solutionCategorySlugs,
  getSolutionQuery,
  allSolutionSlugs,
} from '@/sanity/lib/queries';
import { Container } from '@/app/partials/container';
import { Section, SectionSizeTypes } from '@/app/partials/section';
import { Text, TextSizeTypes } from '@/app/partials/text';
import { PageBuilder } from '@/app/components/content/page-builder';
import { SlugComponentRenderer } from '@/app/components/shared/slug-component-renderer';
import { SolutionsGridComponent } from '@/app/components/marketing/solutions-grid/solutions-grid';

export interface BackgroundImage {
  _type: 'image';
  asset: {
    _ref: string;
    _type: 'reference';
  };
  alt?: string;
}

interface SolutionCategory {
  _id: string;
  title: string;
  slug: string;
  subHeading?: string;
  description?: string;
  excerpt?: string;
  backgroundImage?: BackgroundImage;
  demoLink?: string;
  pageBuilder?: any[];
  calloutHeading: string;
  calloutButtonText: string;
  calloutButtonLink?: string;
}

interface Solution {
  _id: string;
  title: string;
  slug: string;
  description: string;
  excerpt: string;
  category: {
    _id: string;
    title: string;
    slug: string;
  };
  pageBuilder?: any[];
  metadata?: {
    title?: string;
    description?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: {
      asset?: {
        _id: string;
        url: string;
      };
      alt?: string;
    };
    noIndex?: boolean;
  };
}

interface Params {
  slug: string[];
}

interface Props {
  params: Promise<Params>;
}

function createPageData(item: SolutionCategory | Solution, type: string) {
  return {
    _id: item._id,
    _type: type,
    pageBuilder: item.pageBuilder,
  };
}

async function fetchCategoryData(categorySlug: string) {
  return Promise.all([
    client.fetch<SolutionCategory>(getSolutionCategoryQuery, {
      slug: categorySlug,
    }),
    client.fetch<Solution[]>(getSolutionsByCategoryQuery, { categorySlug }),
    client.fetch(solutionCategoryPageComponentsQuery, {
      slug: categorySlug,
    }),
  ]);
}

export async function generateStaticParams() {
  try {
    // Get all categories and solutions
    const [categories, solutions] = await Promise.all([
      client.fetch<{ slug: string }[]>(solutionCategorySlugs),
      client.fetch<{ slug: string; categorySlug: string }[]>(allSolutionSlugs),
    ]);

    const paths: { slug: string[] }[] = [];

    // Add category-only paths: { slug: ['technology'] }, { slug: ['use-case'] }, etc.
    categories.forEach((category) => {
      paths.push({ slug: [category.slug] });
    });

    // Add solution paths: { slug: ['technology', 'aws'] }, { slug: ['use-case', 'data-contextualization'] }, etc.
    solutions.forEach((solution) => {
      paths.push({ slug: [solution.categorySlug, solution.slug] });
    });

    return paths;
  } catch (error) {
    console.error('❌ Error in generateStaticParams:', error);
    // Return fallback paths
    return [
      { slug: ['technology'] },
      { slug: ['use-case'] },
      { slug: ['industry'] },
      { slug: ['initiative'] },
    ];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  if (slug.length === 1) {
    // Category page: /solutions/technology
    const [categorySlug] = slug;
    const category = await client.fetch<SolutionCategory>(
      getSolutionCategoryQuery,
      { slug: categorySlug }
    );

    if (!category) {
      return {
        title: 'Category Not Found',
      };
    }

    return {
      title: `${category.title} Solutions`,
      description: category.description,
    };
  } else if (slug.length === 2) {
    // Solution page: /solutions/technology/aws
    const [categorySlug, solutionSlug] = slug;
    const solution = await client.fetch<Solution>(getSolutionQuery, {
      categorySlug,
      slug: solutionSlug,
    });

    if (!solution) {
      return {
        title: 'Solution Not Found',
      };
    }

    const metadata = solution.metadata;

    // Safely extract metadata with fallbacks
    const metaTitle = metadata?.title || solution.title || '';
    const metaDescription = metadata?.description || solution.description || '';
    const ogTitle = metadata?.ogTitle || metaTitle;
    const ogDescription = metadata?.ogDescription || metaDescription;

    return {
      title: metaTitle,
      description: metaDescription || undefined,
      openGraph: {
        title: ogTitle,
        description: ogDescription || undefined,
        images: metadata?.ogImage?.asset?.url ? [
          {
            url: metadata.ogImage.asset.url,
            alt: metadata.ogImage.alt || metaTitle,
          }
        ] : [],
      },
      robots: {
        index: !metadata?.noIndex,
        follow: !metadata?.noIndex,
      },
    };
  }

  return {
    title: 'Not Found',
  };
}

async function CategoryPage({ categorySlug }: { categorySlug: string }) {
  const [
    category,
    solutions,
    { solutionCategoryPageComponents: pageComponents },
  ] = await fetchCategoryData(categorySlug);
  if (!category) {
    notFound();
  }

  const pageData = createPageData(category, 'category');

  const renderContent = () => {
    if (category.pageBuilder && category.pageBuilder?.length > 0) {
      return <PageBuilder page={pageData as any} />;
    }
    if (solutions?.length > 0) {
      return <SolutionsGridComponent solutions={solutions} />;
    }
    return (
      <Section>
        <Container className='text-center py-12'>
          <Text size={TextSizeTypes.LARGE_BODY} className=''>
            Content for this category is being updated. Please check back soon.
          </Text>
        </Container>
      </Section>
    );
  };

  return (
    <>
      <SlugComponentRenderer components={pageComponents} placement='before' />
      {renderContent()}
      <SlugComponentRenderer components={pageComponents} placement='after' />
    </>
  );
}

async function SolutionPage({
  categorySlug,
  solutionSlug,
}: {
  categorySlug: string;
  solutionSlug: string;
}) {
  const solution = await client.fetch<Solution>(getSolutionQuery, {
    categorySlug,
    slug: solutionSlug,
  });

  if (!solution) {
    notFound();
  }

  const pageData = createPageData(solution, 'solution');

  return (
    <Section size={SectionSizeTypes.NONE}>
      {solution.pageBuilder && solution.pageBuilder?.length > 0 && (
        <PageBuilder page={pageData as any} />
      )}
    </Section>
  );
}

export default async function SolutionsSlugPage({ params }: Props) {
  const { slug } = await params;

  if (slug.length === 1) {
    return <CategoryPage categorySlug={slug[0]} />;
  } else if (slug.length === 2) {
    return <SolutionPage categorySlug={slug[0]} solutionSlug={slug[1]} />;
  }

  notFound();
}
