// Game State
const gameState = {
    currentStage: 1,
    maxStages: 3,
    isPlayerTurn: true,
    isAnimating: false,
    player: {
        name: 'ไอหัวทอง',
        maxHp: 100,
        hp: 100,
        maxStamina: 100,
        stamina: 100,
        baseAttack: 15,
        baseImage: 'assets/player1.png',
        attackImage: 'assets/player2.png',
        skills: [
            { name: 'ฟาดแรง', cost: 20, damage: 35, description: 'โจมตีด้วยพลังเต็มที่' },
            { name: 'ฟื้นพลัง', cost: 30, heal: 40, description: 'ฟื้นฟู HP' },
            { name: 'โล่พลัง', cost: 25, shield: 30, description: 'ป้องกันความเสียหาย' },
            { name: 'ระเบิดพลัง', cost: 40, damage: 60, description: 'โจมตีร้ายแรง' }
        ],
        items: [
            { name: 'ยาฟื้นฟู', count: 3, heal: 50, description: 'ฟื้นฟู 50 HP' },
            { name: 'น้ำเพิ่มพลัง', count: 2, stamina: 40, description: 'เติม 40 Stamina' }
        ],
        shield: 0,
        isDefending: false
    },
    enemies: [
        { name: 'สไลม์', maxHp: 80, hp: 80, maxStamina: 50, stamina: 50, attack: 12, img: 'assets/e1.png' },
        { name: 'โครงกระดูก', maxHp: 120, hp: 120, maxStamina: 70, stamina: 70, attack: 18, img: 'assets/e2.png' },
        { name: 'บอสเกย์ตัวพ่อ', maxHp: 180, hp: 180, maxStamina: 100, stamina: 100, attack: 25, img: 'assets/boss.png' }
    ],
    enemy: null
};

// Enemy Skills
const enemySkills = [
    { name: 'กัด', cost: 15, damage: 25, chance: 0.3 },
    { name: 'กรีด', cost: 20, damage: 35, chance: 0.2 },
    { name: 'โหมกระหน่ำ', cost: 30, damage: 50, chance: 0.15 }
];

// DOM Elements
const elements = {
    playerHpBar: document.getElementById('player-hp-bar'),
    playerHpText: document.getElementById('player-hp-text'),
    playerStaminaBar: document.getElementById('player-stamina-bar'),
    playerStaminaText: document.getElementById('player-stamina-text'),
    enemyHpBar: document.getElementById('enemy-hp-bar'),
    enemyHpText: document.getElementById('enemy-hp-text'),
    enemyStaminaBar: document.getElementById('enemy-stamina-bar'),
    enemyStaminaText: document.getElementById('enemy-stamina-text'),
    stageDisplay: document.getElementById('stage-display'),
    gameLog: document.getElementById('game-log'),
    attackBtn: document.getElementById('attack-btn'),
    skillBtn: document.getElementById('skill-btn'),
    cardBtn: document.getElementById('card-btn'),
    itemBtn: document.getElementById('item-btn'),
    cardContainer: document.getElementById('card-container'),
    itemContainer: document.getElementById('item-container'),
    playerCharacter: document.getElementById('player-character'),
    enemyCharacter: document.getElementById('enemy-character'),
    resultScreen: document.getElementById('result-screen'),
    resultText: document.getElementById('result-text'),
    nextStageBtn: document.getElementById('next-stage-btn'),
    restartBtn: document.getElementById('restart-btn')
};

// Initialize Game
function initGame() {
    gameState.currentStage = 1;
    gameState.player.hp = gameState.player.maxHp;
    gameState.player.stamina = gameState.player.maxStamina;
    gameState.player.shield = 0;
    loadStage(1);
    updateUI();
}

// Load Stage
function loadStage(stage) {
    gameState.currentStage = stage;
    const enemyTemplate = gameState.enemies[stage - 1];
    gameState.enemy = {
        name: enemyTemplate.name,
        maxHp: enemyTemplate.maxHp,
        hp: enemyTemplate.maxHp,
        maxStamina: enemyTemplate.maxStamina,
        stamina: enemyTemplate.maxStamina,
        attack: enemyTemplate.attack,
        img: enemyTemplate.img
    };
    gameState.isPlayerTurn = true;
    gameState.isAnimating = false; // Ensure animation is reset
    gameState.player.isDefending = false;
    
    // Update enemy image
    const enemyImg = document.querySelector('#enemy-character img');
    if (enemyImg) {
        enemyImg.src = gameState.enemy.img;
    }
    
    // Reset player image to base
    const playerImg = document.querySelector('#player-character img');
    if (playerImg) {
        playerImg.src = gameState.player.baseImage;
    }
    
    elements.stageDisplay.textContent = `ด่าน ${stage}`;
    updateUI();
    showLog(`เริ่มต้นด่าน ${stage}! เผชิญหน้ากับ ${gameState.enemy.name}!`);
}

// Update UI
function updateUI() {
    // Player Stats
    const playerHpPercent = (gameState.player.hp / gameState.player.maxHp) * 100;
    const playerStaminaPercent = (gameState.player.stamina / gameState.player.maxStamina) * 100;
    elements.playerHpBar.style.width = playerHpPercent + '%';
    elements.playerStaminaBar.style.width = playerStaminaPercent + '%';
    elements.playerHpText.textContent = `${Math.max(0, gameState.player.hp)}/${gameState.player.maxHp}`;
    elements.playerStaminaText.textContent = `${Math.max(0, gameState.player.stamina)}/${gameState.player.maxStamina}`;

    // Enemy Stats
    if (gameState.enemy) {
        const enemyHpPercent = (gameState.enemy.hp / gameState.enemy.maxHp) * 100;
        const enemyStaminaPercent = (gameState.enemy.stamina / gameState.enemy.maxStamina) * 100;
        elements.enemyHpBar.style.width = enemyHpPercent + '%';
        elements.enemyStaminaBar.style.width = enemyStaminaPercent + '%';
        elements.enemyHpText.textContent = `${Math.max(0, gameState.enemy.hp)}/${gameState.enemy.maxHp}`;
        elements.enemyStaminaText.textContent = `${Math.max(0, gameState.enemy.stamina)}/${gameState.enemy.maxStamina}`;
        document.querySelector('#enemy-info .character-name').textContent = gameState.enemy.name;
    }

    // Enable/Disable buttons
    const canAct = gameState.isPlayerTurn && !gameState.isAnimating;
    elements.attackBtn.disabled = !canAct;
    elements.skillBtn.disabled = !canAct;
    elements.cardBtn.disabled = !canAct;
    elements.itemBtn.disabled = !canAct;
}

// Show Log
function showLog(message) {
    elements.gameLog.textContent = message;
    elements.gameLog.classList.add('show');
    setTimeout(() => {
        elements.gameLog.classList.remove('show');
    }, 2500);
}

// Show Damage Number
function showDamageNumber(target, amount, isHeal = false) {
    const damageDiv = document.createElement('div');
    damageDiv.className = `damage-number ${isHeal ? 'heal-number' : ''}`;
    damageDiv.textContent = isHeal ? `+${amount}` : `-${amount}`;
    
    const targetElement = target === 'player' ? elements.playerCharacter : elements.enemyCharacter;
    const rect = targetElement.getBoundingClientRect();
    
    damageDiv.style.left = (rect.left + rect.width / 2) + 'px';
    damageDiv.style.top = (rect.top + rect.height / 4) + 'px';
    
    document.body.appendChild(damageDiv);
    
    setTimeout(() => {
        damageDiv.remove();
    }, 1500);
}

// Create Particles
function createParticles(target, count = 20) {
    const targetElement = target === 'player' ? elements.playerCharacter : elements.enemyCharacter;
    const rect = targetElement.getBoundingClientRect();
    
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const xOffset = (Math.random() - 0.5) * 100;
        particle.style.setProperty('--x-offset', `${xOffset}px`);
        particle.style.left = (rect.left + rect.width / 2) + 'px';
        particle.style.top = (rect.top + rect.height / 2) + 'px';
        particle.style.animationDelay = `${Math.random() * 0.3}s`;
        
        document.body.appendChild(particle);
        
        setTimeout(() => {
            particle.remove();
        }, 2000);
    }
}

// Player Attack
function playerAttack() {
    if (!gameState.isPlayerTurn || gameState.isAnimating) return;
    
    gameState.isAnimating = true;
    gameState.player.isDefending = false;
    elements.playerCharacter.classList.add('attacking');
    
    // Change to attack sprite
    const playerImg = document.querySelector('#player-character img');
    playerImg.src = gameState.player.attackImage;
    
    setTimeout(() => {
        const damage = gameState.player.baseAttack + Math.floor(Math.random() * 10);
        gameState.enemy.hp -= damage;
        
        elements.enemyCharacter.classList.add('damaged');
        showDamageNumber('enemy', damage);
        createParticles('enemy', 15);
        showLog(`${gameState.player.name} โจมตี! สร้างความเสียหาย ${damage}`);
        
        setTimeout(() => {
            elements.playerCharacter.classList.remove('attacking');
            elements.enemyCharacter.classList.remove('damaged');
            
            // Return to base sprite
            playerImg.src = gameState.player.baseImage;
            
            if (gameState.enemy.hp <= 0) {
                enemyDefeated();
            } else {
                endPlayerTurn();
            }
        }, 500);
    }, 300);
}

// Use Skill
function useSkill(skill) {
    if (gameState.player.stamina < skill.cost) {
        showLog('Stamina ไม่พอ!');
        return;
    }
    
    gameState.isAnimating = true;
    gameState.player.stamina -= skill.cost;
    gameState.player.isDefending = false;
    elements.playerCharacter.classList.add('attacking');
    
    // Change to attack sprite
    const playerImg = document.querySelector('#player-character img');
    playerImg.src = gameState.player.attackImage;
    
    setTimeout(() => {
        if (skill.damage) {
            const damage = skill.damage + Math.floor(Math.random() * 10);
            gameState.enemy.hp -= damage;
            elements.enemyCharacter.classList.add('damaged');
            showDamageNumber('enemy', damage);
            createParticles('enemy', 25);
            showLog(`${gameState.player.name} ใช้ ${skill.name}! สร้างความเสียหาย ${damage}`);
        } else if (skill.heal) {
            const heal = skill.heal;
            gameState.player.hp = Math.min(gameState.player.hp + heal, gameState.player.maxHp);
            showDamageNumber('player', heal, true);
            createParticles('player', 20);
            showLog(`${gameState.player.name} ใช้ ${skill.name}! ฟื้นฟู HP ${heal}`);
        } else if (skill.shield) {
            gameState.player.shield = skill.shield;
            createParticles('player', 15);
            showLog(`${gameState.player.name} ใช้ ${skill.name}! ได้รับโล่ ${skill.shield}`);
        }
        
        setTimeout(() => {
            elements.playerCharacter.classList.remove('attacking');
            elements.enemyCharacter.classList.remove('damaged');
            
            // Return to base sprite
            playerImg.src = gameState.player.baseImage;
            
            hideCardContainer();
            
            if (gameState.enemy.hp <= 0) {
                enemyDefeated();
            } else {
                endPlayerTurn();
            }
        }, 500);
    }, 300);
}

// Use Item
function useItem(item, index) {
    if (item.count <= 0) {
        showLog('ไอเทมหมดแล้ว!');
        return;
    }
    
    gameState.isAnimating = true;
    item.count--;
    
    if (item.heal) {
        gameState.player.hp = Math.min(gameState.player.hp + item.heal, gameState.player.maxHp);
        showDamageNumber('player', item.heal, true);
        createParticles('player', 20);
        showLog(`ใช้ ${item.name}! ฟื้นฟู HP ${item.heal}`);
    } else if (item.stamina) {
        gameState.player.stamina = Math.min(gameState.player.stamina + item.stamina, gameState.player.maxStamina);
        createParticles('player', 15);
        showLog(`ใช้ ${item.name}! เติม Stamina ${item.stamina}`);
    }
    
    setTimeout(() => {
        hideItemContainer();
        updateUI();
        endPlayerTurn();
    }, 800);
}

// End Player Turn
function endPlayerTurn() {
    gameState.isPlayerTurn = false;
    updateUI();
    
    setTimeout(() => {
        enemyTurn();
    }, 1000);
}

// Enemy Turn
function enemyTurn() {
    if (gameState.enemy.hp <= 0) return;
    
    gameState.isAnimating = true;
    
    // Enemy decides action
    const useSkill = Math.random() < 0.4 && gameState.enemy.stamina >= 15;
    
    elements.enemyCharacter.classList.add('attacking');
    
    setTimeout(() => {
        let damage = 0;
        let actionName = '';
        
        if (useSkill) {
            // Use random skill
            const availableSkills = enemySkills.filter(s => s.cost <= gameState.enemy.stamina && Math.random() < s.chance * 2);
            if (availableSkills.length > 0) {
                const skill = availableSkills[Math.floor(Math.random() * availableSkills.length)];
                damage = skill.damage + Math.floor(Math.random() * 10);
                gameState.enemy.stamina -= skill.cost;
                actionName = skill.name;
            } else {
                damage = gameState.enemy.attack + Math.floor(Math.random() * 8);
                actionName = 'โจมตี';
            }
        } else {
            damage = gameState.enemy.attack + Math.floor(Math.random() * 8);
            actionName = 'โจมตี';
        }
        
        // Apply defend (50% damage reduction)
        if (gameState.player.isDefending) {
            const reducedDamage = Math.floor(damage * 0.5);
            showLog(`${gameState.enemy.name} ${actionName}! ป้องกันลดความเสียหายจาก ${damage} → ${reducedDamage}`);
            damage = reducedDamage;
        }
        
        // Apply shield
        if (gameState.player.shield > 0) {
            const shieldBlock = Math.min(damage, gameState.player.shield);
            damage -= shieldBlock;
            gameState.player.shield -= shieldBlock;
            if (!gameState.player.isDefending) {
                showLog(`${gameState.enemy.name} ${actionName}! โล่ป้องกัน ${shieldBlock} ความเสียหาย!`);
            }
        } else if (!gameState.player.isDefending) {
            showLog(`${gameState.enemy.name} ${actionName}! สร้างความเสียหาย ${damage}`);
        }
        
        gameState.player.hp -= damage;
        
        elements.playerCharacter.classList.add('damaged');
        showDamageNumber('player', damage);
        createParticles('player', 15);
        
        setTimeout(() => {
            elements.enemyCharacter.classList.remove('attacking');
            elements.playerCharacter.classList.remove('damaged');
            
            if (gameState.player.hp <= 0) {
                playerDefeated();
            } else {
                startPlayerTurn();
            }
        }, 500);
    }, 300);
}

// Start Player Turn
function startPlayerTurn() {
    gameState.isPlayerTurn = true;
    gameState.isAnimating = false;
    gameState.player.isDefending = false; // Reset defend each turn
    
    // Regenerate stamina
    gameState.player.stamina = Math.min(gameState.player.stamina + 15, gameState.player.maxStamina);
    gameState.enemy.stamina = Math.min(gameState.enemy.stamina + 10, gameState.enemy.maxStamina);
    
    updateUI();
}

// Enemy Defeated
function enemyDefeated() {
    gameState.isAnimating = true;
    createParticles('enemy', 40);
    showLog(`${gameState.enemy.name} พ่ายแพ้!`);
    
    setTimeout(() => {
        if (gameState.currentStage >= gameState.maxStages) {
            // Victory!
            gameState.isAnimating = false;
            showResult('ชนะเกม!', true);
        } else {
            // Next stage
            // Heal player between stages
            const healAmount = Math.floor(gameState.player.maxHp * 0.4);
            gameState.player.hp = Math.min(gameState.player.hp + healAmount, gameState.player.maxHp);
            gameState.player.stamina = gameState.player.maxStamina;
            gameState.player.shield = 0;
            gameState.player.isDefending = false;
            
            gameState.isAnimating = false; // Reset animation state
            showResult('ผ่านด่าน!', false);
        }
    }, 1000);
}

// Player Defeated
function playerDefeated() {
    gameState.isAnimating = true;
    createParticles('player', 40);
    showLog('คุณพ่ายแพ้!');
    
    setTimeout(() => {
        showResult('แพ้!', false);
    }, 1000);
}

// Show Result Screen
function showResult(text, isVictory) {
    elements.resultText.textContent = text;
    elements.resultText.style.color = isVictory ? '#2ecc71' : '#e74c3c';
    
    if (isVictory || gameState.currentStage >= gameState.maxStages) {
        elements.nextStageBtn.classList.add('hidden');
    } else {
        elements.nextStageBtn.classList.remove('hidden');
    }
    
    elements.resultScreen.classList.add('show');
}

// Show Card Container
function showCardContainer() {
    hideItemContainer();
    elements.cardContainer.innerHTML = '';
    
    gameState.player.skills.forEach((skill, index) => {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card';
        cardDiv.innerHTML = `
            <div class="card-name">${skill.name}</div>
            <div class="card-cost">💧 ${skill.cost}</div>
            <div class="card-cost">${skill.description}</div>
        `;
        cardDiv.onclick = () => {
            if (!gameState.isAnimating && gameState.isPlayerTurn) {
                useSkill(skill);
            }
        };
        elements.cardContainer.appendChild(cardDiv);
    });
    
    elements.cardContainer.classList.remove('hidden');
}

// Hide Card Container
function hideCardContainer() {
    elements.cardContainer.classList.add('hidden');
}

// Show Item Container
function showItemContainer() {
    hideCardContainer();
    elements.itemContainer.innerHTML = '';
    
    gameState.player.items.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'item';
        itemDiv.innerHTML = `
            <div class="item-name">${item.name} x${item.count}</div>
            <div class="item-description">${item.description}</div>
        `;
        itemDiv.onclick = () => {
            if (!gameState.isAnimating && gameState.isPlayerTurn) {
                useItem(item, index);
            }
        };
        elements.itemContainer.appendChild(itemDiv);
    });
    
    elements.itemContainer.classList.remove('hidden');
}

// Hide Item Container
function hideItemContainer() {
    elements.itemContainer.classList.add('hidden');
}

// Defend Action
function playerDefend() {
    if (!gameState.isPlayerTurn || gameState.isAnimating) return;
    
    gameState.isAnimating = true;
    gameState.player.isDefending = true;
    createParticles('player', 20);
    showLog(`${gameState.player.name} เตรียมป้องกัน! จะลดความเสียหายลง 50%`);
    
    setTimeout(() => {
        endPlayerTurn();
    }, 800);
}

// Event Listeners
elements.attackBtn.addEventListener('click', playerAttack);
elements.skillBtn.addEventListener('click', () => {
    if (elements.cardContainer.classList.contains('hidden')) {
        showCardContainer();
    } else {
        hideCardContainer();
    }
});
elements.cardBtn.addEventListener('click', playerDefend); // Changed to defend
elements.itemBtn.addEventListener('click', () => {
    if (elements.itemContainer.classList.contains('hidden')) {
        showItemContainer();
    } else {
        hideItemContainer();
    }
});

elements.nextStageBtn.addEventListener('click', () => {
    elements.resultScreen.classList.remove('show');
    gameState.isAnimating = false; // Add this line to reset animation state
    loadStage(gameState.currentStage + 1);
    updateUI();
});

elements.restartBtn.addEventListener('click', () => {
    elements.resultScreen.classList.remove('show');
    initGame();
});

// Start Game
initGame();