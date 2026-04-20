/**
 * Telegram Downloader A Version - Based on SuperZombi's approach
 * Handles Telegram Web A version (web.telegram.org/a/)
 */

(function() {
  'use strict';

  if (window.TG_DOWNLOADER_A_EXECUTED) return;
  window.TG_DOWNLOADER_A_EXECUTED = true;

  var processingDownloads = [];

  // Wait for MediaViewer to appear
  window.TelegramDownloaderCore.onAppear("#MediaViewer", mediaContainer => {
    let mediaButtons = mediaContainer.querySelector(".MediaViewerActions");
    if (!mediaButtons || mediaButtons.querySelector("button .icon-download")) return;

    // Create download button
    let div = document.createElement("div");
    div.innerHTML = `<button type="button" class="Button smaller translucent-white round" aria-label="Download" title="Download" style="margin-right: 8px;"><i class="icon icon-download"></i></button>`;
    let button = div.querySelector("button");
    button.onclick = () => download_action(button);
    mediaButtons.prepend(button);

    async function download_action(button) {
      let mediaContent = mediaContainer.querySelector(".MediaViewerSlide--active .MediaViewerContent");
      let mediaElement = mediaContent.querySelector("video, img");
      
      if (mediaElement instanceof HTMLImageElement) {
        window.TelegramDownloaderCore.downloadImage(mediaElement.src);
        showNotification('Image downloaded successfully!');
      } else if (mediaElement instanceof HTMLVideoElement) {
        button.innerHTML = `<div class="ProgressSpinner size-s"><i class="icon icon-close" aria-hidden="true"></i>
        <svg viewBox="0 0 200 200" width="50" height="50" style="--progress: 0" class="circular-progress">
        <circle class="bg"></circle><circle class="fg"></circle></svg></div>`;
        
        let progressEl = button.querySelector(".circular-progress");
        let thumb = await getThumb(mediaElement);
        
        const { id, abort } = window.TelegramDownloaderCore.downloadVideo(mediaElement.src, {
          "progress": on_progress(progressEl),
          "onCreate": (file_id, filename) => on_create(file_id, filename, thumb),
          "onComplete": file_id => {
            initialDownloadButton(button);
            on_complete(file_id);
            showNotification('Video downloaded successfully!');
          },
          "onAbort": (file_id, reason) => {
            initialDownloadButton(button);
            on_abort(file_id, reason);
            showNotification('Download cancelled: ' + reason);
          }
        });
        
        button.onclick = () => abort();
        processingDownloads.push({ "id": id, "abort": abort });
      }
    }

    function initialDownloadButton(button) {
      button.innerHTML = `<i class="icon icon-download"></i>`;
      button.onclick = () => download_action(button);
    }

    function on_create(file_id, filename, thumbnail) {
      window.postMessage({ 
        from: "TG_DOWNLOADER", 
        message: {
          "event": "new",
          "id": file_id,
          "filename": filename,
          "thumbnail": thumbnail
        }
      });
      
      console.log(`[Telegram Downloader] Download started: ${filename}`);
    }

    function on_progress(element) {
      return (file_id, percent) => {
        element.style.setProperty("--progress", percent);
        window.postMessage({ 
          from: "TG_DOWNLOADER", 
          message: {
            "event": "progress",
            "id": file_id,
            "percent": percent
          }
        });
      };
    }

    function on_complete(file_id) {
      window.postMessage({ 
        from: "TG_DOWNLOADER", 
        message: {
          "event": "complete",
          "id": file_id
        }
      });
      removeDownloadFromArray(file_id);
    }

    function on_abort(file_id, reason = "") {
      window.postMessage({ 
        from: "TG_DOWNLOADER", 
        message: {
          "event": "abort",
          "id": file_id,
          "reason": reason
        }
      });
      removeDownloadFromArray(file_id);
    }
  });

  function getThumb(videoEl) {
    return new Promise(resolve => {
      let computedStyle = window.getComputedStyle(videoEl);
      let imageUrl = computedStyle.backgroundImage.slice(4, -1).replace(/"/g, "");
      if (!imageUrl.startsWith("blob")) return resolve("");
      
      fetch(imageUrl).then(res => res.blob()).then(blob => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      }).catch(_ => resolve(""));
    });
  }

  function removeDownloadFromArray(dwnlId) {
    processingDownloads = processingDownloads.filter(o => o.id != dwnlId);
  }

  window.addEventListener("message", (event) => {
    if (event.data.from === "TG_DOWNLOADER_POPUP") {
      let message = event.data.message;
      let dwnl = processingDownloads.find(o => o.id == message.id);
      if (dwnl) {
        dwnl.abort();
      }
    }
  });

  function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #4CAF50;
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

    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.opacity = '0';
      notification.style.transition = 'opacity 0.3s ease';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  console.log('[Telegram Downloader A] Loaded for Web A version');
})();
