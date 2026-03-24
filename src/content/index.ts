import { extractJobDescription } from './extractors';

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'EXTRACT_JOB') {
    try {
      const result = extractJobDescription();
      sendResponse({
        type: 'EXTRACT_JOB_RESULT',
        data: result,
      });
    } catch (error) {
      sendResponse({
        type: 'EXTRACT_JOB_RESULT',
        data: null,
        error: error instanceof Error ? error.message : 'Extraction failed',
      });
    }
  }

  if (message.type === 'PING') {
    sendResponse({ type: 'PONG' });
  }

  return true;
});
