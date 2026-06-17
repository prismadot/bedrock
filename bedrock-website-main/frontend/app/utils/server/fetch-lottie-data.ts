import { client } from "@/sanity/lib/client";

export async function fetchLottieData(assetRef: string): Promise<any> {
  try {
    const asset = await client.fetch(
      `
      *[_id == $ref][0] {
        url
      }
    `,
      { ref: assetRef }
    );

    if (!asset?.url) {
      console.error("[Server fetchLottieData] Asset not found or missing URL");
      throw new Error("Asset not found or missing URL");
    }

    const response = await fetch(asset.url);

    if (!response.ok) {
      throw new Error(`Failed to fetch Lottie data: ${response.statusText}`);
    }

    const lottieData = await response.json();

    return lottieData;
  } catch (error) {
    console.error("[Server fetchLottieData] Error:", error);
    return null;
  }
}
