/**
 * Custom Video Player Logic
 * Handles keyboard shortcuts, custom controls, and video playback
 */

(function() {
  'use strict';

  // DOM Elements
  const video = document.getElementById('video');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const backwardBtn = document.getElementById('backwardBtn');
  const forwardBtn = document.getElementById('forwardBtn');
  const progressContainer = document.getElementById('progressContainer');
  const progressBar = document.getElementById('progressBar');
  const timeDisplay = document.getElementById('timeDisplay');
  const volumeSlider = document.getElementById('volumeSlider');
  const muteBtn = document.getElementById('muteBtn');
  const volumeIcon = document.getElementById('volumeIcon');
  const muteIcon = document.getElementById('muteIcon');
  const speedUp = document.getElementById('speedUp');
  const speedDown = document.getElementById('speedDown');
  const speedValue = document.getElementById('speedValue');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const toast = document.getElementById('toast');
  const loading = document.getElementById('loading');
  const controls = document.querySelector('.controls');
  const toggleControlsBtn = document.getElementById('toggleControlsBtn');
  const hideIcon = document.getElementById('hideIcon');
  const showIcon = document.getElementById('showIcon');
  const showControlsBtn = document.getElementById('showControlsBtn');

  // State
  let isDraggingProgress = false;
  let lastVolume = 1;

  // Initialize
  function init() {
    loadVideoFromURL();
    setupEventListeners();
    setupKeyboardShortcuts();
  }

  // Load video from URL parameter
  function loadVideoFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const src = urlParams.get('src');

    if (!src) {
      showToast('No video source provided');
      return;
    }

    const decodedSrc = decodeURIComponent(src);
    
    // Check if this is a Telegram stream URL that requires authentication
    if (decodedSrc.includes('web.telegram.org/k/stream')) {
      loading.classList.remove('active');
      showTelegramStreamError(decodedSrc);
      return;
    }

    loading.classList.add('active');
    video.src = decodedSrc;
    
    video.addEventListener('loadeddata', () => {
      loading.classList.remove('active');
      updateTimeDisplay();
    }, { once: true });

    video.addEventListener('error', () => {
      loading.classList.remove('active');
      showToast('Error loading video');
    });
  }

  function showTelegramError() {
    const errorDiv = document.createElement('div');
    errorDiv.innerHTML = `
      <div style="
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0,0,0,0.9);
        color: white;
        padding: 30px;
        border-radius: 12px;
        text-align: center;
        max-width: 400px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      ">
        <h3 style="margin: 0 0 15px 0;">Telegram Video</h3>
        <p style="margin: 0 0 20px 0; line-height: 1.5;">
          Telegram videos require authentication and cannot be played in the external player.
        </p>
        <p style="margin: 0; font-size: 13px; color: #aaa;">
          Please use the keyboard shortcuts (CapsLock + Arrow keys) directly in Telegram Web.
        </p>
      </div>
    `;
    document.body.appendChild(errorDiv);
  }

  // Event Listeners
  function setupEventListeners() {
    // Play/Pause
    playPauseBtn.addEventListener('click', togglePlayPause);
    video.addEventListener('click', togglePlayPause);

    // Seek buttons
    backwardBtn.addEventListener('click', () => seek(-10));
    forwardBtn.addEventListener('click', () => seek(10));

    // Progress bar
    progressContainer.addEventListener('click', handleProgressClick);
    progressContainer.addEventListener('mousedown', startDrag);
    document.addEventListener('mousemove', handleDrag);
    document.addEventListener('mouseup', stopDrag);

    // Video time update
    video.addEventListener('timeupdate', updateProgress);
    video.addEventListener('loadedmetadata', updateTimeDisplay);
    video.addEventListener('play', updatePlayIcon);
    video.addEventListener('pause', updatePlayIcon);
    video.addEventListener('ended', () => {
      showToast('Video ended');
    });

    // Volume
    volumeSlider.addEventListener('input', handleVolumeChange);
    muteBtn.addEventListener('click', toggleMute);

    // Speed controls
    speedUp.addEventListener('click', () => changeSpeed(0.25));
    speedDown.addEventListener('click', () => changeSpeed(-0.25));
    video.addEventListener('ratechange', updateSpeedDisplay);

    // Fullscreen
    fullscreenBtn.addEventListener('click', toggleFullscreen);

    // Double click to fullscreen
    video.addEventListener('dblclick', toggleFullscreen);

    // Toggle controls visibility
    toggleControlsBtn.addEventListener('click', toggleControls);

    // Show controls button (appears below progress bar)
    showControlsBtn.addEventListener('click', showControls);
  }

  // Toggle controls visibility
  let controlsVisible = true;
  function toggleControls() {
    controlsVisible = !controlsVisible;
    if (controlsVisible) {
      showControls();
    } else {
      hideControls();
    }
  }

  function hideControls() {
    controls.classList.add('hidden');
    hideIcon.style.display = 'none';
    showIcon.style.display = 'block';
    showControlsBtn.classList.add('visible');
    showToast('Controls Hidden');
  }

  function showControls() {
    controls.classList.remove('hidden');
    hideIcon.style.display = 'block';
    showIcon.style.display = 'none';
    showControlsBtn.classList.remove('visible');
    showToast('Controls Shown');
  }

  // Keyboard Shortcuts
  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ignore if typing in an input
      if (e.target.tagName === 'INPUT') return;

      const capsLockOn = e.getModifierState('CapsLock');

      switch (e.key) {
        case ' ':
          e.preventDefault();
          togglePlayPause();
          break;

        case 'ArrowRight':
          if (capsLockOn || e.ctrlKey) {
            e.preventDefault();
            seek(10);
          }
          break;

        case 'ArrowLeft':
          if (capsLockOn || e.ctrlKey) {
            e.preventDefault();
            seek(-10);
          }
          break;

        case 'ArrowUp':
          if (capsLockOn || e.ctrlKey) {
            e.preventDefault();
            changeSpeed(0.25);
          }
          break;

        case 'ArrowDown':
          if (capsLockOn || e.ctrlKey) {
            e.preventDefault();
            changeSpeed(-0.25);
          }
          break;

        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;

        case 'm':
        case 'M':
          e.preventDefault();
          toggleMute();
          break;

        case '0':
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9':
          e.preventDefault();
          const percent = parseInt(e.key) * 10;
          video.currentTime = (video.duration || 0) * (percent / 100);
          showToast(`${percent}%`);
          break;
      }
    });
  }

  // Control Functions
  function togglePlayPause() {
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  }

  function updatePlayIcon() {
    if (video.paused) {
      playIcon.style.display = 'block';
      pauseIcon.style.display = 'none';
    } else {
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'block';
    }
  }

  function seek(seconds) {
    const newTime = Math.max(0, Math.min(video.currentTime + seconds, video.duration || 0));
    video.currentTime = newTime;
    
    const direction = seconds > 0 ? '⏩' : '⏪';
    showToast(`${direction} ${Math.abs(seconds)}s (${formatTime(newTime)})`);
  }

  function updateProgress() {
    if (!isDraggingProgress) {
      const percent = (video.currentTime / (video.duration || 1)) * 100;
      progressBar.style.width = `${percent}%`;
    }
    updateTimeDisplay();
  }

  function handleProgressClick(e) {
    const rect = progressContainer.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    video.currentTime = percent * (video.duration || 0);
  }

  function startDrag(e) {
    isDraggingProgress = true;
    handleDrag(e);
  }

  function handleDrag(e) {
    if (!isDraggingProgress) return;
    
    const rect = progressContainer.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    progressBar.style.width = `${percent * 100}%`;
  }

  function stopDrag(e) {
    if (!isDraggingProgress) return;
    
    const rect = progressContainer.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    video.currentTime = percent * (video.duration || 0);
    
    isDraggingProgress = false;
  }

  function updateTimeDisplay() {
    const current = formatTime(video.currentTime);
    const duration = formatTime(video.duration || 0);
    timeDisplay.textContent = `${current} / ${duration}`;
  }

  function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00';
    
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  function handleVolumeChange(e) {
    video.volume = e.target.value;
    video.muted = false;
    updateVolumeIcon();
  }

  function adjustVolume(delta) {
    const newVolume = Math.max(0, Math.min(1, video.volume + delta));
    video.volume = newVolume;
    volumeSlider.value = newVolume;
    showToast(`🔊 ${Math.round(newVolume * 100)}%`);
  }

  function toggleMute() {
    if (video.muted) {
      video.muted = false;
      video.volume = lastVolume || 1;
      volumeSlider.value = video.volume;
    } else {
      lastVolume = video.volume;
      video.muted = true;
      volumeSlider.value = 0;
    }
    updateVolumeIcon();
  }

  function updateVolumeIcon() {
    if (video.muted || video.volume === 0) {
      volumeIcon.style.display = 'none';
      muteIcon.style.display = 'block';
    } else {
      volumeIcon.style.display = 'block';
      muteIcon.style.display = 'none';
    }
  }

  function changeSpeed(delta) {
    const newRate = Math.max(0.25, Math.min(4.0, video.playbackRate + delta));
    video.playbackRate = newRate;
  }

  function updateSpeedDisplay() {
    speedValue.textContent = `${video.playbackRate.toFixed(2)}x`;
    showToast(`⚡ ${video.playbackRate.toFixed(2)}x`);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }

  // Show Telegram stream error with better messaging
  function showTelegramStreamError(streamUrl) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #1a1a1a;
      color: white;
      padding: 30px;
      border-radius: 12px;
      text-align: center;
      max-width: 400px;
      z-index: 10000;
    `;
    
    errorDiv.innerHTML = `
      <h2 style="margin: 0 0 15px 0; color: #ff6b6b;">🔒 Telegram Stream Detected</h2>
      <p style="margin: 0 0 20px 0; line-height: 1.5;">
        This video requires Telegram authentication and cannot be played in the external player.
      </p>
      <p style="margin: 0 0 20px 0; font-size: 14px; opacity: 0.8;">
        Please play this video directly in Telegram Web.
      </p>
      <button onclick="this.parentElement.remove()" style="
        background: #0088cc;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
      ">Close</button>
    `;
    
    document.body.appendChild(errorDiv);
  }

  // Toast notification
  let toastTimeout;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('visible');
    }, 1500);
  }

  // Initialize player
  init();
})();
