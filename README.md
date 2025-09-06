# Asteroids Game

A faithful recreation of the classic 1979 Atari arcade game Asteroids, built with HTML5 Canvas and JavaScript.

## 🚀 Play the Game

[**Play Asteroids Online**](https://marcoakes.github.io/Claude-Code-Asteroids/)

## 🎮 How to Play

### Objective
Destroy all asteroids and flying saucers while avoiding collisions. Clear each wave of asteroids to advance to the next level.

### Controls
- **← →** Arrow Keys: Rotate spaceship left/right
- **↑** Arrow Key: Thrust forward
- **SPACEBAR**: Fire bullets
- **H**: Hyperspace (emergency teleport with 10% self-destruction risk)
- **R**: Restart game (when game over)

### Gameplay Features
- **Asteroids**: Large asteroids break into 2 medium ones, medium break into 2 small ones
- **Flying Saucers**: 
  - Large saucer (appears early) shoots randomly
  - Small saucer (appears after 40,000 points) aims at your ship with increasing accuracy
- **Lives**: Start with 3 lives, gain extra life every 10,000 points
- **Scoring**:
  - Large asteroid: 20 points
  - Medium asteroid: 50 points  
  - Small asteroid: 100 points
  - Large saucer: 200 points
  - Small saucer: 1,000 points
- **Maximum Score**: 99,990 points (faithful to original arcade limitation)

## 🛠️ Running Locally

1. Clone this repository:
   ```bash
   git clone https://github.com/marcoakes/Claude-Code-Asteroids.git
   cd Claude-Code-Asteroids
   ```

2. Open `index.html` in your web browser, or serve it with a local server:
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js
   npx http-server
   ```

3. Navigate to `http://localhost:8000` in your browser

## 📁 Project Structure

```
Claude-Code-Asteroids/
├── index.html      # Main HTML file
├── asteroids.js    # Game logic and rendering
└── README.md       # This file
```

## 🎯 Game Features

- **Authentic Physics**: Realistic momentum and inertia system
- **Vector Graphics**: Clean white-on-black vector-style rendering
- **Screen Wrapping**: Objects wrap around screen edges
- **Classic AI**: Saucer behavior matches original arcade version
- **Progressive Difficulty**: More asteroids spawn as levels increase
- **Particle Effects**: Explosion effects when objects are destroyed

## 🚀 Sharing Options

### Option 1: GitHub Pages (Recommended)
1. Create a GitHub repository
2. Upload these files
3. Enable GitHub Pages in repository settings
4. Share the GitHub Pages URL

### Option 2: Free Hosting Services
- **Netlify**: Drag and drop deployment
- **Vercel**: Connect your GitHub repository
- **GitHub Codespaces**: Share a live development environment

### Option 3: Local Sharing
- Zip the files and share directly
- Host on your own web server

## 🎮 Classic Asteroids Facts

This recreation includes the famous "lurking exploit" from the original - saucers cannot aim across screen boundaries, allowing skilled players to position themselves safely while accumulating points.

## 🤝 Contributing

Feel free to fork this project and add your own enhancements! Some ideas:
- Sound effects
- High score persistence
- Mobile touch controls
- Additional power-ups

## 📜 License

This project is open source and available under the MIT License.

---

*Enjoy playing this classic arcade game! 🚀*