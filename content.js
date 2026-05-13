/**
 * Content Script - Main entry point
 * Injected into https://web.telegram.org/*
 * Coordinates video detection, keyboard shortcuts, and overlay UI
 */

(function() {
  'use strict';

  // Module imports (simulated for clean architecture)
  const VideoDetector = {
    observer: null,
    videos: new WeakSet(),
    
    init() {
      this.setupMutationObserver();
      this.scanForVideos();
    },

    setupMutationObserver() {
      this.observer = new MutationObserver((mutations) => {
        let shouldScan = false;
        
        for (const mutation of mutations) {
          if (mutation.type === 'childList') {
            for (const node of mutation.addedNodes) {
              if (node.nodeType === Node.ELEMENT_NODE) {
                if (node.tagName === 'VIDEO' || node.querySelector?.('video')) {
                  shouldScan = true;
                  break;
                }
              }
            }
          }
        }
        
        if (shouldScan) {
          this.scanForVideos();
        }
      });

      this.observer.observe(document.body, {
        childList: true,
        subtree: true
      });
    },

    scanForVideos() {
      const videos = document.querySelectorAll('video');
      videos.forEach(video => {
        if (!this.videos.has(video)) {
          this.videos.add(video);
          this.onVideoFound(video);
        }
      });
    },

    onVideoFound(video) {
      console.log('[Telegram Video Enhancer] Video detected:', video.currentSrc || video.src);
      
      // Initialize keyboard handler for this video
      KeyboardHandler.registerVideo(video);
      
      // Create overlay controls
      OverlayUI.createForVideo(video);
      
      // Preserve preferred speed for this video
      video.dataset.tvePreferredRate = (video.playbackRate || 1.0).toString();
      
      // Mark video as enhanced
      video.dataset.tveEnhanced = 'true';
      
    }
  };

  const KeyboardHandler = {
    activeVideos: new Set(),
    lastActiveVideo: null,
    
    init() {
      document.addEventListener('keydown', this.handleKeyDown.bind(this), true);
      document.addEventListener('click', this.handleClick.bind(this), true);
    },

    registerVideo(video) {
      this.activeVideos.add(video);
      
      video.addEventListener('play', () => {
        this.lastActiveVideo = video;
        const preferred = parseFloat(video.dataset.tvePreferredRate);
        if (!Number.isNaN(preferred) && video.playbackRate !== preferred) {
          video.playbackRate = preferred;
        }
      });
      
      video.addEventListener('timeupdate', () => {
        this.lastActiveVideo = video;
      });
    },

    getTargetVideo() {
      // Return the most recently interacted video
      if (this.lastActiveVideo && !this.lastActiveVideo.paused) {
        return this.lastActiveVideo;
      }
      
      // Fallback to first playing video
      for (const video of this.activeVideos) {
        if (!video.paused) {
          return video;
        }
      }
      
      // Fallback to visible video in viewport
      for (const video of this.activeVideos) {
        const rect = video.getBoundingClientRect();
        if (rect.top >= 0 && rect.bottom <= window.innerHeight) {
          return video;
        }
      }
      
      return this.lastActiveVideo || this.activeVideos.values().next().value;
    },

    handleClick(e) {
      const video = e.target.closest('video');
      if (video) {
        this.lastActiveVideo = video;
      }
    },

    handleKeyDown(e) {
      const capsLockOn = e.getModifierState('CapsLock');
      
      // Only process arrow keys when CapsLock is ON
      if (!capsLockOn) return;
      
      const video = this.getTargetVideo();
      if (!video) return;

      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          e.stopPropagation();
          this.seekForward(video);
          break;
          
        case 'ArrowLeft':
          e.preventDefault();
          e.stopPropagation();
          this.seekBackward(video);
          break;
          
        case 'ArrowUp':
          e.preventDefault();
          e.stopPropagation();
          this.increaseSpeed(video);
          break;
          
        case 'ArrowDown':
          e.preventDefault();
          e.stopPropagation();
          this.decreaseSpeed(video);
          break;
      }
    },

    seekForward(video, seconds = 10) {
      const newTime = Math.min(video.currentTime + seconds, video.duration || Infinity);
      video.currentTime = newTime;
      this.showFeedback(video, `+${seconds}s (${this.formatTime(newTime)})`);
    },

    seekBackward(video, seconds = 10) {
      const newTime = Math.max(video.currentTime - seconds, 0);
      video.currentTime = newTime;
      this.showFeedback(video, `-${seconds}s (${this.formatTime(newTime)})`);
    },

    increaseSpeed(video) {
      const newRate = Math.min(video.playbackRate + 0.25, 4.0);
      video.playbackRate = newRate;
      video.dataset.tvePreferredRate = newRate.toString();
      this.showFeedback(video, `${newRate.toFixed(2)}x`);
    },

    decreaseSpeed(video) {
      const newRate = Math.max(video.playbackRate - 0.25, 0.25);
      video.playbackRate = newRate;
      video.dataset.tvePreferredRate = newRate.toString();
      this.showFeedback(video, `${newRate.toFixed(2)}x`);
    },

    formatTime(seconds) {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    showFeedback(video, message) {
      OverlayUI.showToast(video, message);
    }
  };


  const OverlayUI = {
    overlays: new WeakMap(),
    toasts: new WeakMap(),

    createForVideo(video) {
      if (this.overlays.has(video)) return;
      
      // Find container (Telegram's video wrapper)
      const container = this.findVideoContainer(video);
      if (!container) return;

      const overlay = this.buildOverlay(video);
      container.style.position = 'relative';
      container.appendChild(overlay);
      
      this.overlays.set(video, overlay);
      
      // Update overlay visibility based on video state
      this.setupVisibilityHandlers(video, overlay);
    },

    findVideoContainer(video) {
      // Try to find Telegram's media container
      let element = video;
      for (let i = 0; i < 5; i++) {
        element = element.parentElement;
        if (!element) break;
        
        // Look for common Telegram container classes or attributes
        if (element.classList.contains('media-container') ||
            element.classList.contains('video-player') ||
            element.querySelector(':scope > .video-player') ||
            element.dataset.tveContainer) {
          return element;
        }
      }
      
      // Fallback: use immediate parent if it's relatively positioned
      const parent = video.parentElement;
      if (parent && getComputedStyle(parent).position !== 'static') {
        return parent;
      }
      
      // Create wrapper if needed
      const wrapper = document.createElement('div');
      wrapper.dataset.tveContainer = 'true';
      wrapper.style.position = 'relative';
      wrapper.style.display = 'inline-block';
      video.parentNode.insertBefore(wrapper, video);
      wrapper.appendChild(video);
      return wrapper;
    },

    buildOverlay(video) {
      const overlay = document.createElement('div');
      overlay.className = 'tve-overlay';
      overlay.innerHTML = `
        <div class="tve-controls">
          <button class="tve-btn tve-toggle" title="Toggle Overlay">
            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-7-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
            <span>Hide</span>
          </button>
          <button class="tve-btn tve-backward" title="Backward 10s (CapsLock + Left)">
            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>
            <span>10s</span>
          </button>
          <button class="tve-btn tve-speed" title="Playback Speed">
            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
            <span class="tve-speed-value">1.0x</span>
          </button>
          <button class="tve-btn tve-forward" title="Forward 10s (CapsLock + Right)">
            <span>10s</span>
            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z"/></svg>
          </button>
          <button class="tve-btn tve-quality" title="Video Quality">
            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 13H5V5h14v11z"/><path fill="currentColor" d="M12 13h2v-2h-2v2zm-4 0h2v-2H8v2zm-4 0h2v-2H4v2z"/></svg>
            <span class="tve-quality-value">Auto</span>
          </button>
        </div>
        <div class="tve-speed-menu" style="display: none;">
          <button data-speed="0.5">0.5x</button>
          <button data-speed="0.75">0.75x</button>
          <button data-speed="1.0" class="active">1.0x</button>
          <button data-speed="1.25">1.25x</button>
          <button data-speed="1.5">1.5x</button>
          <button data-speed="2.0">2.0x</button>
        </div>
        <div class="tve-quality-menu" style="display: none;">
          <button data-quality="auto" class="active">Auto</button>
          <button data-quality="1080">1080p</button>
          <button data-quality="720">720p</button>
          <button data-quality="480">480p</button>
          <button data-quality="360">360p</button>
          <button data-quality="240">240p</button>
        </div>
      `;

      this.attachEventListeners(video, overlay);
      return overlay;
    },

    attachEventListeners(video, overlay) {
      // Always keep overlay visible so toggle button is accessible
      overlay.classList.add('tve-visible');
      
      // Toggle button - hides/shows all controls except the toggle button itself
      const toggleBtn = overlay.querySelector('.tve-toggle');
      const controlsDiv = overlay.querySelector('.tve-controls');
      const speedMenu = overlay.querySelector('.tve-speed-menu');
      const qualityMenu = overlay.querySelector('.tve-quality-menu');
      let controlsVisible = true;
      
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        controlsVisible = !controlsVisible;
        
        // Toggle visibility of all control buttons except the toggle button
        const allButtons = controlsDiv.querySelectorAll('.tve-btn:not(.tve-toggle)');
        allButtons.forEach(btn => {
          btn.style.display = controlsVisible ? 'flex' : 'none';
        });
        
        // Hide menus when hiding controls
        if (!controlsVisible) {
          speedMenu.style.display = 'none';
          qualityMenu.style.display = 'none';
        }
        
        toggleBtn.querySelector('span').textContent = controlsVisible ? 'Hide' : 'Show';
        this.showToast(video, controlsVisible ? 'Controls Shown' : 'Controls Hidden');
      });

      // Backward button
      overlay.querySelector('.tve-backward').addEventListener('click', (e) => {
        e.stopPropagation();
        KeyboardHandler.seekBackward(video);
      });

      // Forward button
      overlay.querySelector('.tve-forward').addEventListener('click', (e) => {
        e.stopPropagation();
        KeyboardHandler.seekForward(video);
      });

      // Speed button and menu (speedMenu already declared above)
      const speedBtn = overlay.querySelector('.tve-speed');
      const speedValue = overlay.querySelector('.tve-speed-value');

      speedBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = speedMenu.style.display !== 'none';
        speedMenu.style.display = isVisible ? 'none' : 'flex';
      });

      speedMenu.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const speed = parseFloat(btn.dataset.speed);
          video.playbackRate = speed;
          video.dataset.tvePreferredRate = speed.toString();
          speedValue.textContent = speed.toFixed(1) + 'x';
          
          // Update active state
          speedMenu.querySelectorAll('button').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          speedMenu.style.display = 'none';
          
          this.showToast(video, `${speed.toFixed(1)}x`);
        });
      });

      // Quality button and menu (qualityMenu already declared above)
      const qualityBtn = overlay.querySelector('.tve-quality');
      const qualityValue = overlay.querySelector('.tve-quality-value');

      qualityBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = qualityMenu.style.display !== 'none';
        qualityMenu.style.display = isVisible ? 'none' : 'flex';
        speedMenu.style.display = 'none';
      });

      qualityMenu.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const quality = btn.dataset.quality;
          qualityValue.textContent = quality === 'auto' ? 'Auto' : quality + 'p';
          qualityMenu.querySelectorAll('button').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          qualityMenu.style.display = 'none';
          this.setVideoQuality(video, quality);
          this.showToast(video, `Quality: ${quality === 'auto' ? 'Auto' : quality + 'p'}`);
        });
      });


      // Close menus when clicking elsewhere
      document.addEventListener('click', () => {
        speedMenu.style.display = 'none';
        qualityMenu.style.display = 'none';
      });

      // Update speed display when changed externally
      video.addEventListener('ratechange', () => {
        speedValue.textContent = video.playbackRate.toFixed(1) + 'x';
      });
    },

    setupVisibilityHandlers(video, overlay) {
      // Overlay is always visible now - no need to toggle on hover
      // Just hide menus on mouse leave
      const container = overlay.parentElement;
      
      container.addEventListener('mouseleave', () => {
        const speedMenu = overlay.querySelector('.tve-speed-menu');
        const qMenu = overlay.querySelector('.tve-quality-menu');
        if (speedMenu) speedMenu.style.display = 'none';
        if (qMenu) qMenu.style.display = 'none';
      });
    },

    showToast(video, message) {
      let toast = this.toasts.get(video);
      
      if (!toast) {
        toast = document.createElement('div');
        toast.className = 'tve-toast';
        video.parentElement.appendChild(toast);
        this.toasts.set(video, toast);
      }
      
      toast.textContent = message;
      toast.classList.add('tve-toast-visible');
      
      clearTimeout(toast._timeout);
      toast._timeout = setTimeout(() => {
        toast.classList.remove('tve-toast-visible');
      }, 1500);
    },

    showToastGlobal(message) {
      let toast = document.querySelector('.tve-global-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.className = 'tve-toast tve-global-toast';
        document.body.appendChild(toast);
      }
      
      toast.textContent = message;
      toast.classList.add('tve-toast-visible');
      
      clearTimeout(toast._timeout);
      toast._timeout = setTimeout(() => {
        toast.classList.remove('tve-toast-visible');
      }, 1500);
    },


    setVideoQuality(video, quality) {
      const sources = video.querySelectorAll('source');
      if (sources.length === 0) {
        console.log('[Telegram Video Enhancer] No alternative quality sources available');
        return;
      }
      const currentTime = video.currentTime;
      const wasPlaying = !video.paused;
      let targetSource = null;
      if (quality === 'auto') {
        targetSource = sources[0];
      } else {
        const qualityNum = parseInt(quality);
        for (const source of sources) {
          const src = source.src || '';
          const label = source.getAttribute('label') || '';
          const res = source.getAttribute('res') || '';
          if (label.includes(quality) || res === quality || src.includes(quality + 'p') || src.includes('_' + quality)) {
            targetSource = source;
            break;
          }
        }
        if (!targetSource) {
          targetSource = sources[Math.min(sources.length - 1, Math.floor(qualityNum / 360))] || sources[0];
        }
      }
      if (targetSource && targetSource.src !== video.src) {
        video.src = targetSource.src;
        video.currentTime = currentTime;
        if (wasPlaying) {
          video.play().catch(() => {});
        }
      }
    },

  };

  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      KeyboardHandler.init();
      VideoDetector.init();
    });
  } else {
    KeyboardHandler.init();
    VideoDetector.init();
  }

  console.log('[Telegram Video Enhancer] Content script loaded');
})();
