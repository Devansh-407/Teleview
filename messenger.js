/**
 * Messenger Script - Based on SuperZombi's approach
 * Handles communication between content script and injected scripts
 */

window.addEventListener("message", (event) => {
  if (event.source !== window && event.origin !== "https://web.telegram.org") return;

  if (event.data.from === "TG_DOWNLOADER") {
    try {
      chrome.runtime.sendMessage(event.data.message);
    } catch (error) {
      console.error('[Messenger] Error sending message to background:', error);
    }
  }
});

try {
  chrome.runtime.onMessage.addListener((msg, sender, res) => {
    if (msg.from == "background") {
      window.postMessage({from: "TG_DOWNLOADER_POPUP", message: msg.message});
    }
  });
} catch (error) {
  console.error('[Messenger] Error setting up message listener:', error);
}

console.log('[Messenger] Communication layer loaded');
