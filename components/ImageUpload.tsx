'use client';

import React, { useCallback } from 'react';
import { Upload, X } from 'lucide-react';

interface ImageUploadProps {
    images: string[];
    setImages: (images: string[]) => void;
    maxImages: number;
}

export default function ImageUpload({ images, setImages, maxImages }: ImageUploadProps) {
    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const fileArray = Array.from(files);
        const remainingSlots = maxImages - images.length;
        const filesToProcess = fileArray.slice(0, remainingSlots);

        if (filesToProcess.length === 0) return;

        const readPromises = filesToProcess.map(file => {
            return new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    if (e.target?.result) {
                        resolve(e.target.result as string);
                    } else {
                        resolve('');
                    }
                };
                reader.readAsDataURL(file);
            });
        });

        const newImages = await Promise.all(readPromises);
        const validNewImages = newImages.filter(img => img !== '');

        setImages([...images, ...validNewImages]);

        // Reset input so same files can be selected again if needed (though we just added them)
        e.target.value = '';
    }, [images, setImages]);

    const removeImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
    };

    return (
        <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Images (Max {maxImages})
            </label>
            <div className="grid grid-cols-3 gap-4 mb-4">
                {images.map((img, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200">
                        <img src={img} alt={`Upload ${index + 1}`} className="w-full h-full object-cover" />
                        <button
                            onClick={() => removeImage(index)}
                            className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full hover:bg-black/70 transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </div>
                ))}
                {images.length < maxImages && (
                    <label className="flex flex-col items-center justify-center aspect-square border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-colors">
                        <Upload className="w-8 h-8 text-gray-400 mb-2" />
                        <span className="text-xs text-gray-500">Upload</span>
                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={handleFileChange}
                        />
                    </label>
                )}
            </div>
        </div>
    );
}
