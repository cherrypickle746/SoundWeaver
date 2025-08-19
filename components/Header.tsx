import React from 'react';

/**
 * 应用的静态页头组件。
 */
export const Header: React.FC = () => (
  <header className="text-center mb-8">
    <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
      TTS Audio Player
    </h1>
    <p className="text-lg text-slate-400">
      上传 .txt 文件或提取网址内容，并使用系统语音进行朗读。
    </p>
  </header>
);
