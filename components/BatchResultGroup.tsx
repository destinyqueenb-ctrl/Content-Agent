
import React from 'react';
import { RepurposedContentCard } from './RepurposedContentCard';
import type { RepurposedContent } from '../App';

interface BatchResultGroupProps {
  index: number;
  originalContentSnippet: string;
  repurposedContent: RepurposedContent;
}

export const BatchResultGroup: React.FC<BatchResultGroupProps> = ({ index, originalContentSnippet, repurposedContent }) => {
  // Show the first 100 characters of the original content as a snippet
  const snippet = originalContentSnippet.length > 100 
    ? `${originalContentSnippet.substring(0, 100)}...` 
    : originalContentSnippet;

  return (
    <details className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden group" open>
      <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-700/50">
        <div className="flex flex-col">
            <h3 className="font-semibold text-lg text-gray-200">Result for Content #{index + 1}</h3>
            <p className="text-sm text-gray-400 mt-1 italic">"{snippet}"</p>
        </div>
        <svg className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </summary>
      <div className="p-4 border-t border-gray-700 flex flex-col gap-4">
        {Object.entries(repurposedContent).map(([format, content]) => (
          <RepurposedContentCard key={format} format={format} content={content} />
        ))}
      </div>
    </details>
  );
};
