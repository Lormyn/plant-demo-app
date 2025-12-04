import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(req: Request) {
    try {
        let body;
        try {
            body = await req.json();
        } catch (parseError) {
            return NextResponse.json(
                { error: 'Invalid JSON in request body' },
                { status: 400 }
            );
        }

        const { prompt, images, model: requestedModel } = body;

        if (!prompt) {
            return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
        }

        const apiKey = process.env.GOOGLE_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: 'GOOGLE_API_KEY not set in .env' },
                { status: 500 }
            );
        }

        const modelName = requestedModel || 'gemini-2.5-flash-image';

        // Build content parts
        const parts: any[] = [
            { text: prompt },
        ];

        if (images && Array.isArray(images)) {
            images.forEach((img: string) => {
                const match = img.match(/^data:(.+);base64,(.+)$/);
                if (match) {
                    parts.push({
                        inlineData: {
                            mimeType: match[1],
                            data: match[2],
                        },
                    });
                }
            });
        }

        console.log('Sending to model:', modelName);
        console.log('Number of parts:', parts.length);

        const ai = new GoogleGenAI({ apiKey });

        const generationConfig = {
            maxOutputTokens: 32768,
            temperature: 1,
            topP: 0.95,
            responseModalities: ["IMAGE"],
        };

        try {
            const genaiRequest = {
                model: modelName,
                contents: [{
                    role: 'user',
                    parts: parts
                }],
                config: generationConfig,
            };

            console.log('Using Google GenAI SDK');
            console.log('GenAI Request:', JSON.stringify(genaiRequest, null, 2));

            const streamingResp = await ai.models.generateContentStream(genaiRequest);

            let textResponse = '';
            let imageData = null;

            for await (const chunk of streamingResp) {
                console.log('Chunk received:', JSON.stringify(chunk, null, 2));
                if (chunk.text) {
                    textResponse += chunk.text;
                }
                // Check for image in chunk
                if (chunk.candidates?.[0]?.content?.parts) {
                    for (const part of chunk.candidates[0].content.parts) {
                        if (part.inlineData) {
                            imageData = part.inlineData;
                            break;
                        }
                    }
                }
            }

            console.log('Final textResponse:', textResponse);
            console.log('Final imageData:', imageData ? 'Present' : 'None');

            const safeResponse = {
                candidates: [{
                    content: {
                        parts: imageData ? [{ inlineData: imageData }] : [{ text: textResponse }]
                    }
                }]
            };

            return NextResponse.json(safeResponse);
        } catch (genAIError: any) {
            console.error('Google GenAI Error:', genAIError);
            console.error('Error stack:', genAIError.stack);
            return NextResponse.json(
                { error: `GenAI Error: ${genAIError.message || 'Unknown error'}` },
                { status: 500 }
            );
        }
    } catch (error: any) {
        console.error('Error generating content:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to generate content' },
            { status: 500 }
        );
    }
}
