class Tamagotchi {
    constructor() {
        this.name = "Tamagotchi";
        this.health = 100;
        this.hunger = 100;
        this.happiness = 100;
        this.energy = 100;
        this.cleanliness = 100;
        this.age = 0;
        this.isSleeping = false;
        this.evolutionStage = 0; // 0: ovo, 1: bebê, 2: adulto
        this.intervalId = null;
        this.lowStatusIntervalId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startGameLoop();
        this.startLowStatusCheck();
        this.updateDisplay();
    }

    setupEventListeners() {
        // Botões de ação
        document.getElementById('action-feed').addEventListener('click', () => this.feed());
        document.getElementById('action-play').addEventListener('click', () => this.play());
        document.getElementById('action-sleep').addEventListener('click', () => this.toggleSleep());
        document.getElementById('action-clean').addEventListener('click', () => this.clean());

        // Botões de controle do jogo
        document.getElementById('save-game-btn').addEventListener('click', () => this.saveGame());
        document.getElementById('load-game-btn').addEventListener('click', () => this.loadGame());
        document.getElementById('reset-game-btn').addEventListener('click', () => this.resetGame());

        // Botão de fechar mensagem
        document.getElementById('close-message-btn').addEventListener('click', () => this.hideMessage());

        // Novo listener para editar nome
        document.getElementById('edit-name-btn').addEventListener('click', () => this.showNameModal());
        document.getElementById('confirm-name-btn').addEventListener('click', () => this.changeName());
        document.getElementById('cancel-name-btn').addEventListener('click', () => this.hideNameModal());
        
        // Fechar modal ao pressionar Enter no input
        document.getElementById('name-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.changeName();
            }
        });
    }

    startGameLoop() {
        // Atualiza o estado do Tamagotchi a cada 2 segundos
        this.intervalId = setInterval(() => {
            if (!this.isSleeping) {
                this.increaseHunger(-2);
                this.increaseHappiness(-1);
                this.increaseEnergy(-1);
                this.increaseCleanliness(-0.5);
                
                // Envelhecer a cada minuto (30 intervalos de 2 segundos)
                if (this.age % 30 === 0 && this.age > 0) {
                    this.increaseAge(1);
                }
                
                this.increaseAge(0.033); // Aproximadamente 1 dia a cada 30 intervalos (1 minuto)
            } else {
                // Recupera energia mais rápido enquanto dorme
                this.increaseEnergy(5);
                
                // Se energia estiver cheia, acorda
                if (this.energy >= 100) {
                    this.toggleSleep();
                    this.showMessage("Seu Tamagotchi acordou descansado!");
                }
            }
            
            // Verifica se o Tamagotchi evoluiu
            this.checkEvolution();
            
            // Atualiza a exibição
            this.updateDisplay();
            
            // Verifica condições de morte
            this.checkDeathConditions();
        }, 2000);
    }

    startLowStatusCheck() {
        // Verifica se algum status está baixo a cada segundo e reduz a saúde
        this.lowStatusIntervalId = setInterval(() => {
            let lowStatusCount = 0;
            
            if (this.hunger < 30) {
                this.increaseHealth(-1);
                lowStatusCount++;
            }
            
            if (this.happiness < 30) {
                this.increaseHealth(-1);
                lowStatusCount++;
            }
            
            if (this.energy < 30) {
                this.increaseHealth(-1);
                lowStatusCount++;
            }
            
            if (this.cleanliness < 30) {
                this.increaseHealth(-1);
                lowStatusCount++;
            }
            
            // Se houver múltiplos status baixos, reduz saúde adicional
            if (lowStatusCount > 1) {
                this.increaseHealth(-(lowStatusCount - 1));
            }
            
            this.updateDisplay();
        }, 1000);
    }

    feed() {
        if (this.isSleeping) {
            this.showMessage("Seu Tamagotchi está dormindo e não pode comer agora.");
            return;
        }
        
        this.increaseHunger(25);
        this.increaseCleanliness(-5);
        this.showMessage("Nom nom! Seu Tamagotchi foi alimentado.");
        this.updateDisplay();
    }

    play() {
        if (this.isSleeping) {
            this.showMessage("Seu Tamagotchi está dormindo e não pode brincar agora.");
            return;
        }
        
        if (this.energy < 20) {
            this.showMessage("Seu Tamagotchi está muito cansado para brincar.");
            return;
        }
        
        this.increaseHappiness(20);
        this.increaseEnergy(-15);
        this.increaseHunger(-5);
        this.showMessage("Seu Tamagotchi se divertiu brincando!");
        this.updateDisplay();
    }

    toggleSleep() {
        this.isSleeping = !this.isSleeping;
        
        if (this.isSleeping) {
            this.showMessage("Seu Tamagotchi foi dormir. Zzzzz...");
        } else {
            this.showMessage("Seu Tamagotchi acordou!");
        }
        
        this.updatePetImage();
    }

    clean() {
        if (this.isSleeping) {
            this.showMessage("Seu Tamagotchi está dormindo e não pode ser limpo agora.");
            return;
        }
        
        this.increaseCleanliness(30);
        this.showMessage("Seu Tamagotchi está limpinho e cheiroso!");
        this.updateDisplay();
    }

    increaseHunger(amount) {
        this.hunger = Math.max(0, Math.min(100, this.hunger + amount));
    }

    increaseHappiness(amount) {
        this.happiness = Math.max(0, Math.min(100, this.happiness + amount));
    }

    increaseEnergy(amount) {
        this.energy = Math.max(0, Math.min(100, this.energy + amount));
    }

    increaseCleanliness(amount) {
        this.cleanliness = Math.max(0, Math.min(100, this.cleanliness + amount));
    }

    increaseHealth(amount) {
        this.health = Math.max(0, Math.min(100, this.health + amount));
    }

    increaseAge(amount) {
        const previousAge = Math.floor(this.age);
        this.age += amount;
        const newAge = Math.floor(this.age);
        
        // Mostrar mensagem apenas quando completar um dia novo
        if (newAge > previousAge) {
            this.showMessage(`Seu Tamagotchi completou ${newAge} dias!`);
        }
    }

    checkEvolution() {
        let newStage = this.evolutionStage;
        
        if (this.age >= 3 && this.evolutionStage === 0) {
            newStage = 1; // De ovo para bebê
        } else if (this.age >= 7 && this.evolutionStage === 1) {
            newStage = 2; // De bebê para adulto
        }
        
        if (newStage !== this.evolutionStage) {
            this.evolutionStage = newStage;
            this.updatePetImage();
            
            let message = "";
            if (this.evolutionStage === 1) {
                message = "Seu ovo chocou! Nasceu um lindo Tamagotchi bebê!";
            } else if (this.evolutionStage === 2) {
                message = "Seu Tamagotchi cresceu e se tornou adulto!";
            }
            
            this.showMessage(message);
        }
    }

    updatePetImage() {
        const petImage = document.getElementById('pet-image');
        const petMood = document.getElementById('pet-mood');
        
        // Remove todas as classes de imagem existentes
        petImage.className = 'pet-image';
        
        if (this.isSleeping) {
            petImage.classList.add('sleeping');
            petMood.textContent = "😴";
            return;
        }
        
        // Adiciona a classe baseada no estágio de evolução e humor
        switch (this.evolutionStage) {
            case 0: // Ovo
                petImage.classList.add('egg');
                petMood.textContent = "🥚";
                break;
            case 1: // Bebê
                petImage.classList.add('baby');
                if (this.happiness < 30) {
                    petImage.classList.add('sad');
                    petMood.textContent = "😢";
                } else {
                    petMood.textContent = "😊";
                }
                break;
            case 2: // Adulto
                petImage.classList.add('adult');
                // Muda a aparência baseada no humor
                if (this.happiness >= 80) {
                    petImage.classList.add('happy');
                    petMood.textContent = "😄";
                } else if (this.happiness >= 50) {
                    petImage.classList.add('content');
                    petMood.textContent = "😊";
                } else if (this.happiness >= 30) {
                    petImage.classList.add('neutral');
                    petMood.textContent = "😐";
                } else {
                    petImage.classList.add('sad');
                    petMood.textContent = "😢";
                }
                break;
        }
        
        // Se a saúde estiver baixa, adiciona efeito de piscar
        if (this.health < 30) {
            petImage.classList.add('low-health');
        }
    }

    updateProgressBars() {
        document.getElementById('health-bar').style.width = `${this.health}%`;
        document.getElementById('hunger-bar').style.width = `${this.hunger}%`;
        document.getElementById('happiness-bar').style.width = `${this.happiness}%`;
        document.getElementById('energy-bar').style.width = `${this.energy}%`;
        document.getElementById('cleanliness-bar').style.width = `${this.cleanliness}%`;
        
        // Muda a cor da barra conforme o valor
        this.updateBarColor('health-bar', this.health);
        this.updateBarColor('hunger-bar', this.hunger);
        this.updateBarColor('happiness-bar', this.happiness);
        this.updateBarColor('energy-bar', this.energy);
        this.updateBarColor('cleanliness-bar', this.cleanliness);
    }

    updateBarColor(barId, value) {
        const bar = document.getElementById(barId);
        if (value < 30) {
            bar.style.backgroundColor = '#dc3545'; // Vermelho para valores baixos
        } else if (value < 70) {
            bar.style.backgroundColor = '#ffc107'; // Amarelo para valores médios
        } else {
            bar.style.backgroundColor = '#28a745'; // Verde para valores altos
        }
    }

    updateDisplay() {
        // Atualiza os valores na interface
        document.getElementById('pet-name').textContent = this.name;
        document.getElementById('status-health').textContent = `${Math.round(this.health)}%`;
        document.getElementById('status-hunger').textContent = `${Math.round(this.hunger)}%`;
        document.getElementById('status-happiness').textContent = `${Math.round(this.happiness)}%`;
        document.getElementById('status-energy').textContent = `${Math.round(this.energy)}%`;
        document.getElementById('status-cleanliness').textContent = `${Math.round(this.cleanliness)}%`;
        document.getElementById('status-age').textContent = `${Math.floor(this.age)} dias`;
        
        // Atualiza a imagem do pet
        this.updatePetImage();
        
        // Altera a cor dos valores baixos para vermelho
        this.toggleLowStatus('status-health', this.health < 30);
        this.toggleLowStatus('status-hunger', this.hunger < 30);
        this.toggleLowStatus('status-happiness', this.happiness < 30);
        this.toggleLowStatus('status-energy', this.energy < 30);
        this.toggleLowStatus('status-cleanliness', this.cleanliness < 30);
        
        // Pisca o status de saúde se estiver baixo
        this.blinkLowHealth();
        
        // Atualiza as barras de progresso
        this.updateProgressBars();
    }

    toggleLowStatus(elementId, isLow) {
        const element = document.getElementById(elementId);
        if (isLow) {
            element.classList.add('low');
        } else {
            element.classList.remove('low');
        }
    }

    blinkLowHealth() {
        const healthElement = document.getElementById('status-health');
        if (this.health < 30) {
            healthElement.classList.add('blink');
        } else {
            healthElement.classList.remove('blink');
        }
    }

    checkDeathConditions() {
        if (this.health <= 0) {
            this.showMessage("Seu Tamagotchi morreu! 😭", true);
            clearInterval(this.intervalId);
            clearInterval(this.lowStatusIntervalId);
        } else if (this.hunger <= 0) {
            this.showMessage("Seu Tamagotchi morreu de fome! 😭", true);
            clearInterval(this.intervalId);
            clearInterval(this.lowStatusIntervalId);
        } else if (this.happiness <= 0) {
            this.showMessage("Seu Tamagotchi morreu de tristeza! 😭", true);
            clearInterval(this.intervalId);
            clearInterval(this.lowStatusIntervalId);
        } else if (this.cleanliness <= 0) {
            this.showMessage("Seu Tamagotchi morreu de doenças por falta de higiene! 😭", true);
            clearInterval(this.intervalId);
            clearInterval(this.lowStatusIntervalId);
        }
    }

    showMessage(message, isGameOver = false) {
        const messageBox = document.getElementById('message-box');
        const messageText = document.getElementById('message-text');
        
        messageText.textContent = message;
        messageBox.style.display = 'flex';
        
        if (isGameOver) {
            const closeBtn = document.getElementById('close-message-btn');
            closeBtn.textContent = "Novo Jogo";
            closeBtn.onclick = () => {
                this.resetGame();
                messageBox.style.display = 'none';
            };
        }
    }

    hideMessage() {
        document.getElementById('message-box').style.display = 'none';
    }

    showNameModal() {
        if (this.isSleeping) {
            this.showMessage("Seu Tamagotchi está dormindo. Espere ele acordar para mudar o nome.");
            return;
        }
        
        document.getElementById('name-input').value = this.name;
        document.getElementById('name-modal').style.display = 'flex';
        document.getElementById('name-input').focus();
        document.getElementById('name-input').select();
    }

    hideNameModal() {
        document.getElementById('name-modal').style.display = 'none';
    }

    changeName() {
        const newName = document.getElementById('name-input').value.trim();
        
        if (newName === '') {
            this.showMessage("Por favor, digite um nome válido.");
            return;
        }
        
        if (newName.length > 15) {
            this.showMessage("O nome deve ter no máximo 15 caracteres.");
            return;
        }
        
        this.name = newName;
        this.updateDisplay();
        this.hideNameModal();
        this.showMessage(`Nome alterado para: ${newName}`);
    }

    saveGame() {
        const gameData = {
            name: this.name,
            health: this.health,
            hunger: this.hunger,
            happiness: this.happiness,
            energy: this.energy,
            cleanliness: this.cleanliness,
            age: this.age,
            isSleeping: this.isSleeping,
            evolutionStage: this.evolutionStage
        };
        
        localStorage.setItem('tamagotchiSave', JSON.stringify(gameData));
        this.showMessage("Jogo salvo com sucesso!");
    }

    loadGame() {
        const savedData = localStorage.getItem('tamagotchiSave');
        
        if (!savedData) {
            this.showMessage("Nenhum jogo salvo encontrado.");
            return;
        }
        
        try {
            const gameData = JSON.parse(savedData);
            
            this.name = gameData.name;
            this.health = gameData.health;
            this.hunger = gameData.hunger;
            this.happiness = gameData.happiness;
            this.energy = gameData.energy;
            this.cleanliness = gameData.cleanliness;
            this.age = gameData.age;
            this.isSleeping = gameData.isSleeping;
            this.evolutionStage = gameData.evolutionStage;
            
            this.updateDisplay();
            this.showMessage("Jogo carregado com sucesso!");
        } catch (e) {
            this.showMessage("Erro ao carregar o jogo salvo.");
        }
    }

    resetGame() {
        clearInterval(this.intervalId);
        clearInterval(this.lowStatusIntervalId);
        
        this.name = "Tamagotchi";
        this.health = 100;
        this.hunger = 100;
        this.happiness = 100;
        this.energy = 100;
        this.cleanliness = 100;
        this.age = 0;
        this.isSleeping = false;
        this.evolutionStage = 0;
        
        this.updateDisplay();
        this.startGameLoop();
        this.startLowStatusCheck();
        this.showMessage("Novo jogo iniciado!");
    }
}

// Inicializa o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    const tamagotchi = new Tamagotchi();
});