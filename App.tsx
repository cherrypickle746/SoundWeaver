import React, { useState, useCallback } from 'react';
import { InputTabs } from './components/InputTabs';
import { Header } from './components/Header';
import { ContentDisplay } from './components/ContentDisplay';
import { Footer } from './components/Footer';
import { extractArticle } from './services/articleExtractor';

/**
 * 应用主组件，负责整体布局、文件处理和状态管理。
 */
function App(): React.ReactNode {
  const [textContent, setTextContent] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  /**
   * 重置应用状态，用于上传新文件或提取新网址。
   */
  const handleReset = useCallback(() => {
    setTextContent('');
    setFileName('');
    setError(null);
    setIsLoading(false);
  }, []);

  /**
   * 处理文件选择和读取。
   * @param file 用户选择的 .txt 文件。
   */
  const handleFileSelect = useCallback((file: File) => {
    handleReset();
    if (!file.type.match('text/plain')) {
      setError('文件类型无效，请上传 .txt 文件。');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setTextContent(text);
      setFileName(file.name.replace(/\.[^/.]+$/, ''));
    };
    reader.onerror = () => {
        setError('读取文件失败。');
    }
    reader.readAsText(file);
  }, [handleReset]);

  /**
   * 处理URL提交和文章提取。
   * @param url The URL from which to extract the article.
   */
  const handleUrlSubmit = useCallback(async (url: string) => {
    handleReset();
    setIsLoading(true);
    try {
      const article = await extractArticle(url);
      setTextContent(article.content);
      setFileName(article.title);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('发生未知错误。');
      }
    } finally {
      setIsLoading(false);
    }
  }, [handleReset]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl mx-auto">
        <Header />
        <main className="bg-slate-800/50 rounded-2xl shadow-2xl p-6 md:p-8 backdrop-blur-sm border border-slate-700">
          {textContent ? (
            <ContentDisplay
              fileName={fileName}
              textContent={textContent}
              onReset={handleReset}
            />
          ) : (
            <InputTabs 
              onFileSelect={handleFileSelect}
              onUrlSubmit={handleUrlSubmit}
              isLoading={isLoading}
            />
          )}

          {error && !isLoading && (
            <div className="mt-4 text-center text-red-400 bg-red-900/50 p-3 rounded-lg">
              {error}
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
}

export default App;
