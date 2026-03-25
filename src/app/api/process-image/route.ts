import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { imageBase64 } = await request.json();
    
    if (!imageBase64) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image-preview:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { 
                text: "Transform this clothing image: Remove any person/face, clean the background to pure white, and display the garment on a professional mannequin or flat-lay style for a luxury catalog look. Return only the transformed image." 
              },
              { 
                inline_data: { 
                  mime_type: "image/jpeg", 
                  data: imageBase64 
                } 
              }
            ]
          }],
          generationConfig: { 
            responseModalities: ["image", "text"] 
          }
        })
      }
    );

    const data = await response.json();
    
    console.log('Gemini API response:', JSON.stringify(data, null, 2));
    
    if (data.error) {
      console.error('Gemini API error:', data.error);
      return NextResponse.json({ processedImage: null, error: data.error.message || 'Gemini API error' });
    }
    
    if (data.candidates?.[0]?.content?.parts) {
      for (const part of data.candidates[0].content.parts) {
        // Check for inline_data (image)
        if (part.inlineData?.data) {
          return NextResponse.json({ processedImage: part.inlineData.data });
        }
        // Also check snake_case version
        if (part.inline_data?.data) {
          return NextResponse.json({ processedImage: part.inline_data.data });
        }
      }
    }

    return NextResponse.json({ 
      processedImage: null, 
      message: 'AI processing did not return an image',
      debug: data 
    });
  } catch (error) {
    console.error('Gemini API error:', error);
    return NextResponse.json({ error: 'Failed to process image' }, { status: 500 });
  }
}
