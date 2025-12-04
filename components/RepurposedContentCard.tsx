
import React, { useState, useCallback } from 'react';
import { TwitterIcon } from './icons/TwitterIcon';
import { BlogIcon } from './icons/BlogIcon';
import { EmailIcon } from './icons/EmailIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { VideoIcon } from './icons/VideoIcon';
import { SeoIcon } from './icons/SeoIcon';
import { LinkedInIcon } from './icons/LinkedInIcon';
import { InstagramIcon } from './icons/InstagramIcon';
import { LightningIcon } from './icons/LightningIcon';

interface RepurposedContentCardProps {
  format: string;
  content: string;
}

const formatIcons: { [key: string]: React.ReactNode } = {
  "Social Media Post (280 characters)": <TwitterIcon className="w-6 h-6 text-sky-400" />,
  "LinkedIn Post": <LinkedInIcon className="w-6 h-6 text-blue-500" />,
  "Instagram Caption": <InstagramIcon className="w-6 h-6 text-pink-500" />,
  "Blog Introduction Paragraph": <BlogIcon className="w-6 h-6 text-orange-400" />,
  "Email Subject Line & Preview": <EmailIcon className="w-6 h-6 text-teal-400" />,
  "Video Script Outline": <VideoIcon className="w-6 h-6 text-red-500" />,
  "SEO Elements": <SeoIcon className="w-6 h-6 text-green-400" />,
  "Quick Repurpose Results": <LightningIcon className="w-6 h-6 text-yellow-400" />,
};

export const RepurposedContentCard: React.FC<RepurposedContentCardProps> = ({ format, content }) => {
  const [copyStatus, setCopyStatus] = useState<'Copy' | 'Copied!'>('Copy');

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(content).then(() => {
      setCopyStatus('Copied!');
      setTimeout(() => setCopyStatus('Copy'), 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  }, [content]);

  return (
    <div className="bg-gray-800/50 rounded-lg border border-gray-700 shadow-lg animate-fade-in">
      <header className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          {formatIcons[format] || null}
          <h3 className="font-semibold text-lg text-gray-200">{format}</h3>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <ClipboardIcon className="w-4 h-4" />
          {copyStatus}
        </button>
      </header>
      <div className="p-4">
        <p className="text-gray-300 whitespace-pre-wrap font-light leading-relaxed">
          {content}
        </p>
      </div>
    </div>
  );
};
