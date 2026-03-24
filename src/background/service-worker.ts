chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EXTRACT_JOB_FROM_POPUP') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.id) {
        sendResponse({
          type: 'EXTRACT_JOB_RESULT',
          data: null,
          error: 'No active tab found',
        });
        return;
      }

      chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT_JOB' }, (response) => {
        if (chrome.runtime.lastError) {
          chrome.scripting.executeScript(
            {
              target: { tabId: tab.id! },
              files: ['content.js'],
            },
            () => {
              if (chrome.runtime.lastError) {
                sendResponse({
                  type: 'EXTRACT_JOB_RESULT',
                  data: null,
                  error: `Cannot access this page. ${chrome.runtime.lastError.message}`,
                });
                return;
              }

              setTimeout(() => {
                chrome.tabs.sendMessage(tab.id!, { type: 'EXTRACT_JOB' }, (retryResponse) => {
                  if (chrome.runtime.lastError) {
                    sendResponse({
                      type: 'EXTRACT_JOB_RESULT',
                      data: null,
                      error: 'Content script not responding after injection',
                    });
                  } else {
                    sendResponse(retryResponse);
                  }
                });
              }, 200);
            },
          );
        } else {
          sendResponse(response);
        }
      });
    });
    return true;
  }
});

chrome.action.onClicked.addListener((_tab) => {
  // Popup handles the UI; this is a no-op if default_popup is set
});
