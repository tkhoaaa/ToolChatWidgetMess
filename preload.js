// preload.js
window.addEventListener('DOMContentLoaded', () => {
  const dragBarHeight = 36; // Number for calculations
  
  // 1. Create a custom drag bar
  const dragBar = document.createElement('div');
  dragBar.style.position = 'fixed';
  dragBar.style.top = '0';
  dragBar.style.left = '0';
  dragBar.style.width = '100%';
  dragBar.style.height = dragBarHeight + 'px';
  dragBar.style.webkitAppRegion = 'drag';
  dragBar.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
  dragBar.style.borderBottom = '1px solid rgba(0, 0, 0, 0.1)';
  dragBar.style.zIndex = '999999';
  dragBar.style.display = 'flex';
  dragBar.style.alignItems = 'center';
  dragBar.style.justifyContent = 'space-between';
  dragBar.style.padding = '0 10px';
  dragBar.style.boxSizing = 'border-box';
  dragBar.style.fontFamily = 'system-ui, -apple-system, sans-serif';

  const isDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (isDarkMode) {
    dragBar.style.backgroundColor = 'rgba(36, 37, 38, 0.95)';
    dragBar.style.borderBottom = '1px solid rgba(255, 255, 255, 0.1)';
  }

  const title = document.createElement('div');
  title.innerText = '☰ Kéo thả (Drag)';
  title.style.fontSize = '12px';
  title.style.fontWeight = 'bold';
  title.style.color = isDarkMode ? '#E4E6EB' : '#333';
  title.style.pointerEvents = 'none';

  const toggleBtn = document.createElement('button');
  toggleBtn.innerText = 'Chuyển sang Chat';
  toggleBtn.style.webkitAppRegion = 'no-drag'; 
  toggleBtn.style.fontSize = '12px';
  toggleBtn.style.padding = '4px 8px';
  toggleBtn.style.cursor = 'pointer';
  toggleBtn.style.borderRadius = '6px';
  toggleBtn.style.border = isDarkMode ? '1px solid #555' : '1px solid #ccc';
  toggleBtn.style.backgroundColor = isDarkMode ? '#3A3B3C' : '#F0F2F5';
  toggleBtn.style.color = isDarkMode ? '#E4E6EB' : '#333';
  toggleBtn.style.fontWeight = '500';
  toggleBtn.style.display = 'none'; // Hide until we are logged in

  let showingList = true; 
  toggleBtn.addEventListener('click', () => {
    showingList = !showingList;
    toggleBtn.innerText = showingList ? 'Chuyển sang Chat' : 'Quay lại Danh sách';
    document.body.className = showingList ? 'show-list is-logged-in' : 'show-chat is-logged-in';
  });

  dragBar.appendChild(title);
  dragBar.appendChild(toggleBtn);
  
  // Create a wrapper for the actual Facebook app
  const appWrapper = document.createElement('div');
  appWrapper.id = 'app-wrapper';
  
  // Move all existing body children into the wrapper
  while (document.body.firstChild) {
    appWrapper.appendChild(document.body.firstChild);
  }
  
  document.body.appendChild(dragBar);
  document.body.appendChild(appWrapper);

  document.body.className = 'show-list';

  // 2. Infinite Scaling Logic (Visual Zoom)
  const BASE_WIDTH = 380; // The width below which we start zooming out
  const BASE_HEIGHT = 500; // Minimum height to maintain aspect ratio logic

  const resizeObserver = new ResizeObserver(entries => {
    for (let entry of entries) {
      const currentWidth = entry.contentRect.width;
      const currentHeight = entry.contentRect.height;
      const contentHeight = currentHeight - dragBarHeight;
      
      // Calculate scale factor based on both width and height
      let scaleX = currentWidth < BASE_WIDTH ? currentWidth / BASE_WIDTH : 1;
      let scaleY = (contentHeight > 0 && contentHeight < BASE_HEIGHT) ? contentHeight / BASE_HEIGHT : 1;
      
      // We use the smaller scale to guarantee the virtual window is at least BASE_WIDTH x BASE_HEIGHT
      let scale = Math.min(scaleX, scaleY);

      if (scale < 1) {
        // Apply zoom to the wrapper, NOT the body, so the drag bar stays normal size
        appWrapper.style.transform = `scale(${scale})`;
        appWrapper.style.transformOrigin = 'top left';
        
        // We must artificially widen the wrapper so it fills the screen at the zoomed scale
        const virtualWidth = currentWidth / scale;
        const virtualHeight = contentHeight / scale;
        
        appWrapper.style.width = `${virtualWidth}px`;
        appWrapper.style.height = `${virtualHeight}px`;
        
        // Ensure scrollbars inside the wrapper account for the scale
        document.body.style.overflow = 'hidden';
      } else {
        // Reset if normal size
        appWrapper.style.transform = 'none';
        appWrapper.style.width = '100%';
        appWrapper.style.height = `${contentHeight}px`;
      }
    }
  });

  // Observe the body resizing
  resizeObserver.observe(document.body);

  // 3. Smart DOM Detection
  function updatePanels() {
    let listPane = document.querySelector('div[role="navigation"]') || 
                   document.querySelector('div[aria-label="Chats"]') ||
                   document.querySelector('div[data-pagelet="MWThreadList"]');
    
    let chatPane = document.querySelector('div[role="main"]');

    if (chatPane && listPane && chatPane.contains(listPane)) {
      let parent = listPane.parentElement;
      let foundChat = null;
      for (let i = 0; i < 5; i++) {
        if (parent && parent.children.length >= 2) {
          for (let child of parent.children) {
            if (!child.contains(listPane) && child.innerHTML.trim().length > 0) {
              foundChat = child;
              break;
            }
          }
          if (foundChat) break;
        }
        if (parent) parent = parent.parentElement;
      }
      if (foundChat) chatPane = foundChat;
    }

    if (listPane) listPane.classList.add('widget-list-pane');
    if (chatPane && chatPane !== listPane) chatPane.classList.add('widget-chat-pane');

    const isLogin = document.querySelector('form[action*="login"]') || document.querySelector('input[type="password"]');

    if (listPane && !isLogin) {
      if (!document.body.classList.contains('is-logged-in')) {
        document.body.classList.add('is-logged-in');
        document.body.className = showingList ? 'show-list is-logged-in' : 'show-chat is-logged-in';
        toggleBtn.style.display = 'block';
      }
    } else {
      document.body.classList.remove('is-logged-in');
      document.body.className = '';
      toggleBtn.style.display = 'none';
    }
  }

  setInterval(updatePanels, 1000);

  let isDragging = false;
  let isMouseDown = false;
  let mouseDownPos = { x: 0, y: 0 };

  document.addEventListener('mousedown', (e) => {
    mouseDownPos = { x: e.clientX, y: e.clientY };
    isDragging = false;
    isMouseDown = true;
  }, true);

  document.addEventListener('mousemove', (e) => {
    if (isMouseDown) {
      if (Math.abs(e.clientX - mouseDownPos.x) > 5 || Math.abs(e.clientY - mouseDownPos.y) > 5) {
        isDragging = true;
      }
    }
  }, true);

  document.addEventListener('mouseup', () => {
    isMouseDown = false;
  }, true);

  document.addEventListener('click', (e) => {
    if (isDragging) {
      e.stopPropagation();
      e.stopImmediatePropagation();
      e.preventDefault();
      return;
    }

    if (showingList && document.body.classList.contains('is-logged-in')) {
      const listPane = document.querySelector('.widget-list-pane');
      if (listPane && listPane.contains(e.target)) {
        setTimeout(() => {
          showingList = false;
          toggleBtn.innerText = 'Quay lại Danh sách';
          document.body.className = 'show-chat is-logged-in';
        }, 400); 
      }
    }
  }, true);

  // 4. CSS for layout control
  const css = `
    body {
      margin: 0;
      padding: 0;
      overflow: hidden !important;
      background-color: var(--surface-background, #fff);
    }
    
    #app-wrapper {
      position: absolute;
      top: ${dragBarHeight}px;
      left: 0;
      background-color: var(--surface-background, #fff);
      overflow-y: auto;
      overflow-x: hidden;
    }

    /* Hide the right-side information panel */
    body.is-logged-in div[aria-label="Conversation information"],
    body.is-logged-in div[data-pagelet="RightRail"] {
      display: none !important;
    }

    /* Safe Toggle Logic */
    body.is-logged-in.show-list .widget-chat-pane {
      display: none !important;
    }

    body.is-logged-in.show-chat .widget-list-pane {
      display: none !important;
    }

    /* Force panels to fill the virtual width */
    body.is-logged-in .widget-list-pane,
    body.is-logged-in .widget-chat-pane {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 100% !important;
      flex: 1 1 100% !important;
    }
    
    ::-webkit-scrollbar {
      width: 6px;
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(0,0,0,0.2);
      border-radius: 3px;
    }
  `;

  const style = document.createElement('style');
  style.type = 'text/css';
  style.innerHTML = css;
  document.head.appendChild(style);
});