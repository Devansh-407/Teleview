# Teleview - Telegram Media Downloader & Video Enhancer

A powerful Chrome extension that enhances Telegram Web with advanced video controls and **downloads media from private groups where downloading is prohibited**.

## Features

### Downloading Restricted Media
- **Download videos and photos** from private Telegram groups/channels
- **Bypass download restrictions** in groups where downloading is disabled
- **Support for both Telegram Web A and K versions**
- **Automatic detection** of downloadable media
- **Background download management** with progress tracking
- **Original quality preservation** for downloaded content

### Video Lecture Downloads
- **Perfect for educational content** - download video lectures from private study groups
- **Bulk download support** for multiple media files
- **Smart file naming** with metadata preservation
- **Thumbnail extraction** for video previews
- **Resume capability** for interrupted downloads

### Enhanced Video Player
- **Custom overlay controls** on every Telegram video
- **Keyboard shortcuts** for navigation (when CapsLock is ON):
  - `CapsLock + Left` Seek backward 10 seconds
  - `CapsLock + Right` Seek forward 10 seconds  
  - `CapsLock + Up` Increase playback speed
  - `CapsLock + Down` Decrease playback speed
- **Speed controls** (0.25x to 4.0x)
- **Quality selection** (when available)
- **Volume controls** with mute functionality
- **Fullscreen support**
- **Toggle overlay visibility** with hide/show controls

## Usage

### Downloading from Private Groups
1. **Open any private Telegram group or channel** where downloads are disabled
2. **The extension automatically detects** downloadable media
3. **Right-click on any media file** to see download options
4. **Use the download button** that appears on media items
5. **Monitor download progress** in the extension popup
6. **Access downloaded files** in your browser's default download folder

### Video Lecture Downloads (Educational Use)
- **Study Groups**: Download lectures from private educational groups
- **Course Materials**: Save video tutorials and explanations
- **Offline Learning**: Download content for offline study
- **Quality Preservation**: Maintain original video quality for learning

### Video Controls Enhancement
- **Hover over any video** to see overlay controls
- **Use keyboard shortcuts** with CapsLock ON for precise control
- **Click the overlay buttons** for direct video manipulation
- **Toggle overlay visibility** with the hide/show button

### Keyboard Shortcuts (CapsLock Mode)
When **CapsLock is ON**, arrow keys control the video:

| Shortcut | Action |
|----------|--------|
| `CapsLock + Right` | Forward 10 seconds |
| `CapsLock + Left` | Backward 10 seconds |
| `CapsLock + Up` | Increase playback speed (+0.25x) |
| `CapsLock + Down` | Decrease playback speed (-0.25x) |

When **CapsLock is OFF**, arrow keys function normally for Telegram navigation.

## Installation

### From Source (Developer Mode)
1. **Download/clone** this repository
2. **Open Chrome** and go to `chrome://extensions/`
3. **Enable "Developer mode"** (top right toggle)
4. **Click "Load unpacked"** and select the `teleview` folder
5. **Navigate to** `https://web.telegram.org/`
6. **Start downloading** from private groups immediately

### Chrome Web Store
*(Coming soon)*

## Technical Details

### Download System
The extension uses advanced techniques to bypass download restrictions:

```javascript
// Core download functionality
- Blob URL extraction from video elements
- Direct media URL interception
- Background script download management
- Progress tracking and error handling
- File metadata preservation
```

### Video Enhancement System
- **MutationObserver** for dynamic video detection
- **Overlay UI** with custom controls
- **Keyboard event handling** with CapsLock detection
- **Cross-browser compatibility** (Chrome, Edge, Firefox)
- **Responsive design** for mobile and desktop

### Private Group Access
- **Telegram Web A/K version detection**
- **Script injection** into main world context
- **Media element scanning** and URL extraction
- **Download queue management**
- **Error recovery** and retry mechanisms

## Project Structure
```
teleview/
  manifest.json              # Extension configuration
  background.js              # Service worker for downloads
  content.js                 # Video enhancement logic
  messenger.js               # Communication layer
  telegram-downloader-core.js # Core download functionality
  telegram-downloader-a.js   # Telegram Web A support
  telegram-downloader-k.js   # Telegram Web K support
  player.html                # Custom media player
  player.js                  # Player logic
  styles.css                 # Overlay controls styling
  icons/                     # Extension icons
  README.md                  # This file
```

## Permissions

The extension requires:
- `scripting` - Inject scripts into Telegram pages
- `host_permissions` for `https://web.telegram.org/*`
- Background service worker for download management

## Browser Compatibility

- **Chrome** (Manifest V3) - Fully supported
- **Edge** (Chromium-based) - Fully supported
- **Firefox** - With minor modifications
- **Opera** (Chromium-based) - Fully supported

## Troubleshooting

### Downloads not working?
1. **Refresh Telegram page** and try again
2. **Check extension permissions** in Chrome settings
3. **Ensure you're in the correct Telegram version** (A or K)
4. **Check console** for error messages

### Video controls not appearing?
1. **Refresh the page** with videos
2. **Click on a video** to focus it
3. **Ensure CapsLock is ON** for keyboard shortcuts
4. **Check if other extensions** are interfering

### Can't download from private groups?
1. **Verify group access** - you must be a member
2. **Check download restrictions** in the group
3. **Try refreshing** the group page
4. **Check browser permissions** for downloads

## Educational Use Cases

### Students & Teachers
- **Download lecture videos** from private course groups
- **Save tutorial content** for offline study
- **Archive educational materials** from private channels
- **Create personal libraries** of course content

### Online Learning
- **Backup important lectures** from private study groups
- **Download supplementary materials** alongside videos
- **Organize content** by subject or course
- **Study offline** without internet dependency

## Legal & Ethical Considerations

**Important**: This extension is designed for:
- **Personal educational use** and learning
- **Content you have legitimate access to**
- **Backup purposes** for materials you own
- **Offline study** and research

**Please respect**:
- **Copyright laws** and intellectual property
- **Terms of service** of Telegram and content providers
- **Privacy rights** of content creators
- **Educational fair use** principles

## Development

### Testing
1. Load the extension in Chrome Developer Mode
2. Navigate to a private Telegram group with media
3. Test download functionality on various media types
4. Verify video controls work on different video formats

### Debugging
- **Content Script**: Open DevTools on Telegram Web page
- **Background Script**: Go to `chrome://extensions/` -> Service Worker -> inspect
- **Downloads**: Check Chrome's download manager for progress

## License

MIT License - Feel free to use and modify for educational purposes!

## Credits

Created for enhancing Telegram Web experience with focus on educational content accessibility.

---

**Disclaimer**: This extension is not affiliated with Telegram. Use responsibly and respect content creators' rights. This tool is intended for legitimate educational and personal use only.
