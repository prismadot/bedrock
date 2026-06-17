import { NextRequest, NextResponse } from 'next/server';
import { client } from '@/sanity/lib/client';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const assetRef = searchParams.get('assetRef');
  
  if (!assetRef) {
    return NextResponse.json({ error: 'Asset reference is required' }, { status: 400 });
  }

  try {    
    // Query for the file asset using the authenticated client
    const fileAsset = await client.fetch(
      `*[_id == $assetRef][0] { _id, url, originalFilename, extension }`,
      { assetRef }
    );

    if (!fileAsset?.url) {
      return NextResponse.json({ error: 'File asset not found' }, { status: 404 });
    }

    // Fetch the actual Lottie JSON data
    const response = await fetch(fileAsset.url);
    
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch Lottie data' }, { status: response.status });
    }

    const lottieData = await response.json();

    // Validate Lottie JSON structure
    if (!lottieData || !lottieData.layers || !Array.isArray(lottieData.layers)) {
      return NextResponse.json({ error: 'Invalid Lottie JSON structure' }, { status: 400 });
    }
    
    return NextResponse.json({
      success: true,
      data: lottieData,
      meta: {
        filename: fileAsset.originalFilename,
        extension: fileAsset.extension,
        layers: lottieData.layers.length
      }
    });

  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}