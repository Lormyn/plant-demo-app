'use client';

import React from 'react';

interface PromptInputProps {
    prompt: string;
    setPrompt: (prompt: string) => void;
}

export default function PromptInput({ prompt, setPrompt }: PromptInputProps) {
    return (
        <div className="w-full">
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
                Prompt
            </label>
            <textarea
                id="prompt"
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none text-gray-900 placeholder-gray-500"
                placeholder="Describe what you want to generate..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
            />
        </div>
    );
}
