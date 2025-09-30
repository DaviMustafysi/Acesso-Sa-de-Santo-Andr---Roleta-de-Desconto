// Configurações da aplicação
const CONFIG = {
    discounts: [5, 10, 12, 15, 20],
    packages: ['Mulher Poderosa', 'Homem de Ferro', 'Pequeno Príncipe', 'Amigo do Peito'],
    expiryDate: '30/10/2025',
    clinicName: 'Acesso Saúde Santo André',
    storageKey: 'roleta_desconto_resultado',
    spinDuration: 4000, // 4 segundos
    confettiCount: 50
};

// Elementos DOM
const elements = {
    roulette: document.getElementById('roulette'),
    spinButton: document.getElementById('spinButton'),
    resultArea: document.getElementById('resultArea'),
    discountMessage: document.getElementById('discountMessage'),
    couponCode: document.getElementById('couponCode'),
    confettiContainer: document.getElementById('confettiContainer'),
    shareButton: document.getElementById('shareButton'),
    storiesOverlay: document.getElementById('storiesOverlay'),
    storiesResult: document.getElementById('storiesResult'),
    closeStories: document.getElementById('closeStories')
};

// Estado da aplicação
let gameState = {
    hasPlayed: false,
    currentResult: null,
    isSpinning: false
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeGame();
    setupEventListeners();
    checkExistingResult();
});

// Verifica se já existe um resultado salvo
function checkExistingResult() {
    const savedResult = localStorage.getItem(CONFIG.storageKey);
    if (savedResult) {
        const result = JSON.parse(savedResult);
        gameState.hasPlayed = true;
        gameState.currentResult = result;
        showExistingResult(result);
    }
}

// Mostra resultado existente
function showExistingResult(result) {
    elements.spinButton.style.display = 'none';
    
    showResult(result);
}

// Inicializa o jogo
function initializeGame() {
    // Configura as fatias da roleta
    const slices = document.querySelectorAll('.roulette-slice');
    slices.forEach((slice, index) => {
        const percent = CONFIG.discounts[index];
        slice.setAttribute('data-percent', percent);
        const percentText = slice.querySelector('.percent-text');
        percentText.textContent = `${percent}%`;
    });
}

// Configura os event listeners
function setupEventListeners() {
    elements.spinButton.addEventListener('click', handleSpin);
    
    elements.shareButton.addEventListener('click', handleShare);
    elements.closeStories.addEventListener('click', closeStoriesMode);
}

// Manipula o clique no botão girar
function handleSpin() {
    if (gameState.isSpinning || gameState.hasPlayed) return;
    
    gameState.isSpinning = true;
    elements.spinButton.disabled = true;
    elements.spinButton.innerHTML = '<span class="button-text">🎰 Girando...</span>';
    
    // Gera resultado aleatório
    const randomDiscount = CONFIG.discounts[Math.floor(Math.random() * CONFIG.discounts.length)];
    const randomPackage = CONFIG.packages[Math.floor(Math.random() * CONFIG.packages.length)];
    
    const result = {
        discount: randomDiscount,
        package: randomPackage,
        timestamp: Date.now(),
        code: generateCouponCode(randomDiscount)
    };
    
    // Calcula rotação da roleta
    const targetSlice = CONFIG.discounts.indexOf(randomDiscount);
    const baseRotation = targetSlice * 72; // 360/5 = 72 graus por fatia
    const extraRotations = 5 + Math.random() * 5; // 5-10 rotações extras
    const finalRotation = baseRotation + (extraRotations * 360);
    
    // Aplica animação de rotação
    elements.roulette.style.setProperty('--final-rotation', `${finalRotation}deg`);
    elements.roulette.classList.add('spinning');
    
    // Remove confetes anteriores
    clearConfetti();
    
    // Após a animação, mostra o resultado
    setTimeout(() => {
        gameState.isSpinning = false;
        gameState.hasPlayed = true;
        gameState.currentResult = result;
        
        // Salva no localStorage
        localStorage.setItem(CONFIG.storageKey, JSON.stringify(result));
        
        // Mostra resultado
        showResult(result);
        
        // Cria confetes
        createConfetti();
        
        // Atualiza botões
        elements.spinButton.style.display = 'none';
        
        
    }, CONFIG.spinDuration);
}

// Mostra o resultado
function showResult(result) {
    // Atualiza mensagem de desconto
    elements.discountMessage.innerHTML = 
        `Você ganhou <strong>${result.discount}% de desconto</strong> nos pacotes da Clínica (${result.package}) 🎉`;
    
    // Atualiza código do cupom
    elements.couponCode.textContent = result.code;
    
    // Mostra área de resultado
    elements.resultArea.style.display = 'block';
    
    // Adiciona efeito de destaque
    elements.roulette.classList.add('winner-highlight');
}

// Gera código do cupom
function generateCouponCode(discount) {
    return `Acesso Niver ${discount}%`;
}

// Manipula o botão jogar novamente
function handlePlayAgain() {
    // Limpa resultado anterior
    localStorage.removeItem(CONFIG.storageKey);
    
    // Reset do estado
    gameState.hasPlayed = false;
    gameState.currentResult = null;
    gameState.isSpinning = false;
    
    // Reset da interface
    elements.resultArea.style.display = 'none';
    elements.spinButton.style.display = 'inline-block';
    
    elements.spinButton.disabled = false;
    elements.spinButton.innerHTML = '<span class="button-text">🎰 Girar Roleta</span>';
    
    // Remove animações
    elements.roulette.classList.remove('spinning', 'winner-highlight');
    elements.roulette.style.removeProperty('--final-rotation');
    
    // Limpa confetes
    clearConfetti();
}

// Manipula compartilhamento
function handleShare() {
    if (!gameState.currentResult) return;
    
    // Prepara conteúdo para stories
    const storiesContent = createStoriesContent(gameState.currentResult);
    elements.storiesResult.innerHTML = storiesContent;
    
    // Mostra overlay de stories
    elements.storiesOverlay.style.display = 'flex';
    
    // Adiciona animação
    setTimeout(() => {
        elements.storiesOverlay.style.opacity = '1';
    }, 10);
}

// Cria conteúdo para stories
function createStoriesContent(result) {
    return `
        <div class="stories-coupon">
            <div class="stories-logo">
                <h2>${CONFIG.clinicName}</h2>
            </div>
            <div class="stories-discount">
                <h1>${result.discount}% OFF</h1>
                <p>Pacote ${result.package}</p>
            </div>
            <div class="stories-code">
                <h3>${result.code}</h3>
            </div>
            <div class="stories-instructions">
                <p>Para validar, compartilhe com o Instagram da clínica</p>
            </div>
            <div class="stories-footer">
                <p>Válido até ${CONFIG.expiryDate}</p>
            </div>
        </div>
    `;
}

// Fecha modo stories
function closeStoriesMode() {
    elements.storiesOverlay.style.opacity = '0';
    setTimeout(() => {
        elements.storiesOverlay.style.display = 'none';
    }, 300);
}

// Cria efeito de confetes
function createConfetti() {
    for (let i = 0; i < CONFIG.confettiCount; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.classList.add('confetti');
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.animationDelay = Math.random() * 3 + 's';
            confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
            
            // Cores aleatórias
            const colors = ['#61C2CD', '#848688', '#F18536', '#FDC3CC', '#2C207A'];
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            
            elements.confettiContainer.appendChild(confetti);
            
            // Remove após animação
            setTimeout(() => {
                if (confetti.parentNode) {
                    confetti.parentNode.removeChild(confetti);
                }
            }, 5000);
        }, i * 50);
    }
}

// Limpa confetes
function clearConfetti() {
    elements.confettiContainer.innerHTML = '';
}

// Função para resetar o jogo (útil para desenvolvimento)
function resetGame() {
    localStorage.removeItem(CONFIG.storageKey);
    location.reload();
}

// Adiciona estilos dinâmicos para stories
const storiesStyles = `
        stories-coupon {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        padding: 40px 20px;
        text-align: center;
        background: linear-gradient(135deg, #61C2CD 0%, #FDC3CC 100%);
        color: #2C207A;
    }
    
    .stories-logo h2 {
        font-size: 1.8rem;
        font-weight: 700;
        margin-bottom: 30px;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
    }
    
    .stories-discount {
        margin-bottom: 30px;
    }
    
    .stories-discount h1 {
        font-size: 4rem;
        font-weight: 700;
        margin-bottom: 10px;
        text-shadow: 3px 3px 6px rgba(0,0,0,0.2);
    }
    
    .stories-discount p {
        font-size: 1.2rem;
        font-weight: 600;
    }
    
    .stories-code {
        background: #2C207A;
        color: white;
        padding: 15px 30px;
        border-radius: 25px;
        margin-bottom: 30px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    }
    
    .stories-code h3 {
        font-size: 1.5rem;
        font-weight: 700;
        letter-spacing: 2px;
    }
    
    .stories-instructions {
        margin-bottom: 20px;
    }
    
    .stories-instructions p {
        font-size: 1rem;
        font-weight: 500;
    }
    
    .stories-footer p {
        font-size: 0.9rem;
        opacity: 0.8;
    }
`;

// Adiciona estilos para stories
const styleSheet = document.createElement('style');
styleSheet.textContent = storiesStyles;
document.head.appendChild(styleSheet);

// Funções utilitárias
const utils = {
    // Formata data
    formatDate: (date) => {
        return new Intl.DateTimeFormat('pt-BR').format(date);
    },
    
    // Gera ID único
    generateId: () => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    // Debounce para performance
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

// 🎵 Som da roleta (adicione um arquivo mp3 no seu projeto)
const spinSound = new Audio('assets/spin-sound.mp3');

// Importa QRCode (pode ser via CDN no HTML <script src="https://cdn.jsdelivr.net/npm/qrcode/build/qrcode.min.js"></script>)
function generateQRCode(text) {
    const qrContainer = document.createElement('div');
    qrContainer.id = 'qrcode';
    elements.coupon.appendChild(qrContainer);
    QRCode.toCanvas(qrContainer, text, { width: 120 }, function (error) {
        if (error) console.error(error);
    });
}

// Ajuste na rotação para física mais natural
function handleSpin() {
    if (gameState.isSpinning || gameState.hasPlayed) return;

    gameState.isSpinning = true;
    elements.spinButton.disabled = true;
    elements.spinButton.innerHTML = '<span class="button-text">🎰 Girando...</span>';

    spinSound.play(); // toca som

    // Resultado aleatório
    const randomDiscount = CONFIG.discounts[Math.floor(Math.random() * CONFIG.discounts.length)];
    const randomPackage = CONFIG.packages[Math.floor(Math.random() * CONFIG.packages.length)];

    const result = {
        discount: randomDiscount,
        package: randomPackage,
        timestamp: Date.now(),
        code: generateCouponCode(randomDiscount)
    };

    // 🎡 Física da rotação
    const targetSlice = CONFIG.discounts.indexOf(randomDiscount);
    const baseRotation = targetSlice * 72;
    const extraRotations = 5 + Math.random() * 5;
    const finalRotation = baseRotation + (extraRotations * 360);

    elements.roulette.style.transition = `transform ${CONFIG.spinDuration}ms cubic-bezier(0.25, 1, 0.5, 1)`;
    elements.roulette.style.transform = `rotate(${finalRotation}deg)`;

    clearConfetti();

    setTimeout(() => {
        gameState.isSpinning = false;
        gameState.hasPlayed = true;
        gameState.currentResult = result;

        localStorage.setItem(CONFIG.storageKey, JSON.stringify(result));

        showResult(result);
        createConfetti();

        elements.spinButton.style.display = 'none';
        

    }, CONFIG.spinDuration);
}

// ✨ Melhora no compartilhamento
function handleShare() {
    if (!gameState.currentResult) return;

    const shareText = `Ganhei ${gameState.currentResult.discount}% OFF na ${CONFIG.clinicName}! Cupom: ${gameState.currentResult.code}`;

    if (navigator.share) {
        navigator.share({
            title: CONFIG.clinicName,
            text: shareText,
            url: "https://instagram.com/seuPerfilClinica"
        }).catch(console.error);
    } else {
        navigator.clipboard.writeText(shareText);
        alert("Cupom copiado! Cole no Instagram da clínica para validar.");
    }

    const storiesContent = createStoriesContent(gameState.currentResult);
    elements.storiesResult.innerHTML = storiesContent;
    elements.storiesOverlay.style.display = 'flex';

    // Gera QR Code de validação
    generateQRCode("https://instagram.com/seuPerfilClinica");
}



// Exporta funções para uso global (desenvolvimento)
window.resetGame = resetGame;
window.gameState = gameState;
window.CONFIG = CONFIG;