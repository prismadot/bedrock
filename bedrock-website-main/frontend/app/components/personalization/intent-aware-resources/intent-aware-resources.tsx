import { sanityFetch } from "@/sanity/lib/live";
import { moreContentQuery } from "@/sanity/lib/queries";
import { IntentBasedResources } from "../intent-based-resources";

export async function IntentAwareResources({
    skip,
    limit = 2,
}: {
    skip: string;
    limit?: number;
}) {
    // Get fallback resources on the server
    const { data: fallbackResources } = await sanityFetch({
        query: moreContentQuery,
        params: { skip, limit },
    });

    // Ensure we always have an array, even if empty
    const safeResources = fallbackResources || [];

    if (safeResources.length === 0) {
        return null;
    }

    // Transform fallback resources to match ResourceData interface
    const transformedResources = safeResources.map((resource: any) => ({
        _id: resource._id,
        _type: resource._type,
        title: resource.title,
        slug: resource.slug,
        excerpt: resource.excerpt || undefined,
        date: resource.publishedAt,
        author: resource.author ? {
            firstName: resource.author.firstName,
            lastName: resource.author.lastName
        } : undefined,
        resourceType: resource._type, // Use _type as resourceType for backward compatibility
        isGated: resource.isGated
    }));

    // Pass fallback resources to client component
    return (
        <IntentBasedResources
            skip={skip}
            limit={limit}
            fallbackResources={transformedResources}
        />
    );
}