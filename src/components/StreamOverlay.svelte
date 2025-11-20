<script>
  import { onMount } from 'svelte';
  import { tweened } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  
  let streamData = $state({
    viewers: 0,
    betsPlaced: 0,
    biggestWin: 0,
    hottestGame: '',
    recentBets: []
  });
  
  let promotions = $state([
    { id: 1, text: '🎰 Use code STREAM50 for 50% bonus!', duration: 10000 },
    { id: 2, text: '🏆 Join our Discord for exclusive tips!', duration: 8000 },
    { id: 3, text: '💰 Biggest win today: $5,000!', duration: 7000 }
  ]);
  
  let currentPromo = $state(0);
  let showBetTicker = $state(true);
  let showLeaderboard = $state(false);
  
  // Animated values
  const viewerCount = tweened(0, { duration: 1000, easing: cubicOut });
  const winAmount = tweened(0, { duration: 2000, easing: cubicOut });
  
  // Betting ticker
  let betTicker = $state([]);
  
  let streamChannel = $state('default');
  
  onMount(() => {
    // Connect to stream data
    const ws = new WebSocket('wss://stream.example.com/overlay');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      switch(data.type) {
        case 'viewer_update':
          $viewerCount.set(data.count);
          break;
          
        case 'new_bet':
          addBetToTicker(data.bet);
          break;
          
        case 'big_win':
          showBigWinAnimation(data);
          break;
      }
    };
    
    // Rotate promotions
    const promoInterval = setInterval(() => {
      currentPromo = (currentPromo + 1) % promotions.length;
    }, 10000);
    
    return () => {
      ws.close();
      clearInterval(promoInterval);
    };
  });
  
  function addBetToTicker(bet) {
    betTicker = [...betTicker.slice(-4), bet];
    
    // Trigger animation
    setTimeout(() => {
      const element = document.querySelector('.bet-ticker-item:last-child');
      element?.classList.add('slide-in');
    }, 10);
  }
  
  function showBigWinAnimation(win) {
    const overlay = document.createElement('div');
    overlay.className = 'big-win-overlay';
    overlay.innerHTML = `
      <div class="fireworks"></div>
      <div class="win-text">
        <div class="winner">${win.username}</div>
        <div class="amount">WON $${win.amount}</div>
        <div class="game">${win.game}</div>
      </div>
    `;
    
    document.body.appendChild(overlay);
    
    setTimeout(() => overlay.remove(), 5000);
  }
  
  // Interactive betting widget
  async function showBettingWidget() {
    const widget = document.createElement('div');
    widget.className = 'stream-betting-widget';
    widget.innerHTML = `
      <iframe 
        src="https://bet.example.com/widget/stream?channel=${streamChannel}"
        width="350"
        height="500"
      ></iframe>
    `;
    
    document.querySelector('.stream-overlay').appendChild(widget);
  }
</script>

<div class="stream-overlay">
  <!-- Viewer count and stats -->
  <div class="stream-stats">
    <div class="stat">
      <span class="icon">👁️</span>
      <span class="value">{Math.floor($viewerCount)}</span>
      <span class="label">Watching</span>
    </div>
    <div class="stat">
      <span class="icon">🎰</span>
      <span class="value">{streamData.betsPlaced}</span>
      <span class="label">Bets Today</span>
    </div>
    <div class="stat">
      <span class="icon">💰</span>
      <span class="value">${streamData.biggestWin}</span>
      <span class="label">Biggest Win</span>
    </div>
  </div>
  
  <!-- Promotional banner -->
  <div class="promo-banner">
    <div class="promo-text">
      {promotions[currentPromo].text}
    </div>
    <button class="cta-button" onclick={() => window.open('https://bet.example.com?ref=stream')}>
      Bet Now
    </button>
  </div>
  
  <!-- Betting ticker -->
  {#if showBetTicker}
    <div class="bet-ticker">
      <div class="ticker-header">🔥 Live Bets</div>
      <div class="ticker-items">
        {#each betTicker as bet}
          <div class="bet-ticker-item">
            <span class="user">{bet.user}</span>
            <span class="bet">${bet.amount} on {bet.team}</span>
            <span class="odds">{bet.odds}</span>
          </div>
        {/each}
      </div>
    </div>
  {/if}
  
  <!-- QR code for mobile -->
  <div class="qr-section">
    <canvas id="stream-qr"></canvas>
    <div class="qr-text">Scan to bet</div>
  </div>
</div>

<style>
  .stream-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    pointer-events: none;
    z-index: 9999;
  }
  
  .stream-stats {
    position: absolute;
    top: 20px;
    right: 20px;
    display: flex;
    gap: 20px;
    background: rgba(0, 0, 0, 0.8);
    padding: 15px;
    border-radius: 10px;
    backdrop-filter: blur(10px);
  }
  
  .stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    color: white;
  }
  
  .stat .icon {
    font-size: 1.5rem;
  }
  
  .stat .value {
    font-size: 1.2rem;
    font-weight: bold;
    margin: 0.25rem 0;
  }
  
  .stat .label {
    font-size: 0.8rem;
    opacity: 0.8;
  }
  
  .promo-banner {
    position: absolute;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 10px 20px;
    border-radius: 25px;
    display: flex;
    align-items: center;
    gap: 15px;
    animation: pulse 2s infinite;
    pointer-events: auto;
  }
  
  .promo-text {
    color: white;
    font-weight: bold;
  }
  
  .cta-button {
    background: white;
    color: #667eea;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-weight: bold;
    cursor: pointer;
  }
  
  @keyframes pulse {
    0%, 100% { transform: translateX(-50%) scale(1); }
    50% { transform: translateX(-50%) scale(1.05); }
  }
  
  .bet-ticker {
    position: absolute;
    left: 20px;
    bottom: 20px;
    width: 300px;
    background: rgba(0, 0, 0, 0.9);
    border-radius: 10px;
    padding: 10px;
    pointer-events: auto;
  }
  
  .ticker-header {
    color: white;
    font-weight: bold;
    margin-bottom: 10px;
    text-align: center;
  }
  
  .ticker-items {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  
  .bet-ticker-item {
    display: flex;
    justify-content: space-between;
    padding: 5px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    color: white;
    font-size: 0.9rem;
    opacity: 0;
  }
  
  .bet-ticker-item.slide-in {
    animation: slideIn 0.5s forwards;
  }
  
  @keyframes slideIn {
    from {
      transform: translateX(-100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  .big-win-overlay {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.8);
    z-index: 10000;
    pointer-events: none;
  }
  
  .win-text {
    text-align: center;
    color: white;
    animation: zoomIn 0.5s ease-out;
  }
  
  .winner {
    font-size: 2rem;
    font-weight: bold;
    margin-bottom: 1rem;
  }
  
  .amount {
    font-size: 3rem;
    font-weight: bold;
    color: #ffd700;
    margin-bottom: 0.5rem;
  }
  
  .game {
    font-size: 1.2rem;
    opacity: 0.9;
  }
  
  @keyframes zoomIn {
    from {
      transform: scale(0);
      opacity: 0;
    }
    to {
      transform: scale(1);
      opacity: 1;
    }
  }
  
  .qr-section {
    position: absolute;
    bottom: 20px;
    right: 20px;
    background: white;
    padding: 10px;
    border-radius: 10px;
    text-align: center;
    pointer-events: auto;
  }
  
  .qr-text {
    margin-top: 5px;
    font-size: 0.8rem;
    color: #333;
  }
</style>

