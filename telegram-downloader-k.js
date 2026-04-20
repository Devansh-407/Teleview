/**
 * Telegram Downloader K Version - Based on SuperZombi's approach
 * Handles Telegram Web K version (web.telegram.org/k/)
 */

(function() {
  'use strict';

  if (window.TG_DOWNLOADER_K_EXECUTED) return;
  window.TG_DOWNLOADER_K_EXECUTED = true;

  // Wait for media viewer aspecter to appear
  window.TelegramDownloaderCore.onAppear(".media-viewer-aspecter", aspecter => {
    let mediaContainer = aspecter.closest(".media-viewer-whole");
    let mediaButtons = mediaContainer.querySelector(".media-viewer-topbar .media-viewer-buttons");
    let downloadButton = mediaButtons.querySelector("button.btn-icon.quality-download-options-button-menu.hide");
    
    if (downloadButton) {
      // Show the hidden download button
      downloadButton.classList.remove("hide");
      console.log('[Telegram Downloader K] Unhidden download button');
    } else {
      // Create custom download button if not found
      let customButton = document.createElement("button");
      customButton.className = "btn-icon custom-download-btn";
      customButton.innerHTML = `<i class="icon icon-download"></i>`;
      customButton.title = "Download";
      customButton.style.cssText = `
        background: rgba(255, 255, 255, 0.1);
        border: none;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        margin-left: 8px;
        color: white;
      `;
      
      customButton.onclick = () => handleDownload(mediaContainer);
      mediaButtons.appendChild(customButton);
      console.log('[Telegram Downloader K] Created custom download button');
    }
  });

  function handleDownload(mediaContainer) {
    let mediaElement = mediaContainer.querySelector("video, img");
    
    if (!mediaElement) {
      showNotification('No media found', 'error');
      return;
    }

    if (mediaElement instanceof HTMLImageElement) {
      window.TelegramDownloaderCore.downloadImage(mediaElement.src);
      showNotification('Image downloaded successfully!');
    } else if (mediaElement instanceof HTMLVideoElement) {
      // For K version, we'll use a simpler approach
      let videoSrc = mediaElement.src || mediaElement.currentSrc;
      
      if (videoSrc) {
        // Create download link
        const a = document.createElement("a");
        a.href = videoSrc;
        a.download = window.TelegramDownloaderCore.randomFileName("mp4");
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        showNotification('Video download started!');
        console.log('[Telegram Downloader K] Download started for:', videoSrc);
      } else {
        showNotification('Video source not found', 'error');
      }
    }
  }

  function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'error' ? '#f44336' : '#4CAF50'};
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      z-index: 10000;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.opacity = '0';
      notification.style.transition = 'opacity 0.3s ease';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  console.log('[Telegram Downloader K] Loaded for Web K version');
})();
