'use client';

import { useState, useEffect } from 'react';
import ImageUpload from '@/components/ImageUpload';
import PromptInput from '@/components/PromptInput';
import { Loader2, X, ZoomIn } from 'lucide-react';

type ModelOption = {
  id: string;
  name: string;
  model: string;
  maxImages: number;
  region: string;
};

const MODELS: ModelOption[] = [
  { id: 'nano', name: 'Nano Banana', model: 'gemini-2.5-flash-image', maxImages: 3, region: 'us-central1' },
  { id: 'pro', name: 'Nano Banana Pro', model: 'gemini-3-pro-image-preview', maxImages: 14, region: 'global' },
  { id: 'compare', name: '🔄 Compare Models', model: 'compare', maxImages: 3, region: 'both' },
];

const LOADING_MESSAGES = [
  "Potting plants...",
  "Watering the seeds...",
  "Photosynthesizing...",
  "Pruning the leaves...",
  "Fertilizing the soil...",
];

export default function Home() {
  const [images, setImages] = useState<string[]>([]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [compareResults, setCompareResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<ModelOption>(MODELS[0]);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      setLoadingMessage(LOADING_MESSAGES[0]);
      let index = 0;
      interval = setInterval(() => {
        index = (index + 1) % LOADING_MESSAGES.length;
        setLoadingMessage(LOADING_MESSAGES[index]);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setCompareResults(null);

    // Check if comparison mode
    if (selectedModel.id === 'compare') {
      try {
        const response = await fetch('/api/compare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, images }),
        });

        const contentType = response.headers.get('content-type');
        let data;

        if (contentType && contentType.includes('application/json')) {
          data = await response.json();
        } else {
          const text = await response.text();
          data = { error: `Server error: ${text.substring(0, 200)}...` };
        }

        if (!response.ok) {
          throw new Error(data.error || 'Failed to compare');
        }

        setCompareResults(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Single model mode
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, images, model: selectedModel.model, region: selectedModel.region }),
      });

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      let data;

      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        // If it's not JSON, get the text (likely an error page)
        const text = await response.text();
        data = { error: `Server error: ${text.substring(0, 200)}...` };
      }

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate');
      }

      console.log('API Response:', data);
      setResult(data);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = (dataUrl: string, filename: string, format: 'png' | 'jpeg') => {
    const img = new Image();
    img.src = dataUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Fill white background for JPEG transparency
        if (format === 'jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        const newDataUrl = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.9 : 1.0);

        const link = document.createElement('a');
        link.href = newDataUrl;
        link.download = `${filename}.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    };
  };

  const renderSingleResult = (res: any, modelName: string = 'generated-image') => {
    if (!res) return null;

    // Try to find text content
    const text = res.candidates?.[0]?.content?.parts?.[0]?.text;

    // Try to find image content (standard Gemini/Imagen structure might vary)
    // Search all parts for inlineData, as it might come after text
    const parts = res.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((part: any) => part.inlineData);
    const inlineData = imagePart?.inlineData;

    if (inlineData) {
      const dataUrl = `data:${inlineData.mimeType};base64,${inlineData.data}`;
      return (
        <div className="space-y-3">
          <div
            className="relative group cursor-pointer"
            onClick={() => setLightboxImage(dataUrl)}
          >
            <img
              src={dataUrl}
              alt="Generated Result"
              className="w-full rounded-lg shadow-md transition-transform duration-200 group-hover:scale-[1.01]"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
              <ZoomIn className="text-white w-8 h-8 drop-shadow-lg" />
            </div>
          </div>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => downloadImage(dataUrl, `${modelName}-${Date.now()}`, 'png')}
              className="px-3 py-1.5 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-md hover:bg-green-100 transition-colors"
            >
              Download PNG
            </button>
            <button
              onClick={() => downloadImage(dataUrl, `${modelName}-${Date.now()}`, 'jpeg')}
              className="px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
            >
              Download JPEG
            </button>
          </div>
        </div>
      );
    }

    if (text) {
      return <div className="whitespace-pre-wrap text-gray-900">{text}</div>;
    }

    return <pre className="text-xs text-gray-800 overflow-auto max-h-96">{JSON.stringify(res, null, 2)}</pre>;
  };

  const renderResult = () => {
    if (compareResults) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
            <h3 className="font-semibold text-lg mb-3 text-black">Nano Banana</h3>
            {compareResults.nano.error ? (
              <div className="text-red-500 text-sm">{compareResults.nano.error}</div>
            ) : (
              renderSingleResult(compareResults.nano.result, 'nano-banana')
            )}
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
            <h3 className="font-semibold text-lg mb-3 text-black">Nano Banana Pro</h3>
            {compareResults.pro.error ? (
              <div className="text-red-500 text-sm">{compareResults.pro.error}</div>
            ) : (
              renderSingleResult(compareResults.pro.result, 'nano-banana-pro')
            )}
          </div>
        </div>
      );
    }

    if (!result) return null;
    return renderSingleResult(result, selectedModel.id);
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-green-800 mb-2">Plantagen Magic</h1>
          <p className="text-gray-600 text-xl">Combine your plants and pots into something new.</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 space-y-8">
          <div>
            <label htmlFor="model-select" className="block text-sm font-medium text-gray-700 mb-2">
              Model Selection
            </label>
            <select
              id="model-select"
              value={selectedModel.id}
              onChange={(e) => {
                const model = MODELS.find(m => m.id === e.target.value);
                if (model) {
                  setSelectedModel(model);
                  // Trim images if switching to a model with lower limit
                  if (images.length > model.maxImages) {
                    setImages(images.slice(0, model.maxImages));
                  }
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900"
            >
              {MODELS.map(model => (
                <option key={model.id} value={model.id}>
                  {model.name} (Max {model.maxImages} images)
                </option>
              ))}
            </select>
          </div>
          <ImageUpload images={images} setImages={setImages} maxImages={selectedModel.maxImages} />
          <PromptInput prompt={prompt} setPrompt={setPrompt} />

          <button
            onClick={handleGenerate}
            disabled={loading || (!prompt && images.length === 0)}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin mr-2" />
                {loadingMessage}
              </>
            ) : (
              'Generate'
            )}
          </button>

          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          {(result || compareResults) && (
            <div className="mt-8 border-t pt-8">
              <h2 className="text-lg font-semibold mb-4">Result</h2>
              <div className="bg-gray-50 rounded-lg p-4">
                {renderResult()}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setLightboxImage(null)}
        >
          <button
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
            onClick={() => setLightboxImage(null)}
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={lightboxImage}
            alt="Full size result"
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking the image itself
          />
        </div>
      )}
    </main>
  );
}
