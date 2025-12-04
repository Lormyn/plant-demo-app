import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { prompt, images } = body;

        if (!prompt) {
            return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
        }

        // Call both models in parallel
        const [nanoResponse, proResponse] = await Promise.allSettled([
            fetch(`${req.url.replace('/api/compare', '/api/generate')}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt,
                    images,
                    model: 'gemini-2.5-flash-image',
                    region: 'us-central1'
                }),
            }).then(res => res.json()),
            fetch(`${req.url.replace('/api/compare', '/api/generate')}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt,
                    images,
                    model: 'gemini-3-pro-image-preview',
                    region: 'global'
                }),
            }).then(res => res.json()),
        ]);

        return NextResponse.json({
            nano: {
                status: nanoResponse.status,
                result: nanoResponse.status === 'fulfilled' ? nanoResponse.value : null,
                error: nanoResponse.status === 'rejected' ? nanoResponse.reason?.message : null,
            },
            pro: {
                status: proResponse.status,
                result: proResponse.status === 'fulfilled' ? proResponse.value : null,
                error: proResponse.status === 'rejected' ? proResponse.reason?.message : null,
            },
        });
    } catch (error: any) {
        console.error('Error in comparison:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to compare models' },
            { status: 500 }
        );
    }
}
