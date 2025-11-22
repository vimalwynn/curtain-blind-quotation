
import React, { useState } from 'react';
import { SparklesIcon } from './Icons';
import { generateDjangoModel } from '../services/geminiService';
import { CodeBlock } from './CodeBlock';

export const DjangoModelGenerator: React.FC = () => {
  const [description, setDescription] = useState('');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!description.trim() || isGenerating) return;

    setIsGenerating(true);
    setGeneratedCode(null);
    setGenerationError(null);

    try {
      const code = await generateDjangoModel(description);
      setGeneratedCode(code);
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : "An unknown error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mt-16 bg-gray-800 rounded-lg shadow-2xl p-6 border border-gray-700">
        <h2 className="text-3xl font-semibold mb-6 text-brand-secondary flex items-center gap-3">
            <SparklesIcon className="w-8 h-8" />
            Bonus Tool: Django Model Generator
        </h2>
        <p className="text-gray-400 mb-4">Describe your model in plain English, and get the Django code instantly.</p>
        <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full p-3 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 text-base"
            placeholder="e.g., A blog post model with a title, content, author linked to User, and a publication date."
            aria-label="Django model description"
        />
        <button
            onClick={handleGenerate}
            disabled={isGenerating || !description.trim()}
            className="w-full mt-4 flex items-center justify-center gap-2 bg-brand-secondary text-brand-primary font-bold py-3 px-4 rounded-md hover:bg-opacity-90 transition-all duration-200 text-lg disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
            {isGenerating ? 'Generating...' : 'Generate Code'}
        </button>
        {generationError && <p className="text-red-400 mt-4 text-sm bg-red-900/20 p-3 rounded-md border border-red-500/30">{generationError}</p>}
        {generatedCode && (
            <div className="mt-6">
                <h3 className="text-xl font-semibold text-gray-300 mb-2">Generated Model:</h3>
                <CodeBlock code={generatedCode} />
            </div>
        )}
    </div>
  );
};
