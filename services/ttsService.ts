/**
 * 将长文本智能地分割成适合语音合成API处理的较小文本块。
 * 这有助于绕过单个utterance的字符限制，并提供更快的首播放响应。
 * 
 * 分割策略：
 * 1. 如果文本长度小于安全阈值（200字符），则直接返回。
 * 2. 优先在句子末尾（。！？.?!）进行分割。
 * 3. 如果找不到标点，则在最后一个空格处分割。
 * 4. 如果连空格都没有，则在达到最大长度时硬性切分。
 * 
 * @param text The full text to be chunked.
 * @returns An array of text chunks.
 */
export const chunkText = (text: string): string[] => {
  const chunks: string[] = [];
  const maxLength = 200; // 每个话语块的安全最大长度
  let remainingText = text;

  while (remainingText.length > 0) {
    if (remainingText.length <= maxLength) {
      chunks.push(remainingText);
      break;
    }

    let splitPos = -1;
    // 优先寻找中英文句末标点
    for (const punc of ['。', '！', '？', '.', '!', '?']) {
        const pos = remainingText.lastIndexOf(punc, maxLength - 1);
        if (pos > splitPos) {
            splitPos = pos;
        }
    }

    // 如果没有找到标点，尝试在最后一个空格处分割
    if (splitPos === -1) {
      splitPos = remainingText.lastIndexOf(' ', maxLength - 1);
    }
    
    // 如果连空格都没有，则强制分割
    if (splitPos === -1) {
      splitPos = maxLength - 1;
    }

    chunks.push(remainingText.substring(0, splitPos + 1));
    remainingText = remainingText.substring(splitPos + 1);
  }

  return chunks.filter(chunk => chunk.trim().length > 0);
};