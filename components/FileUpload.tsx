import React, { useState, useCallback } from 'react';
import { UploadCloudIcon } from './Icons';

interface FileUploadProps {
  /**
   * 当用户选择一个文件后调用的回调函数。
   */
  onFileSelect: (file: File) => void;
}

/**
 * 一个支持拖放和点击上传的通用文件上传组件。
 */
export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all duration-300 ${isDragging ? 'border-indigo-500 bg-slate-700/50' : 'border-slate-600 hover:border-slate-500'}`}
    >
      <input 
        type="file" 
        id="file-upload" 
        className="hidden" 
        accept=".txt"
        onChange={handleFileChange}
        aria-label="File uploader"
      />
      <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer">
        <UploadCloudIcon className="w-12 h-12 text-slate-400 mb-4" />
        <p className="text-lg font-semibold text-slate-300">
          拖放 .txt 文件至此
        </p>
        <p className="text-slate-500">或点击浏览</p>
      </label>
    </div>
  );
};