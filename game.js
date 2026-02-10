// Configuration for bears with video URLs
const BEAR_CONFIG = [
  {
    type: 'bear',
    color: 'pink',
    videoUrl: 'https://www.youtube.com/watch?v=450p7goxZqg',
  },
  {
    type: 'bear',
    color: 'yellow',
    videoUrl: 'https://www.youtube.com/watch?v=MwpMEbgC7DA',
  },
  {
    type: 'bear',
    color: 'purple',
    videoUrl: 'https://www.youtube.com/watch?v=Y0pdQU87dc8',
  },
  {
    type: 'bear',
    color: 'orange',
    videoUrl: 'https://www.youtube.com/watch?v=RBumgq5yVrA',
  },
  {
    type: 'bear',
    color: 'blue',
    videoUrl: 'https://www.youtube.com/watch?v=HI3tt9MbVf4',
  },
  {
    type: 'bear',
    color: 'green',
    videoUrl: 'https://www.youtube.com/watch?v=ZhIsAZO5gl0',
  },
  {
    type: 'bear',
    color: 'red',
    videoUrl: 'https://www.youtube.com/watch?v=SA7AIQw-7Ms',
  },
  {
    type: 'bear',
    color: 'brown',
    videoUrl: 'https://www.youtube.com/watch?v=PT2_F-1esPk',
  },
];

// Game state
let clawPosition = { x: 50 }; // percentage position
let isGrabbing = false;
let score = 0;
let bears = [];
// store initial cable/claw sizes so we can return exactly to start
let initialCableHeight = null;
let initialClawTop = null;

// DOM elements
const clawContainer = document.getElementById('clawContainer');
const claw = document.getElementById('claw');
const clawCable = document.getElementById('clawCable');
const bearsContainer = document.getElementById('bearsContainer');
const videoPopup = document.getElementById('videoPopup');
const videoFrame = document.getElementById('videoFrame');
const popupTitle = document.getElementById('popupTitle');
const scoreDisplay = document.getElementById('score');

// Buttons
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');
const btnGrab = document.getElementById('btnGrab');
const popupClose = document.getElementById('popupClose');

// Initialize game
function init() {
  createBears();
  updateClawPosition();
  // capture initial visual positions/sizes from computed styles
  const computedCable = getComputedStyle(clawCable);
  initialCableHeight = parseFloat(computedCable.height) || 100;
  const computedClaw = getComputedStyle(claw);
  initialClawTop = parseFloat(computedClaw.top) || 100;
  // Event listeners
  btnLeft.addEventListener('click', () => moveLeft());
  btnRight.addEventListener('click', () => moveRight());
  btnGrab.addEventListener('click', () => grab());
  popupClose.addEventListener('click', closePopup);
  videoPopup.addEventListener('click', (e) => {
    if (e.target === videoPopup) closePopup();
  });

  // Keyboard controls
  document.addEventListener('keydown', (e) => {
    if (isGrabbing) return;

    switch (e.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        moveLeft();
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        moveRight();
        break;
      case ' ':
      case 'Enter':
        e.preventDefault();
        grab();
        break;
    }
  });
}

// Create bears with random positions
function createBears() {
  bearsContainer.innerHTML = '';
  bears = [];

  const glassArea = document.querySelector('.glass-area');
  const maxWidth = glassArea.clientWidth - 60;
  const bottomY = glassArea.clientHeight - 80;

  // Create one bear per color
  for (let i = 0; i < BEAR_CONFIG.length; i++) {
    const config = BEAR_CONFIG[i];
    const bear = createBearElement(config);

    // Random position at the bottom
    const x = Math.random() * maxWidth + 10;
    const y = bottomY;

    bear.style.left = x + 'px';
    bear.style.top = y + 'px';

    bears.push({
      element: bear,
      config: config,
      x: x,
      y: y,
    });

    bearsContainer.appendChild(bear);
  }
}

// Create bear element
function createBearElement(config) {
  const bear = document.createElement('div');
  const type = config.type || 'bear';
  bear.className = `bear bear-${type} ${config.color}`;

  bear.innerHTML = `
<div class="teddy">
  <div class="right-ear"></div>
  <div class="left-ear"></div>
  <div class="head">
    <div class="right-eye"></div>
    <div class="left-eye"></div>
    <div class="mouth-area">
      <div class="right-cheek"></div>
      <div class="left-cheek"></div>
      <div class="nose">
        <div class="nose-inner"></div>
      </div>
    </div>
  </div>
  <div class="body"></div>
  <div class="right-arm">
    <div class="arm-inner"></div>
    <div class="paw"></div>
  </div>
  <div class="left-arm">
    <div class="arm-inner"></div>
    <div class="paw"></div>
  </div>
  <div class="right-leg">
    <div class="foot"></div>
  </div>
  <div class="left-leg">
    <div class="foot"></div>
  </div>
</div>
    `;

  return bear;
}

// Movement functions
function moveLeft() {
  if (isGrabbing) return;
  clawPosition.x = Math.max(10, clawPosition.x - 1);
  updateClawPosition();
}

function moveRight() {
  if (isGrabbing) return;
  clawPosition.x = Math.min(90, clawPosition.x + 1);
  updateClawPosition();
}

function updateClawPosition() {
  const glassArea = document.querySelector('.glass-area');
  const leftPos = (clawPosition.x / 100) * glassArea.clientWidth;

  clawContainer.style.left = leftPos + 'px';
}

// Grab function
async function grab() {
  if (isGrabbing) return;

  isGrabbing = true;
  disableControls();

  // Calculate descent to reach bears at the bottom
  const glassArea = document.querySelector('.glass-area');
  const descentHeight = glassArea.clientHeight - 100;

  // Descend
  claw.classList.add('descending');
  clawCable.style.height = descentHeight + 'px';
  claw.style.top = descentHeight + 'px';

  await sleep(800);

  // Stop shaking and close claw
  claw.classList.remove('descending');
  claw.classList.add('grabbing');

  await sleep(300);

  // Check for collision
  const grabbedBear = checkGrab();

  if (grabbedBear) {
    grabbedBear.element.classList.add('grabbed');
  }

  await sleep(500);

  // Ascend
  clawCable.style.height = (initialCableHeight ? initialCableHeight + 'px' : '100px');
  claw.style.top = (initialClawTop ? initialClawTop + 'px' : '100px');

  if (grabbedBear) {
    // Update bear position to follow claw as it ascends
    const updateBearPosition = setInterval(() => {
      const currentClawRect = clawContainer.getBoundingClientRect();
      const currentGlassRect = glassArea.getBoundingClientRect();
      
      const bearLeft = currentClawRect.left - currentGlassRect.left - 25;
      const bearTop = currentClawRect.top - currentGlassRect.top + claw.offsetTop + 60;
      
      grabbedBear.element.style.position = 'absolute';
      grabbedBear.element.style.left = bearLeft + 'px';
      grabbedBear.element.style.top = bearTop + 'px';
    }, 50);

    await sleep(800);
    clearInterval(updateBearPosition);

    // Move claw to center (prize chute position)
    clawPosition.x = 50;
    updateClawPosition();
    
    // Continue updating bear position during horizontal movement
    const updateBearPosition2 = setInterval(() => {
      const currentClawRect = clawContainer.getBoundingClientRect();
      const currentGlassRect = glassArea.getBoundingClientRect();
      
      const bearLeft = currentClawRect.left - currentGlassRect.left - 25;
      const bearTop = currentClawRect.top - currentGlassRect.top + claw.offsetTop + 60;
      
      grabbedBear.element.style.left = bearLeft + 'px';
      grabbedBear.element.style.top = bearTop + 'px';
    }, 50);
    
    await sleep(600);
    clearInterval(updateBearPosition2);

    // Update bear position one more time at center
    const finalClawRect = clawContainer.getBoundingClientRect();
    const finalGlassRect = glassArea.getBoundingClientRect();
    const bearLeft = finalClawRect.left - finalGlassRect.left - 25;
    const bearTop = finalClawRect.top - finalGlassRect.top + claw.offsetTop + 60;
    
    grabbedBear.element.style.left = bearLeft + 'px';
    grabbedBear.element.style.top = bearTop + 'px';

    await sleep(200);

    // Open claw and drop bear
    claw.classList.remove('grabbing');
    
    await sleep(300);

    // Animate bear falling into prize chute
    const prizeChute = document.querySelector('.prize-chute');
    const chuteRect = prizeChute.getBoundingClientRect();
    
    grabbedBear.element.style.transition = 'all 0.6s ease-in';
    grabbedBear.element.style.top = chuteRect.top + 'px';
    grabbedBear.element.style.opacity = '0';

    await sleep(600);

    // Show video popup
    showVideo(grabbedBear.config);

    // Remove bear
    grabbedBear.element.remove();
    bears = bears.filter((b) => b !== grabbedBear);

    score++;
    scoreDisplay.textContent = score;
  } else {
    await sleep(800);
    
    // Open claw
    claw.classList.remove('grabbing');
    
    await sleep(300);
  }

  // Reset claw to starting position (center)
  clawPosition.x = 50;
  updateClawPosition();

  isGrabbing = false;
  enableControls();
}

function checkGrab() {
  const glassArea = document.querySelector('.glass-area');

  // Calculate claw's actual position in the glass area
  const clawX = (clawPosition.x / 100) * glassArea.clientWidth;

  // Find bears within grab range
  for (let bear of bears) {
    const bearCenterX = bear.x + 25;

    // Simple horizontal collision detection - requires very precise alignment
    const distance = Math.abs(clawX - bearCenterX);
    const grabRange = 5;

    if (distance < grabRange) {
      return bear;
    }
  }

  return null;
}

function showVideo(config) {
  const toyType = config.type || 'bear';
  popupTitle.textContent = `You won a ${config.color} ${toyType}!`;
  const videoContainer = document.querySelector('.video-container');
  const url = config.videoUrl || '';

  // Replace the video iframe with a simple link input + actions
  if (videoContainer) {
    videoContainer.innerHTML = `
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <input id="videoLinkInput" type="text" value="${url}" readonly style="flex:1;padding:8px;border-radius:6px;border:1px solid #ccc;" />
        <button id="openLink" class="btn" style="padding:8px 12px;">Open</button>
        <button id="copyLink" class="btn" style="padding:8px 12px;">Copy</button>
      </div>
    `;

    const openBtn = document.getElementById('openLink');
    const copyBtn = document.getElementById('copyLink');
    const input = document.getElementById('videoLinkInput');
    if (openBtn) openBtn.addEventListener('click', () => window.open(url, '_blank'));
    if (copyBtn) copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(url);
      } catch (e) {
        if (input) {
          input.select();
          document.execCommand('copy');
        }
      }
    });
    // Add a small visual of the won bear below the link
    try {
      const popupBear = createBearElement(config);
      // keep the existing `bear` and color classes so CSS color rules apply
      popupBear.classList.add('big-bear');
      // make it larger and centered to fill popup space
      popupBear.style.position = 'relative';
      popupBear.style.width = '100%';
      popupBear.style.height = '100%';
      popupBear.style.margin = '12px auto 0 auto';
      popupBear.style.pointerEvents = 'none';
      videoContainer.appendChild(popupBear);
    } catch (err) {
      // ignore if createBearElement not available
      console.warn('Could not create popup bear preview', err);
    }
  }

  videoPopup.classList.add('active');
}

function closePopup() {
  videoPopup.classList.remove('active');
  // restore original video container contents (if saved)
  const videoContainer = document.querySelector('.video-container');
  if (videoContainer && typeof originalVideoContainerInner === 'string') {
    videoContainer.innerHTML = originalVideoContainerInner;
  }
}

function disableControls() {
  btnLeft.disabled = true;
  btnRight.disabled = true;
  btnGrab.disabled = true;
}

function enableControls() {
  btnLeft.disabled = false;
  btnRight.disabled = false;
  btnGrab.disabled = false;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Start game
init();
