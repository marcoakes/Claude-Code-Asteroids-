class AsteroidsGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameState = 'playing'; // 'playing', 'gameOver'
        
        this.keys = {};
        this.ship = null;
        this.bullets = [];
        this.asteroids = [];
        this.saucers = [];
        this.particles = [];
        
        this.saucerSpawnTimer = 0;
        this.saucerSpawnDelay = 10000; // 10 seconds
        
        this.init();
    }
    
    init() {
        this.setupControls();
        this.createShip();
        this.createAsteroids();
        this.gameLoop();
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'Space') {
                e.preventDefault();
                this.shoot();
            }
            if (e.code === 'KeyH') {
                this.hyperspace();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    createShip() {
        this.ship = {
            x: this.width / 2,
            y: this.height / 2,
            angle: 0,
            velocity: { x: 0, y: 0 },
            thrust: 0.2,
            rotationSpeed: 0.15,
            size: 10,
            invulnerable: 0,
            visible: true
        };
    }
    
    createAsteroids() {
        this.asteroids = [];
        const baseAsteroidCount = 4 + Math.floor(this.level / 2);
        const asteroidCount = Math.min(baseAsteroidCount, 12);
        
        for (let i = 0; i < asteroidCount; i++) {
            this.createAsteroid('large');
        }
    }
    
    createAsteroid(size, x, y) {
        const sizes = {
            large: { radius: 50, points: 20, speed: 1 },
            medium: { radius: 25, points: 50, speed: 1.5 },
            small: { radius: 12, points: 100, speed: 2 }
        };
        
        const config = sizes[size];
        let posX = x !== undefined ? x : Math.random() * this.width;
        let posY = y !== undefined ? y : Math.random() * this.height;
        
        // If no specific position, ensure asteroid doesn't spawn too close to ship
        if (x === undefined || y === undefined) {
            while (this.distance(posX, posY, this.ship.x, this.ship.y) < 100) {
                posX = Math.random() * this.width;
                posY = Math.random() * this.height;
            }
        }
        
        const asteroid = {
            x: posX,
            y: posY,
            size: size,
            radius: config.radius,
            points: config.points,
            velocity: {
                x: (Math.random() - 0.5) * config.speed,
                y: (Math.random() - 0.5) * config.speed
            },
            rotationSpeed: (Math.random() - 0.5) * 0.1,
            angle: Math.random() * Math.PI * 2,
            vertices: this.generateAsteroidVertices(config.radius)
        };
        
        this.asteroids.push(asteroid);
    }
    
    generateAsteroidVertices(baseRadius) {
        const vertices = [];
        const sides = 8 + Math.floor(Math.random() * 8);
        
        for (let i = 0; i < sides; i++) {
            const angle = (i / sides) * Math.PI * 2;
            const radius = baseRadius * (0.8 + Math.random() * 0.4);
            vertices.push({
                x: Math.cos(angle) * radius,
                y: Math.sin(angle) * radius
            });
        }
        
        return vertices;
    }
    
    shoot() {
        if (this.gameState !== 'playing' || !this.ship.visible) return;
        
        const bullet = {
            x: this.ship.x + Math.cos(this.ship.angle) * this.ship.size,
            y: this.ship.y + Math.sin(this.ship.angle) * this.ship.size,
            velocity: {
                x: Math.cos(this.ship.angle) * 7,
                y: Math.sin(this.ship.angle) * 7
            },
            life: 60 // bullets last 1 second at 60fps
        };
        
        this.bullets.push(bullet);
    }
    
    hyperspace() {
        if (this.gameState !== 'playing' || !this.ship.visible) return;
        
        // 10% chance of self-destruction
        if (Math.random() < 0.1) {
            this.destroyShip();
            return;
        }
        
        // Random teleportation
        this.ship.x = Math.random() * this.width;
        this.ship.y = Math.random() * this.height;
        this.ship.velocity.x = 0;
        this.ship.velocity.y = 0;
        
        // Brief invulnerability
        this.ship.invulnerable = 120;
    }
    
    createSaucer() {
        const isSmall = this.score >= 40000;
        const size = isSmall ? 'small' : 'large';
        
        const saucer = {
            x: Math.random() < 0.5 ? -50 : this.width + 50,
            y: Math.random() * this.height,
            size: size,
            radius: isSmall ? 15 : 30,
            points: isSmall ? 1000 : 200,
            velocity: {
                x: (Math.random() < 0.5 ? 1 : -1) * (isSmall ? 2 : 1.5),
                y: (Math.random() - 0.5) * 2
            },
            shootTimer: 0,
            shootDelay: isSmall ? 60 : 90
        };
        
        this.saucers.push(saucer);
    }
    
    updateShip() {
        if (!this.ship.visible) return;
        
        // Handle input
        if (this.keys['ArrowLeft']) {
            this.ship.angle -= this.ship.rotationSpeed;
        }
        if (this.keys['ArrowRight']) {
            this.ship.angle += this.ship.rotationSpeed;
        }
        if (this.keys['ArrowUp']) {
            this.ship.velocity.x += Math.cos(this.ship.angle) * this.ship.thrust;
            this.ship.velocity.y += Math.sin(this.ship.angle) * this.ship.thrust;
        }
        
        // Apply velocity
        this.ship.x += this.ship.velocity.x;
        this.ship.y += this.ship.velocity.y;
        
        // Apply friction
        this.ship.velocity.x *= 0.99;
        this.ship.velocity.y *= 0.99;
        
        // Wrap around screen
        this.ship.x = (this.ship.x + this.width) % this.width;
        this.ship.y = (this.ship.y + this.height) % this.height;
        
        // Handle invulnerability
        if (this.ship.invulnerable > 0) {
            this.ship.invulnerable--;
        }
    }
    
    updateBullets() {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            
            bullet.x += bullet.velocity.x;
            bullet.y += bullet.velocity.y;
            bullet.life--;
            
            // Wrap around screen
            bullet.x = (bullet.x + this.width) % this.width;
            bullet.y = (bullet.y + this.height) % this.height;
            
            // Remove expired bullets
            if (bullet.life <= 0) {
                this.bullets.splice(i, 1);
            }
        }
    }
    
    updateAsteroids() {
        this.asteroids.forEach(asteroid => {
            asteroid.x += asteroid.velocity.x;
            asteroid.y += asteroid.velocity.y;
            asteroid.angle += asteroid.rotationSpeed;
            
            // Wrap around screen
            asteroid.x = (asteroid.x + this.width) % this.width;
            asteroid.y = (asteroid.y + this.height) % this.height;
        });
    }
    
    updateSaucers() {
        for (let i = this.saucers.length - 1; i >= 0; i--) {
            const saucer = this.saucers[i];
            
            saucer.x += saucer.velocity.x;
            saucer.y += saucer.velocity.y;
            
            // Wrap vertically
            saucer.y = (saucer.y + this.height) % this.height;
            
            // Remove if off screen horizontally
            if (saucer.x < -100 || saucer.x > this.width + 100) {
                this.saucers.splice(i, 1);
                continue;
            }
            
            // Shooting logic
            saucer.shootTimer++;
            if (saucer.shootTimer >= saucer.shootDelay) {
                this.saucerShoot(saucer);
                saucer.shootTimer = 0;
            }
        }
    }
    
    saucerShoot(saucer) {
        let targetX, targetY;
        
        if (saucer.size === 'small' && this.ship.visible) {
            // Small saucer aims at player (with some inaccuracy based on score)
            const accuracy = Math.max(0.1, 1 - (this.score - 40000) / 20000);
            const angleToShip = Math.atan2(this.ship.y - saucer.y, this.ship.x - saucer.x);
            const randomOffset = (Math.random() - 0.5) * accuracy;
            const shootAngle = angleToShip + randomOffset;
            
            targetX = Math.cos(shootAngle) * 4;
            targetY = Math.sin(shootAngle) * 4;
        } else {
            // Large saucer shoots randomly
            const randomAngle = Math.random() * Math.PI * 2;
            targetX = Math.cos(randomAngle) * 3;
            targetY = Math.sin(randomAngle) * 3;
        }
        
        const bullet = {
            x: saucer.x,
            y: saucer.y,
            velocity: { x: targetX, y: targetY },
            life: 120,
            fromSaucer: true
        };
        
        this.bullets.push(bullet);
    }
    
    checkCollisions() {
        // Ship vs Asteroids
        if (this.ship.visible && this.ship.invulnerable === 0) {
            this.asteroids.forEach(asteroid => {
                if (this.distance(this.ship.x, this.ship.y, asteroid.x, asteroid.y) < asteroid.radius + this.ship.size) {
                    this.destroyShip();
                }
            });
        }
        
        // Ship vs Saucers
        if (this.ship.visible && this.ship.invulnerable === 0) {
            this.saucers.forEach(saucer => {
                if (this.distance(this.ship.x, this.ship.y, saucer.x, saucer.y) < saucer.radius + this.ship.size) {
                    this.destroyShip();
                }
            });
        }
        
        // Ship vs Saucer bullets
        if (this.ship.visible && this.ship.invulnerable === 0) {
            for (let i = this.bullets.length - 1; i >= 0; i--) {
                const bullet = this.bullets[i];
                if (bullet.fromSaucer) {
                    if (this.distance(this.ship.x, this.ship.y, bullet.x, bullet.y) < this.ship.size + 2) {
                        this.destroyShip();
                        this.bullets.splice(i, 1);
                        break;
                    }
                }
            }
        }
        
        // Bullets vs Asteroids
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            if (bullet.fromSaucer) continue;
            
            for (let j = this.asteroids.length - 1; j >= 0; j--) {
                const asteroid = this.asteroids[j];
                if (this.distance(bullet.x, bullet.y, asteroid.x, asteroid.y) < asteroid.radius) {
                    this.destroyAsteroid(asteroid, j);
                    this.bullets.splice(i, 1);
                    break;
                }
            }
        }
        
        // Bullets vs Saucers
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            if (bullet.fromSaucer) continue;
            
            for (let j = this.saucers.length - 1; j >= 0; j--) {
                const saucer = this.saucers[j];
                if (this.distance(bullet.x, bullet.y, saucer.x, saucer.y) < saucer.radius) {
                    this.addScore(saucer.points);
                    this.createExplosion(saucer.x, saucer.y);
                    this.saucers.splice(j, 1);
                    this.bullets.splice(i, 1);
                    break;
                }
            }
        }
    }
    
    destroyAsteroid(asteroid, index) {
        this.addScore(asteroid.points);
        this.createExplosion(asteroid.x, asteroid.y);
        
        // Break into smaller asteroids
        if (asteroid.size === 'large') {
            for (let i = 0; i < 2; i++) {
                this.createAsteroid('medium', asteroid.x, asteroid.y);
            }
        } else if (asteroid.size === 'medium') {
            for (let i = 0; i < 2; i++) {
                this.createAsteroid('small', asteroid.x, asteroid.y);
            }
        }
        
        this.asteroids.splice(index, 1);
        
        // Check for level completion
        if (this.asteroids.length === 0) {
            this.nextLevel();
        }
    }
    
    destroyShip() {
        this.createExplosion(this.ship.x, this.ship.y);
        this.lives--;
        
        if (this.lives <= 0) {
            this.gameState = 'gameOver';
        } else {
            this.ship.visible = false;
            this.ship.invulnerable = 180; // 3 seconds
            
            setTimeout(() => {
                if (this.gameState === 'playing') {
                    this.ship.x = this.width / 2;
                    this.ship.y = this.height / 2;
                    this.ship.velocity.x = 0;
                    this.ship.velocity.y = 0;
                    this.ship.visible = true;
                }
            }, 2000);
        }
    }
    
    createExplosion(x, y) {
        for (let i = 0; i < 8; i++) {
            const particle = {
                x: x,
                y: y,
                velocity: {
                    x: (Math.random() - 0.5) * 4,
                    y: (Math.random() - 0.5) * 4
                },
                life: 30
            };
            this.particles.push(particle);
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            particle.x += particle.velocity.x;
            particle.y += particle.velocity.y;
            particle.life--;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    nextLevel() {
        this.level++;
        this.saucerSpawnTimer = 0;
        
        setTimeout(() => {
            this.createAsteroids();
        }, 2000);
    }
    
    addScore(points) {
        this.score += points;
        
        // Extra life every 10,000 points
        if (Math.floor(this.score / 10000) > Math.floor((this.score - points) / 10000)) {
            this.lives++;
        }
        
        // Handle score rollover at 99,990
        if (this.score >= 99990) {
            this.score = 99990;
        }
    }
    
    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }
    
    render() {
        // Clear canvas
        this.ctx.fillStyle = 'black';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.strokeStyle = 'white';
        this.ctx.fillStyle = 'white';
        this.ctx.lineWidth = 2;
        
        // Render ship
        if (this.ship.visible && (this.ship.invulnerable === 0 || Math.floor(Date.now() / 100) % 2)) {
            this.renderShip();
        }
        
        // Render asteroids
        this.asteroids.forEach(asteroid => this.renderAsteroid(asteroid));
        
        // Render saucers
        this.saucers.forEach(saucer => this.renderSaucer(saucer));
        
        // Render bullets
        this.bullets.forEach(bullet => this.renderBullet(bullet));
        
        // Render particles
        this.particles.forEach(particle => this.renderParticle(particle));
        
        // Render UI
        this.renderUI();
        
        // Game Over screen
        if (this.gameState === 'gameOver') {
            this.renderGameOver();
        }
    }
    
    renderShip() {
        this.ctx.save();
        this.ctx.translate(this.ship.x, this.ship.y);
        this.ctx.rotate(this.ship.angle);
        
        this.ctx.beginPath();
        this.ctx.moveTo(15, 0);
        this.ctx.lineTo(-10, -8);
        this.ctx.lineTo(-5, 0);
        this.ctx.lineTo(-10, 8);
        this.ctx.closePath();
        this.ctx.stroke();
        
        // Thrust flame
        if (this.keys['ArrowUp']) {
            this.ctx.beginPath();
            this.ctx.moveTo(-5, 0);
            this.ctx.lineTo(-15, -3);
            this.ctx.lineTo(-15, 3);
            this.ctx.closePath();
            this.ctx.stroke();
        }
        
        this.ctx.restore();
    }
    
    renderAsteroid(asteroid) {
        this.ctx.save();
        this.ctx.translate(asteroid.x, asteroid.y);
        this.ctx.rotate(asteroid.angle);
        
        this.ctx.beginPath();
        asteroid.vertices.forEach((vertex, index) => {
            if (index === 0) {
                this.ctx.moveTo(vertex.x, vertex.y);
            } else {
                this.ctx.lineTo(vertex.x, vertex.y);
            }
        });
        this.ctx.closePath();
        this.ctx.stroke();
        
        this.ctx.restore();
    }
    
    renderSaucer(saucer) {
        this.ctx.save();
        this.ctx.translate(saucer.x, saucer.y);
        
        const size = saucer.size === 'small' ? 0.5 : 1;
        
        // Body
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, 20 * size, 8 * size, 0, 0, Math.PI * 2);
        this.ctx.stroke();
        
        // Top
        this.ctx.beginPath();
        this.ctx.ellipse(0, -4 * size, 10 * size, 6 * size, 0, 0, Math.PI * 2);
        this.ctx.stroke();
        
        this.ctx.restore();
    }
    
    renderBullet(bullet) {
        this.ctx.fillStyle = bullet.fromSaucer ? 'red' : 'white';
        this.ctx.beginPath();
        this.ctx.arc(bullet.x, bullet.y, 2, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    renderParticle(particle) {
        this.ctx.fillStyle = 'white';
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, 1, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    renderUI() {
        document.getElementById('score').textContent = this.score.toString().padStart(6, '0');
        document.getElementById('lives').textContent = this.lives;
        document.getElementById('level').textContent = this.level;
    }
    
    renderGameOver() {
        this.ctx.fillStyle = 'white';
        this.ctx.font = '48px Courier New';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('GAME OVER', this.width / 2, this.height / 2 - 50);
        
        this.ctx.font = '24px Courier New';
        this.ctx.fillText('FINAL SCORE: ' + this.score.toString().padStart(6, '0'), this.width / 2, this.height / 2);
        this.ctx.fillText('Press R to Restart', this.width / 2, this.height / 2 + 50);
        
        // Handle restart
        if (this.keys['KeyR']) {
            this.restart();
        }
    }
    
    restart() {
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameState = 'playing';
        this.bullets = [];
        this.asteroids = [];
        this.saucers = [];
        this.particles = [];
        this.saucerSpawnTimer = 0;
        this.createShip();
        this.createAsteroids();
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        this.updateShip();
        this.updateBullets();
        this.updateAsteroids();
        this.updateSaucers();
        this.updateParticles();
        this.checkCollisions();
        
        // Spawn saucers
        this.saucerSpawnTimer++;
        if (this.saucerSpawnTimer >= this.saucerSpawnDelay && this.saucers.length === 0) {
            this.createSaucer();
            this.saucerSpawnTimer = 0;
        }
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Start the game
const game = new AsteroidsGame();