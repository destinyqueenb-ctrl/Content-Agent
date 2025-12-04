
import React, { useState, useCallback, useMemo } from 'react';
import { batchRepurposeForAllFormats, quickRepurpose } from './services/geminiService';
import { Spinner } from './components/Spinner';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { BatchResultGroup } from './components/BatchResultGroup';
import { RepurposedContentCard } from './components/RepurposedContentCard';
import { MultiSelectDropdown } from './components/MultiSelectDropdown';
import { LightningIcon } from './components/icons/LightningIcon';

export type RepurposedContent = {
  [key: string]: string;
};

const baseFormats = [
    "Social Media Post (280 characters)",
    "LinkedIn Post",
    "Instagram Caption",
    "Blog Introduction Paragraph",
    "Email Subject Line & Preview",
    "Video Script Outline"
];

const App: React.FC = () => {
  const [originalContent, setOriginalContent] = useState<string>('');
  const [repurposedContent, setRepurposedContent] = useState<RepurposedContent[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [tone, setTone] = useState<string>('Professional');
  const [keywords, setKeywords] = useState<string>('');
  const [selectedFormats, setSelectedFormats] = useState<string[]>([]);

  const availableFormats = useMemo(() => {
    const formats = [...baseFormats];
    if (keywords.trim()) {
      formats.push("SEO Elements");
    }
    return formats;
  }, [keywords]);
  
  const handleCustomRepurpose = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!originalContent.trim() || isLoading || selectedFormats.length === 0) return;

    setIsLoading(true);
    setError(null);
    setRepurposedContent(null);

    try {
      const contentPieces = originalContent.split(/\n---\n/).filter(p => p.trim() !== '');
      const results = await batchRepurposeForAllFormats(contentPieces, tone, keywords, selectedFormats);
      setRepurposedContent(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [originalContent, isLoading, tone, keywords, selectedFormats]);

  const handleQuickRepurpose = useCallback(async () => {
    if (!originalContent.trim() || isLoading) return;
    
    setIsLoading(true);
    setError(null);
    setRepurposedContent(null);

    try {
      // Quick repurpose only works on a single content piece, not batch.
      // We'll take the whole text area content as one.
      const result = await quickRepurpose(originalContent, tone);
      setRepurposedContent([{ "Quick Repurpose Results": result }]);
    } catch (err) {
       setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
        setIsLoading(false);
    }
  }, [originalContent, isLoading, tone]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 font-sans">
      <div className="w-full max-w-7xl mx-auto">
        <header className="text-center my-6 md:my-10">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 text-transparent bg-clip-text">
            Content Repurposing Agent
          </h1>
          <p className="text-gray-400 mt-2">Transform your ideas into engaging content for any platform.</p>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="md:sticky md:top-8 h-max">
            <form onSubmit={handleCustomRepurpose} className="flex flex-col gap-4">
              <div>
                <label htmlFor="original-content" className="text-lg font-semibold text-gray-300">Your Original Content</label>
                <p className="text-sm text-gray-500 mt-1">For batch processing, separate each piece of content with '---' on a new line.</p>
                <textarea
                  id="original-content"
                  value={originalContent}
                  onChange={(e) => setOriginalContent(e.target.value)}
                  placeholder="Paste your blog post, script, or ideas here..."
                  rows={15}
                  className="mt-2 w-full bg-gray-800 border border-gray-700 rounded-lg p-4 text-base placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300 resize-y"
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="text-lg font-semibold text-gray-300">Select Formats</label>
                 <MultiSelectDropdown
                    options={availableFormats}
                    selectedOptions={selectedFormats}
                    onChange={setSelectedFormats}
                    disabled={isLoading}
                 />
              </div>
              <div>
                <label htmlFor="tone-select" className="text-lg font-semibold text-gray-300">Select a Tone</label>
                <div className="relative mt-2">
                    <select
                      id="tone-select"
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-base placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300 appearance-none"
                      disabled={isLoading}
                      style={{ paddingRight: '2.5rem' }}
                    >
                      <option>Professional</option>
                      <option>Casual</option>
                      <option>Humorous</option>
                      <option>Inspirational</option>
                      <option>Informative</option>
                    </select>
                     <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                </div>
              </div>
               <div>
                <label htmlFor="keywords" className="text-lg font-semibold text-gray-300">Keywords (optional)</label>
                 <input
                  id="keywords"
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="Enter comma-separated keywords..."
                  className="mt-2 w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-base placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300"
                  disabled={isLoading}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3 mt-2">
                  <button
                    type="submit"
                    disabled={isLoading || !originalContent.trim() || selectedFormats.length === 0}
                    className="flex-1 flex items-center justify-center w-full h-14 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 text-white text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transform transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500"
                  >
                    {isLoading ? <Spinner /> : <><SparklesIcon className="w-6 h-6 mr-2" /> Repurpose</>}
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickRepurpose}
                    disabled={isLoading || !originalContent.trim()}
                    className="flex-1 flex items-center justify-center w-full h-14 rounded-lg bg-gray-700 text-white text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transform transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-gray-500"
                  >
                     {isLoading ? <Spinner /> : <><LightningIcon className="w-6 h-6 mr-2" /> Quick Repurpose</>}
                  </button>
              </div>
            </form>
          </div>
          
          <div className="flex flex-col gap-6">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-gray-800/50 rounded-lg p-6">
                <Spinner />
                <p className="mt-4 text-gray-400">AI is working its magic...</p>
              </div>
            )}
            
            {error && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
              </div>
            )}

            {!isLoading && !repurposedContent && !error && (
              <div className="flex flex-col items-center justify-center text-center h-full min-h-[300px] bg-gray-800/50 rounded-lg p-6 border border-dashed border-gray-700">
                  <h2 className="text-2xl font-semibold text-gray-300">Repurposed Content Will Appear Here</h2>
                  <p className="text-gray-500 mt-2">Enter your content on the left and watch the AI create versions for different platforms.</p>
              </div>
            )}
            
            {repurposedContent && (
              <>
                {repurposedContent.map((result, index) => {
                   const originalSnippet = originalContent.split(/\n---\n/)[index] || originalContent;
                   if (repurposedContent.length > 1) { // Batch mode for custom repurpose
                       return (
                           <BatchResultGroup 
                             key={index}
                             index={index}
                             originalContentSnippet={originalSnippet}
                             repurposedContent={result}
                           />
                       );
                   } else { // Single item mode for either custom or quick repurpose
                       return Object.entries(result).map(([format, content]) => (
                          <RepurposedContentCard key={format} format={format} content={content} />
                       ))
                   }
                })}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
