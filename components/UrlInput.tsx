import React, { useState } from 'react';
import { LinkIcon, LoaderIcon } from './Icons';

interface UrlInputProps {
  onUrlSubmit: (url: string) => void;
  isLoading: boolean;
}

export const UrlInput: React.FC<UrlInputProps> = ({ onUrlSubmit, isLoading }) => {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url && !isLoading) {
      onUrlSubmit(url);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="url-input" className="block text-sm font-medium text-slate-300 mb-2">
          输入 `woshipm.com` 文章网址
        </label>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <LinkIcon className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="url"
            id="url-input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isLoading}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none p-2.5 pl-10 disabled:opacity-50"
            placeholder="https://www.woshipm.com/..."
            required
            aria-label="Article URL input"
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={isLoading || !url}
        className="w-full inline-flex items-center justify-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300"
      >
        {isLoading ? (
          <LoaderIcon className="h-5 w-5 mr-2 animate-spin" />
        ) : null}
        {isLoading ? '提取中...' : '提取内容'}
      </button>
    </form>
  );
};
