import React, { useState } from 'react';
import { FileUpload } from './FileUpload';
import { UrlInput } from './UrlInput';
import { UploadCloudIcon, LinkIcon } from './Icons';

interface InputTabsProps {
  onFileSelect: (file: File) => void;
  onUrlSubmit: (url: string) => void;
  isLoading: boolean;
}

type Tab = 'upload' | 'url';

export const InputTabs: React.FC<InputTabsProps> = ({ onFileSelect, onUrlSubmit, isLoading }) => {
  const [activeTab, setActiveTab] = useState<Tab>('upload');

  const tabButtonClasses = (tabName: Tab) => 
    `w-full flex items-center justify-center gap-2 p-4 font-semibold transition-colors duration-200 rounded-t-lg border-b-2 ${
      activeTab === tabName
        ? 'text-indigo-400 border-indigo-400 bg-slate-800'
        : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-700/50'
    }`;

  return (
    <div>
      <div className="flex">
        <button onClick={() => setActiveTab('upload')} className={tabButtonClasses('upload')} aria-selected={activeTab === 'upload'}>
          <UploadCloudIcon className="w-5 h-5" />
          上传文件
        </button>
        <button onClick={() => setActiveTab('url')} className={tabButtonClasses('url')} aria-selected={activeTab === 'url'}>
          <LinkIcon className="w-5 h-5" />
          提取网址
        </button>
      </div>
      <div className="p-6 bg-slate-800 rounded-b-lg">
        {activeTab === 'upload' && <FileUpload onFileSelect={onFileSelect} />}
        {activeTab === 'url' && <UrlInput onUrlSubmit={onUrlSubmit} isLoading={isLoading} />}
      </div>
    </div>
  );
};
