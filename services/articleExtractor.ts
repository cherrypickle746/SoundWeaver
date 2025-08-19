/**
 * 从 woshipm.com 网址提取文章标题和内容。
 * @param url 文章的URL。
 * @returns 返回一个Promise，解析为一个包含标题和内容的对象。
 */
export const extractArticle = async (url: string): Promise<{ title: string; content: string }> => {
  // 1. 验证URL
  if (!url.startsWith('https://www.woshipm.com/')) {
    throw new Error('网址无效，请输入 "www.woshipm.com" 的文章链接。');
  }

  // 2. 使用CORS代理来获取HTML
  const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;

  let htmlText: string;
  try {
    const response = await fetch(proxyUrl);
    if (!response.ok) {
      throw new Error(`无法访问网址，服务器返回状态: ${response.status}`);
    }
    htmlText = await response.text();
  } catch (error) {
    console.error('Fetch error:', error);
    throw new Error('网络请求失败，请检查你的网络连接或稍后再试。');
  }

  // 3. 解析HTML并提取内容
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, 'text/html');

    const titleElement = doc.querySelector('h2.article--title');
    const contentElement = doc.querySelector('div.article--content');

    if (!titleElement || !contentElement) {
      throw new Error('无法解析文章内容，请确保网址正确且文章格式未改变。');
    }

    // 在提取内容前，先移除版权声明部分
    const copyrightElement = contentElement.querySelector('div.article--copyright');
    if (copyrightElement) {
      copyrightElement.remove();
    }

    const title = titleElement.textContent?.trim() || '无标题';
    
    // 遍历段落以构建内容，保留换行符
    const paragraphs = Array.from(contentElement.querySelectorAll('p'));
    const content = paragraphs.map(p => p.textContent?.trim()).join('\n\n');

    if (!content) {
        throw new Error('文章内容为空，无法提取。');
    }

    return { title, content };
  } catch (error) {
    console.error('Parsing error:', error);
    throw error instanceof Error ? error : new Error('解析HTML时发生未知错误。');
  }
};