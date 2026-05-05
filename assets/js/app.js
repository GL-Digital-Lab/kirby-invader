// Declare global variables
let main, ennemies, space, choix, pas, fireSpeed, craftLives, fireLives, craftMissiles, select, nbEnnemies, joueurId, start, missileTimer, vitMob, probaTir, score, nbShot, action, coucouJeTire, divScore, maintheme, splachtheme, loseSound, winSound;

// Initialize global variables
main = document.getElementById("main");
ennemies = 43;
space = 100;
choix = 1;
pas = 0;
fireSpeed = 0;
craftLives = 0;
fireLives = 0;
craftMissiles = 0;
select = document.createElement("input");
nbEnnemies = document.createElement("input");
joueurId = document.createElement("input");
start = document.createElement("button");
missileTimer = "";
vitMob = 10;
probaTir = 50;
score = 0;
nbShot = 0;
action = "";
coucouJeTire = "";
divScore = document.createElement("div");
maintheme = new Audio("./assets/snd/theme-of-samus-aran-galactic-warrior-super-metroid.mp3");
splachtheme = new Audio("./assets/snd/illusion-of-gaia-town-theme.mp3");
loseSound = new Audio("./assets/snd/sm27.mp3");
winSound = new Audio("./assets/snd/victory-sound-effects-non-copyrighted-sound.mp3");

// Create a base class for the player's spaceship and enemy ships
class Ship {
  constructor(className, left, up, speed, lives, missile) {
    this._node = document.createElement("div");
    this._node.className = className;
    this._node.style.position = "absolute";
    this._node.style.left = left + "px";
    this._node.style.top = up + "px";
    this.speed = speed;
    this.lives = lives;
    this.missile = missile;
    main.appendChild(this._node);
  }

  // Get the current position of the ship
  getPosition() {
    return this._node.style.left + " " + this._node.style.top;
  }

  // Draw the ship at a specified position
  draw(left, up) {
    this._node.style.left = left + "px";
    this._node.style.top = up + "px";
  }

  // Check if the ship is still alive
  IsAlive() {
    if (this.lives <= 0) {
      this._node.style.display = "none";
    }
    return true;
  }

  update(mouvLeft, mouvUp) {
    this._node.style.left = parseInt(this._node.style.left) + mouvLeft + "px";
    this._node.style.top = parseInt(this._node.style.top) + mouvUp + "px";

    // Keep the ship within the boundaries of the screen
    if (parseInt(this._node.style.left) < 0) {
      this._node.style.left = "0px";
    } else if (parseInt(this._node.style.left) > window.innerWidth - 40) {
      this._node.style.left = window.innerWidth - 40 + "px";
    }
    if (parseInt(this._node.style.top) < 0) {
      this._node.style.top = "0px";
    } else if (parseInt(this._node.style.top) > window.innerHeight - 40) {
      this._node.style.top = window.innerHeight - 40 + "px";
    }
  }
}

// Create a class for missiles
class Missile {
  constructor(className, left, up, speed, lives) {
    this._node = document.createElement("div");
    this._node.className = className;
    this._node.style.position = "absolute";
    this._node.style.left = left + "px";
    this._node.style.top = up + "px";
    this.speed = speed;
    this.lives = lives;
    this._node.style.display = "none";
    main.appendChild(this._node);
  }

  // Draw the missile at a specified position
  draw(left, up) {
    this._node.style.left = left + "px";
    this._node.style.top = up + "px";
  }

  // Update the position of the missile
  update() {
    this._node.style.top = parseInt(this._node.style.top) - this.speed + "px";
    testerCollision();
    if (parseInt(this._node.style.top) < -40) {
      this.lives = -100;
      missile.stopAnimation();
      this._node.style.display = "none";
    }
  }

  // Check if the missile is still alive
  IsAlive() {
    if (this.lives <= 0) {
      this._node.style.display = "none";
    }
    return true;
  }

  // Get the current position of the missile
  getPosition() {
    return this._node.style.left + " " + this._node.style.top;
  }
}

// Add methods for starting and stopping the animation of the missile
Missile.prototype.startAnimation = function (fct, interval) {
  if (this._clock) return;
  this._clock = setInterval(fct, interval);
};

Missile.prototype.stopAnimation = function () {
  clearInterval(this._clock);
  this._clock = null;
};

// Create an array to store the enemy ships
let enemies = [];

// Create a function to start the game
function start() {
  // Hide the start button
  start.style.display = "none";
  // Play the main theme music
  maintheme.play();
  // Create the player's spaceship
  let craft = new Ship("craft", 200, 500, 10, 3, 1);
  // Create the player's missile
  let missile = new Missile("missile", 0, 0, 10, 1);
  // Set the initial position of the player's missile
  missile.draw(parseInt(craft.getPosition().split(" ")[0]) + 20, parseInt(craft.getPosition().split(" ")[1]) - 20);
  // Create the enemy ships
  for (let i = 0; i < ennemies; i++) {
    enemies[i] = new Ship("ennemy", Math.random() * window.innerWidth, -50, 10, 1, 1);
  }
  // Start the animation for the enemy ships
  animateEnemies();
}

// Create a function to move the enemy ships
function animateEnemies() {
  for (let i = 0; i < ennemies; i++) {
    if (parseInt(enemies[i].getPosition().split(" ")[1]) < window.innerHeight) {
      enemies[i].update(0, vitMob);
    } else {
      enemies[i].lives = 0;
      enemies[i].IsAlive();
      score += 10;
      divScore.innerHTML = "Score : " + score;
    }
    if (Math.random() * 100 < probaTir) {
      coucouJeTire = new Missile("ennemyMissile", parseInt(enemies[i].getPosition().split(" ")[0]), parseInt(enemies[i].getPosition().split(" ")[1]), 5, 1);
      coucouJeTire.draw(parseInt(enemies[i].getPosition().split(" ")[0]) + 20, parseInt(enemies[i].getPosition().split(" ")[1]) + 20);
      coucouJeTire.startAnimation(function () {
        coucouJeTire.update();
      }, 30);
    }
  }
}

// Create a function to check for collisions between missiles and enemy ships
function testerCollision() {
  for (let i = 0; i < ennemies; i++) {
    if (
      missile.getPosition().split(" ")[0] > enemies[i].getPosition().split(" ")[0] - 20 &&
      missile.getPosition().split(" ")[0] < parseInt(enemies[i].getPosition().split(" ")[0]) + 50 &&
      missile.getPosition().split(" ")[1] > enemies[i].getPosition().split(" ")[1] - 20 &&
      missile.getPosition().split(" ")[1] < parseInt(enemies[i].getPosition().split(" ")[1]) + 50
    ) {
      enemies[i].lives--;
      missile.lives = 0;
      missile.IsAlive();
      missile.stopAnimation();
      if (enemies[i].IsAlive() == false) {
        score += 10;
        divScore.innerHTML = "Score : " + score;
      }
    }
  }
}

  // Add event listeners for keyboard input to control the player's spaceship
  document.addEventListener("keydown", function (e) {
    if (e.keyCode == 37) {
      craft.update(-10, 0);
    } else if (e.keyCode == 39) {
      craft.update(10, 0);
    } else if (e.keyCode == 38) {
      craft.update(0, -10);
    } else if (e.keyCode == 40) {
      craft.update(0, 10);
    }
  });

  // Add event listener for the space bar to fire missiles
  document.addEventListener("keydown", function (e) {
    if (e.keyCode == 32) {
      if (missile.lives <= 0) {
        missile.lives = 1;
        missile.draw(parseInt(craft.getPosition().split(" ")[0]) + 20, parseInt(craft.getPosition().split(" ")[1]) - 20);
        missile.startAnimation(function () {
          missile.update();
        }, 30);
      }
    }
  });

  // Create a function to check if the game is over
  function gameOver() {
    if (craft.IsAlive() == false) {
      maintheme.pause();
      maintheme.currentTime = 0;
      loseSound.play();
      alert("Game Over! Your final score is " + score + ".");
      document.location.reload();
    } else if (score == ennemies * 10) {
      maintheme.pause();
      maintheme.currentTime = 0;
      winSound.play();
      alert("You won! Your final score is " + score + ".");
      document.location.reload();
    }
  }

  // Create a function to check if the player's missile has hit an enemy ship
  function testerCollision() {
    for (let i = 0; i < ennemies; i++) {
      if (
        missile.getPosition().split(" ")[0] > enemies[i].getPosition().split(" ")[0] - 20 &&
        missile.getPosition().split(" ")[0] < parseInt(enemies[i].getPosition().split(" ")[0]) + 50 &&
        missile.getPosition().split(" ")[1] > enemies[i].getPosition().split(" ")[1] - 20 &&
        missile.getPosition().split(" ")[1] < parseInt(enemies[i].getPosition().split(" ")[1]) + 50
      ) {
        enemies[i].lives--;
        missile.lives = 0;
        missile.IsAlive();
        missile.stopAnimation();
        if (enemies[i].IsAlive() == false) {
          score += 10;
          divScore.innerHTML = "Score : " + score;
        }
      }
    }
  }
  // Create a function to check if an enemy missile has hit the player's ship
function testerCollisionJoueur() {
  for (let i = 0; i < ennemies; i++) {
    if (coucouJeTire.getPosition()) {
      if (
        coucouJeTire.getPosition().split(" ")[0] > craft.getPosition().split(" ")[0] - 20 &&
        coucouJeTire.getPosition().split(" ")[0] < parseInt(craft.getPosition().split(" ")[0]) + 50 &&
        coucouJeTire.getPosition().split(" ")[1] > craft.getPosition().split(" ")[1] - 20 &&
        coucouJeTire.getPosition().split(" ")[1] < parseInt(craft.getPosition().split(" ")[1]) + 50
      ) {
        coucouJeTire.lives = -100;
        craft.lives--;
        craft.IsAlive();
      }
    }
  }
}

// Create a function to update the game state
function update() {
  requestAnimationFrame(update);
  testerCollisionJoueur();
  gameOver();
}

update();

// Add event listener for the start button
start.addEventListener("click", function () {
  start();
});

// Add event listener for the select element to change the number of enemy ships
select.addEventListener("change", function () {
  ennemies = select.value;
});

// Add event listener for the input element to set the number of enemy ships
nbEnnemies.addEventListener("change", function () {
  ennemies = nbEnnemies.value;
});

