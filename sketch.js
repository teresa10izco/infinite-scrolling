let img1, img2, img3, gunImg, holeImg, bubbleImg, grassImg;
let imgGuante, imgCyborg, imgCigarro, imgTatus; // New Skins
let grassList = [];
let pWinMousePressed = false;
let a = 0;
let altura = 2000;
let F, G, H, I, J, K, L, M;
let asciiArt;

// State Variables
let appState = 'NORMAL'; // NORMAL, GUN_AIM, SHATTERING, REBUILDING
let clickTimes = []; // Stores timestamps of clicks for combo detection
let hearts = [];
let gunStartTime = 0;
let lastGunClickTime = 0; // For double tap to shoot
let shatterStartTime = 0;
let rebuildStartTime = 0;
let shards = [];

// Name Feature
let userName = "";
let isNameEntered = false;

// Shop Feature
let shopUnlocked = false;
let showShopPromo = false;
let showShopScreen = false;
let chosenSkin = null; // To store selection

let skinPrices = {
  'guante': 10,
  'cyborg': 12,
  'cigarro': 17,
  'tatus': 25
};
let ownedSkins = {
  'manooluz': true, // Default
  'guante': false,
  'cyborg': false,
  'cigarro': false,
  'tatus': false
};

// Comment & Expansion System
let systemCommentOptions = [
  "ok wait why are you glowing like that",
  "not the skin upgrade???",
  "hold on this is a HAND CARD moment",
  "oh you switched skin and unlocked god mode"
];
let activeComment = {
  text: "",
  typed: "",
  startTime: 0,
  isComplete: false,
  showReply: false,
  visible: false
};
let userReplies = []; // Stores user strings
let typingActive = false;
let showReplyInput = false;
let htmlReplyInput; // Global HTML input for mobile keyboard support
let commentIconUnlocked = false; // To show persistent comment button later

function preload() {
  // Carga de fuentes
  // Si alguna falla, el navegador usará la de sistema por defecto
  try {
    F = loadFont('faradila.otf');
    H = loadFont('Mutlu__Ornamental.ttf');
    K = loadFont('babesandbond.ttf');
    L = loadFont('SF-Pro-Display-Medium.otf'); // New font for Like Phrases
    G = loadFont('Roboto-Regular.ttf'); // System font
  } catch (e) {
    console.log("Error cargando fuentes personalizadas.");
  }

  // Fuentes de sistema
  I = "Consolas";
  J = "Arial Unicode MS";
  M = "Consolas"; // Monospace for ASCII/Maze art

  // Imágenes
  img1 = loadImage('handcursor.png');
  img2 = loadImage('manooluz.png'); // This is the light hand
  img3 = loadImage('descarga.png');
  gunImg = loadImage('gun.png');
  holeImg = loadImage('hole.png');
  bubbleImg = loadImage('pngimg.com - soap_bubbles_PNG9.png');
  grassImg = loadImage('580b585b2edbce24c47b26b8.png');

  // Load Skin Images
  imgGuante = loadImage('guante.png');
  imgCyborg = loadImage('cyborg.png');
  imgCigarro = loadImage('cigarro.png');
  imgTatus = loadImage('tatus.png');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  noCursor();

  // Redimensionado inicial
  img1.resize(30, 0);
  img2.resize(400, 0);
  if (gunImg) gunImg.resize(200, 0);
  if (holeImg) holeImg.resize(400, 0); // Much bigger hole

  // Skin Setup - resize them to match 'manooluz' size (200 width - smaller as requested)
  // Original manooluz was 400, user asked for smaller.
  if (imgGuante) imgGuante.resize(200, 0);
  if (imgCyborg) imgCyborg.resize(200, 0);
  if (imgCigarro) imgCigarro.resize(200, 0);
  if (imgTatus) imgTatus.resize(200, 0);

  // Inicialización del ASCII Art complejo
  asciiArt = "                      . . . .\n" +
    "                      ,`,`,`,`,\n" +
    ". . . .                `\\`\\`\\`\\;\n" +
    "`\\`\\`\\`\\`,             ~|;!;!;\\!\n" +
    " ~\\;\\;\\;|\\            (--,!!!~`!\n" +
    "(--,\\\\\\===~\\            (--,|||~`!\n" +
    " (--,\\\\\\===~\\            `,-,~,=,:. _,//\n" +
    "  (--,\\\\\\==~`\\           ~-=~-.---|\\;/J,\n" +
    "   (--,\\\\\\((```==.    ~'`~/         a |\n" +
    "     (-,.\\\\('('(`\\\\.  ~'=~|       \\_.  \\\n" +
    "        (,--(,(,(,'\\\\. ~'=|        \\\\_;>\n" +
    "          (,-( ,(,(,;\\\\ ~=/          \\\n" +
    "          (,-/ (.(.(,;\\\\,/            )\n" +
    "           (,--/,;,;,;,\\\\           ./------.\n" +
    "             (==,-;-'`;'           /_,----`. \\\n" +
    "          ,.--_,__.-'                    `--.  ` \\\n" +
    "         (='~-_,--/         ,        ,!,___--. \\  \\_\n" +
    "        (-/~(     |          \\    ,_-          | ) /_|\n" +
    "        (~/((\\    )\\._,      |-'          _,/ /\n" +
    "         \\\\))))  /    ./~.    |            \\_\\;\n" +
    "      ,__/////  /   /    )  /\n" +
    "       '===~'   |  |    (, <.\n" +
    "                / /        \\. \\\n" +
    "               _/ /          \\_\\\n" +
    "              /_!/            >_\\";

  // Spawn Interactive Hearts randomly
  // Distribute over the full scroll height (altura=2000)
  for (let i = 0; i < 15; i++) {
    interactiveHearts.push(new InteractiveHeart(random(50, width - 50), random(altura)));
  }

  // Setup Name Input Logic
  let nameInput = select('#nameInput');
  let startButton = select('#startButton');
  let overlay = select('#nameOverlay');

  startButton.mousePressed(() => {
    let name = nameInput.value();
    if (name.trim() !== "") {
      userName = name;
      isNameEntered = true;
      overlay.style('display', 'none');
    }
  });

  // Create hidden input for replies (improves mobile keyboard support)
  htmlReplyInput = createInput('');
  htmlReplyInput.position(-1000, -1000); // Off-screen initially
  htmlReplyInput.style('width', '250px');
  htmlReplyInput.style('height', '30px');
  htmlReplyInput.style('font-family', 'sans-serif');
  htmlReplyInput.style('border', '1px solid #ccc');
  htmlReplyInput.style('border-radius', '15px');
  htmlReplyInput.style('padding', '5px 15px');
  htmlReplyInput.hide();
}

function draw() {
  background(216); // Equivalente a #D8D8D8

  if (appState === 'NORMAL' || appState === 'GUN_AIM') {
    // 1. Draw the scrolling content
    push();
    drawScrollingContent();
    pop();

    // 2. Interactive Hearts (Static logic removed, now inside drawScrollingContent)

    // Heart Counter (Top Right) -> Icon + Number
    push();
    translate(width - 80, 20);
    // Draw Icon Heart
    noStroke();
    fill(255, 0, 0);
    beginShape();
    let s = 20; // Icon size
    translate(10, 10);
    vertex(0, 0);
    bezierVertex(-s / 2, -s / 2, -s, s / 3, 0, s);
    bezierVertex(s, s / 3, s / 2, -s / 2, 0, 0);
    endShape(CLOSE);

    // Draw Number
    fill(0);
    textAlign(LEFT, TOP);
    textSize(24);
    text(heartScore, 25, -10);
    pop();

    // Persistent Shop Button (Top Right, slightly below counter)
    if (shopUnlocked) {
      push();
      rectMode(CORNER);
      let sBtnW = 60;
      let sBtnH = 25;
      let sBtnX = width - sBtnW - 20;
      let sBtnY = 60;

      fill(200);
      stroke(0);
      strokeWeight(1);
      rect(sBtnX, sBtnY, sBtnW, sBtnH);

      fill(0);
      noStroke();
      textFont(G);
      textSize(12);
      textAlign(CENTER, CENTER);
      text("SHOP", sBtnX + sBtnW / 2, sBtnY + sBtnH / 2);
      pop();
    }

    // Persistent Comment Button (Below Shop Button)
    if (commentIconUnlocked) {
      push();
      rectMode(CENTER);
      let cBtnX = width - 50;
      let cBtnY = 110;

      // Instagram-style speech bubble icon (more accurate)
      fill(255);
      stroke(0);
      strokeWeight(1.5);
      // Main bubble body
      ellipse(cBtnX, cBtnY, 32, 28);
      // Bubble tail
      noStroke();
      triangle(cBtnX - 12, cBtnY + 8, cBtnX - 4, cBtnY + 12, cBtnX - 16, cBtnY + 18);
      stroke(0);
      line(cBtnX - 12, cBtnY + 8, cBtnX - 16, cBtnY + 18);
      line(cBtnX - 4, cBtnY + 12, cBtnX - 16, cBtnY + 18);

      // One small line inside to suggest text
      strokeWeight(1);
      line(cBtnX - 8, cBtnY - 2, cBtnX + 8, cBtnY - 2);
      line(cBtnX - 8, cBtnY + 3, cBtnX + 3, cBtnY + 3);
      pop();
    }

    // Draw "Name's Journey" Header
    if (isNameEntered) {
      push();
      textAlign(CENTER, TOP);
      textSize(16);
      fill(0);
      textFont(G); // Roboto
      text(userName + "'s journey", width / 2, 10);
      pop();
    }

    // Check Shop Unlock
    if (heartScore >= 10 && !shopUnlocked) {
      shopUnlocked = true;
      showShopPromo = true;
    }

    // Draw Shop Promo
    if (showShopPromo) {
      drawShopPromo();
    }

    // Draw Shop Screen
    if (showShopScreen) {
      drawShopScreenNew();
    }

    // 2.5 Draw Popups before Cursor (Moved here or safely at end)
    for (let p of popups) {
      p.display();
    }

    // 2.6 Draw Like Phrases (On top of everything)
    for (let i = likePhrases.length - 1; i >= 0; i--) {
      likePhrases[i].update();
      likePhrases[i].display();
      if (likePhrases[i].isDead()) {
        likePhrases.splice(i, 1);
      }
    }

    // 2.7 Update Grass (Bounce + Repel)
    for (let g of grassList) {
      g.update();
      g.display();
    }

    // 2.8 Draw Comments & Input UI
    drawCommentUI();
    drawReplyInputUI();

    // 3. Cursor Logic
    imageMode(CENTER);
    if (appState === 'NORMAL') {
      if (mouseIsPressed || (touches && touches.length > 0)) {
        // "cuando mantienes pulsado aparezca la manooluz.png"
        image(img2, mouseX, mouseY);
      } else {
        image(img1, mouseX, mouseY);
      }
    } else if (appState === 'GUN_AIM') {
      // Manual trigger: Double tap to shoot

      // Draw Gun Static (Bottom Center/Right)
      // Gun size is roughly 200x? (resized).
      push();
      imageMode(CENTER);
      image(gunImg, width / 2, height - 100);
      pop();

      // Draw Crosshair/Target at Mouse
      push();
      stroke(255, 0, 0);
      strokeWeight(2);
      noFill();
      ellipse(mouseX, mouseY, 40, 40);
      line(mouseX - 30, mouseY, mouseX + 30, mouseY);
      line(mouseX, mouseY - 30, mouseX, mouseY + 30);
      // Small center dot
      fill(255, 0, 0);
      ellipse(mouseX, mouseY, 5, 5);
      pop();

      // Display instruction
      fill(255, 0, 0);
      textAlign(CENTER, CENTER);
      textSize(20);
      text("DOUBLE TAP TO SHOT", width / 2, height - 200);
    }
    pWinMousePressed = mouseIsPressed;
  } else if (appState === 'SHATTERING') {
    // 1. Draw Frozen Background (screenCapture)
    // GLITCH EFFECT: Draw randomly offset slices
    if (random(1) > 0.5) {
      // Glitchy offset
      let xOff = random(-10, 10);
      let yOff = random(-5, 5);
      image(screenCapture, width / 2 + xOff, height / 2 + yOff);
      // Add color channel separation maybe?
      // Simplest p5 glitch: draw a rect with a color
      fill(random(255), random(255), random(255), 50);
      rect(0, random(height), width, random(5, 20));
    } else {
      image(screenCapture, width / 2, height / 2);
    }

    // 2. Draw Bullet Hole Image
    // Offset slightly relative to gun position logic (which was at mouseX, mouseY)
    // User wants: "un poco desplazado, un poco arriba a la derecha" (up and right)
    imageMode(CENTER);
    image(holeImg, impactX, impactY);

    // 3. Shards logic (kept as requested, or maybe not needed if just glitch?)
    // User didn't say remove shards, just hole. Let's show shards for dramatic effect too.
    // 3. Shards logic REMOVED for performance optimization
    // for (let shard of shards) {
    //   shard.update();
    //   shard.display();
    // }

    // Draw Popups also here? Maybe hide popups during shatter?
    // If popups exist during shatter they should probably be drawn.
    // If user wants them below cursor, they should be drawn before cursor logic?
    // But there is no cursor logic in SHATTERING. 
    // And usually popups persist.
    // However, if we move the loop into the NORMAL/GUN_AIM block, they won't show during SHATTERING.
    // This might be desired "screen is broken". 
    // Or we should draw them in SHATTERING too.
    // Given the request is about Z-index relative to cursor, moving it *inside* the first block is safest for order.
    // If user spawns popup then triggers gun, popup would disappear during shatter.
    // Let's assume that's fine or they won't overlap much.
    // Or better: Define a function drawPopups() and call it in both places?
    // Or just put it at the end of draw(), but BEFORE cursor?
    // But cursor is only in first block.
    // So if I put it at end of draw(), it is AFTER cursor.
    // So I MUST put it inside the first block before cursor.
    // And maybe inside SHATTERING block at end?

    // Let's just put it inside the first block for now as interaction is there.

    // 4. Return to NORMAL after gltiching (parpadeos)
    // "Tras unos parpadeos, vuelva a la normalidad"
    if (millis() - shatterStartTime > 2000) {
      appState = 'NORMAL';
      clickTimes = [];
      shards = [];
      hearts = []; // Reset old hearts array if any left (though we use interactiveHearts now)
    }
  }
}

function drawScrollingContent() {
  // Update and display hearts
  for (let h of interactiveHearts) {
    h.update();
    h.display(a);
    h.display(a + altura);
  }

  // Renderizado del diseño doble para scroll infinito
  dibujarTodo(a);
  dibujarTodo(a + altura);

  // Incremento del scroll
  a = a - 1;
  if (a <= -altura) {
    a = 0;
  }
}

function dibujarTodo(y) {
  // 1. EL LABERINTO (Texto M - Monospace)
  textFont(M);
  fill(0);

  textSize(22);

  textAlign(CENTER, CENTER);
  let laberinto = "╔═╦═══╦═╦═══════╦════S╔═══════╦═══╦═══════╗\n" +
    "║ ║   ║ ║       ║  ...║       ║...║.......║\n" +
    "║ ║ ║ ║ ║ ║ ══╦═╝ ║.║ ║ ╔═════╝.║.║.══╦══.║\n" +
    "║   ║ ║   ║   ║   ║.║   ║.......║...  ║...║\n" +
    "╠═══╣ ║ ╔═╩══ ║ ══╣.╚═╗ ║.══╦═══╣ ══╦═╝.║ ║\n" +
    "║   ║ ║ ║     ║   ║...║ ║...║...║   ║...║ ║\n" +
    "║ ║ ║ ║ ║ ╔═══╩══ ╠═╗.╚═╬══.║.║.╚═══╝.╔═╣ ║\n" +
    "║ ║ ║ ║ ║ ║       ║ ║...║...║.║.......║ ║ ║\n" +
    "║ ╠═╝ ║ ║ ║ ══════╣ ╠══.║.══╣.╚═════╦═╣ ║ ║\n" +
    "║ ║   ║ ║ ║       ║ ║...║...║.......║ ║   ║\n" +
    "║ ║ ╔═╩═╝ ╠═╦════ ║ ║.══╩══.╚═╦═══╗.║ ║ ══╣\n" +
    "║ ║ ║     ║ ║       ║.......  ║   ║.║     ║\n" +
    "║ ║ ║ ║ ║ ║ ║ ╔═════╩═══════╗ ║ ╔═╝.╠═══╗ ║\n" +
    "║ ║ ║ ║ ║ ║ ║ ║             ║   ║...║...║ ║\n" +
    "║ ║ ║ ║ ║ ║ ║ ║             ╠══ ║.══╝.║.╚═╣\n" +
    "║   ║ ║ ║   ║ ║             ║   ║.....║...║\n" +
    "║ ╔═╩═╣ ╚═══╝ ║             ║ ╔═╩═╦═══╩══.║\n" +
    "║ ║   ║       ║             ║ ║   ║.......║\n" +
    "║ ║ ║ ╚═══╗ ══╣             ║ ╚══ ║.╔═══╗ ║\n" +
    "║   ║     ║   ║             ║     ║.║   ║ ║\n" +
    "╠═══╩═══╗ ╚═══╣             ╠═══╗ ║.║ ══╝ ║\n" +
    "║       ║     ║             ║   ║ ║.║     ║\n" +
    "╠═══╦══ ╠═══╗ ║             ║ ══╣ ║.║ ╔═══╣\n" +
    "║   ║   ║   ║ ║             ║   ║ ║.║ ║   ║\n" +
    "║ ║ ║ ║ ║ ║ ║ ╠═══╦═══════╦═╣ ║ ║ ║.║ ╚══ ║\n" +
    "║ ║   ║ ║ ║   ║   ║       ║ ║ ║ ║ ║.║     ║\n" +
    "║ ╠══ ╠═╝ ╠═══╣ ║ ║ ║ ══╗ ║ ║ ║ ║ ║.╚═╦═══╣\n" +
    "║ ║   ║   ║   ║ ║   ║   ║   ║ ║   ║...║...║\n" +
    "║ ╚═╦═╝ ╔═╝ ══╝ ╚═╦═╩══ ╠═══╝ ╠═══╩═╗.║.║.║\n" +
    "║   ║   ║         ║     ║     ║.....║...║.║\n" +
    "║ ║ ║ ╔═╩═╦═══════╣ ════╝ ╔═══╣.╔═╗.╚═══╝.║\n" +
    "║ ║   ║   ║       ║       ║...║.║ ║.......║\n" +
    "║ ╠═══╣ ║ ║ ╔════ ╠═════╦═╝.║.║.║ ╚═════╗ ║\n" +
    "║ ║   ║ ║   ║     ║     ║...║...║       ║ ║\n" +
    "║ ║ ║ ║ ╠═══╝ ════╝ ╔══ ║.╔═╩═══╝ ══╗ ══╝ ║\n" +
    "║   ║   ║           ║.....║         ║     ║\n" +
    "╚═══╩═══╩═══════════╝E════╩═════════╩═════╝";
  text(laberinto, width / 2, y + 1500);

  // 2. IMAGEN DE DESCARGA
  image(img3, width / 2, y + 600);

  // 3. LA 'H' GIGANTE (Huye del ratón)
  textFont(K);
  fill(255, 150);
  push();
  textSize(400);
  text("H", width / 2, y + 900 - mouseX);
  pop();

  // 4. TEXTO DE LUZ (Texto H)
  textFont(H);
  fill(255, 200);
  push();
  textSize(50)
  text("yOU MIght noT bE mAde oF LIgHt\n" +
    "WCawed..asd WWEcv sKOffWADA\n" +
    "sKVs aCAWrRR vasaSWc,va MMsaY \n" +
    "yOU MIght noT bE mAde oF LIgHt\n" +
    "WCawed..asd WWEcv sKOffWADA\n" +
    "sKVs aCAWrRR vasaSWc,va MMsaY \n", 200, y + 900);
  pop();
  // 5. FRASES REPETIDAS (Texto F)
  // 5. FRASES REPETIDAS INTERACTIVAS (Boton Grass)
  textFont(F);
  textSize(55);

  // Define bounding box (approximate)
  let grassTx = width / 2;
  let grassTy = y - 30; // Center of the block
  let boxW = 600;
  let boxH = 150;

  // Check Mouse Hover relative to scrolling position
  // MouseY needs to account for the current y offset being drawn?
  // No, the drawn Y is screen coordinate. So we check against mouseY directly.
  let hover = (mouseX > grassTx - boxW / 2 && mouseX < grassTx + boxW / 2 &&
    mouseY > y - 80 && mouseY < y + 20);

  if (hover) {
    fill(255); // White on hover
    if (mouseIsPressed && !pWinMousePressed) { // Simple click trigger
      grassList.push(new Grass(mouseX, mouseY));
    }
  } else {
    fill(0);
  }

  text("Go touch some grass princess", width / 2, y);
  text("Go touch some grass princess", width / 2, y - 20);
  text("Go touch some grass princess", width / 2, y - 40);
  text("Go touch some grass princess", width / 2, y - 60);

  // 6. ELIPSES DE BRILLO
  noStroke();
  for (let i = 8; i > 0; i--) {
    fill(255, 255, 255, 20 + (i * 3));
    ellipse(width / 2, y + 900, 450 + (i * 20), 40 + (i * 10));
  }

  // 7. TEXTO SOBRE EL BRILLO
  textSize(40);
  fill(70);
  text("you might not be made of light", width / 2, y + 900);

  // 8. ARTE BRAILLE (Texto J)
  textFont(J);
  textSize(20);
  text("⠀⢸⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⡆⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣼⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⣿⣷⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣾⣿⣿⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣾⣿⣿⣿⣿⣆⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣾⣿⣿⣿⣿⣿⣿⣦⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣴⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣦⣀⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠠⠤⠤⠤⠤⠤⣶⣶⣶⣾⣿⣿⣿⣿⣿⣿⣿⣿⡿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣶⣶⣶⣶⠤⠤⠤⠤⠤\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠛⠻⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠿⠛⠋⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠻⣿⣿⣿⣿⣿⣿⣿⡿⠋⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⣿⣿⣿⣿⣿⠟⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⣿⣿⣿⡏⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠸⣿⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢿⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀\n" +
    "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⠀⠀⠀⠀⠀⠀", 400, y + 300);

  // 9. ASCII ART SIGUIENDO AL MOUSE
  textFont(M); // Monospace
  textAlign(LEFT, CENTER);
  fill(0);
  textSize(16);

  text(asciiArt, mouseX, y + 200);

  // 10. BLOQUE DE PUNTOS DINÁMICO (Texto M)
  textFont(M);
  textSize(8);
  let puntos = "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............=*...............................................................................-#............\n" +
    "............=%+...............................................................................%#............\n" +
    ".......-.....%%..............................................................................#%...%=........\n" +
    ".......+%-...+%%:...........................................................................=%=..%#.........\n" +
    "........%%#...#%%..........................................................................-%%.:%%-.........\n" +
    ".........%#%+..%%%........................................................................=%%.+%%...-#:.....\n" +
    "....=#*...#%%%=.%%%=.....................................................................*%#:%%#..-%%=......\n" +
    ".....-%%%-.=%%@%%@%@#...................................................................%%%%%#..=%%%........\n" +
    ".......+%@@%%@%@@#%@@%-...............................................................+%%%%%%=#%%#...*%+....\n" +
    "........+%%@@%%@@@%#%%@#.............................................................%%%%@@%%%%@*=#%%%:.....\n" +
    "....-%%%#.#%@@%%#%%@%*#%%+.........................................................*%##%%#%@@@%%%%%%:.......\n" +
    "......#%%%%%%@@@@@###%%##%%......................................................-%#####@%%%#%%%%#....:.....\n" +
    "........#%%%%%%%%%%@@###%####..................................................:%#####%#%#@@@@@@%%%%%%#.....\n" +
    ".......=-.#@@@@@@@#%%#%###**##-.#%........................................%@..@##*####%%%%%%%%%%%%%#-.......\n" +
    "......:%%%%%%%%%%%%@@%####*#+==%@@%......................................#@@##+**#####%%%@@@@@@@@#:::.......\n" +
    "........+%%%%@@@%%%###%%%###+---#@@@....................................#@@%++++*####%%%%%%%%%%%%%%%-.......\n" +
    ".........#%%%%%%%@@@@@@%#####=---*#@@-.................................#@@#+=++#####%@@@@@@@@@@@@#:.........\n" +
    ".........+%%%%%%%%%%%%#######*=--=+##%-.............................:-#%#*+=+++#######%%%%%%%%%%%:..........\n" +
    "...........+%%%%%%%%%%%#####*++=-..-==*+=.........................=%@@#*+++++######%%%%%%@@@@@%=............\n" +
    "...........#%%%%%%%%@@%%###**#*+===-::+#@%.......................*@@@%%##+++****##%%@@@@@%%%%%+.............\n" +
    "............*%%%%%%%%###%##*+++===-+*#%##@@-....................%@@@######*++++###%##%%%%@%%%*..............\n" +
    "..............%%%%%%%%%%###*++++=====*#%%@@@*........=@@@%....:@@@@@%%%#*++++#####%%%@@@#...................\n" +
    "...............#%%%%%#%%#**+===-::----=+%@@@@@-.....#%%@@@%..+@@@@@%%%#+++++###%%#%%%%%:....................\n" +
    "..................+%%%####+++=----::---=*#%%@@@@@@@@%*=*##@@@@@@@@@%##*+++*##%%%%%%%%%%+....................\n" +
    "..................-%#####*#*=+=-=-:::--=+*#%@@@@@@%%#+#+@%%@@@@@@@****+++##%%%%%%%%%%%+.....................\n" +
    "....................-%%####+#++*===-::-===#@@%*#%##*+-.#=+##%@@@@%%+***##%%%%%%%%%*=........................\n" +
    "......................=%##*##+#*+*+=-::-::-=+==+**+=:..-:-+#%%@@@#***#%%%%%%%%%%-...........................\n" +
    ".......................+%###*##*#*+*=+----:::--==--:....:-=+###*#####%%%%%%@=...............................\n" +
    ".........................-%#%####**#+*===-----==--:.....:-=+*##%%%##%%@#.%..................................\n" +
    "............................=+%%##%#*#+++===+*+==--:...:--=+#%@@@@%%@=......................................\n" +
    "................................-%#####**+++#%+=---------=+*#%%..##*-.......................................\n" +
    "......................................=#####%.---::-----=+++#=..............................................\n" +
    ".......................................==##*..---:::---=+==+##-.............................................\n" +
    "..........................................-++==---....:...-+#%%%%#+-........................................\n" +
    "......................................=*##++++=-:::..:-..=+*###%##%%%%%%#-..................................\n" +
    "................................:+####%%**+*+#=-::...:....+**###%###%%%%%%..................................\n" +
    "................................####%####%*#*#=--:...:--..++*#%%#%%####%@...................................\n" +
    ".................................*#*##%%####*#=----.====-=++*#%###%%%%#%%...................................\n" +
    "................................=####%%###%###+=--==+++++++*%%#%%##%@%%#%...................................\n" +
    "................................####%%##%%###%+===+*#+#*+++#%%%%%%###%*.....................................\n" +
    ".................................+%%###%%###%%+===+#%*%#+++#@%##%%###%-.....................................\n" +
    "...................................####%####%#+=+*##%%######@%%##%%###......................................\n" +
    "...................................#########%###%%###########%%###+.........................................\n" +
    ".......................................####%%*#%%%#%###*###+.:%%%#..........................................\n" +
    ".......................................=###%####%**####*###-................................................\n" +
    "............................................###%=.:#######*.................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................\n" +
    "............................................................................................................"
  // (Simplificado por espacio, puedes añadir el resto aquí)
  text(puntos, -mouseX, y + 400);

  // 11. TEXTO INTERACTIVO FINAL
  textFont(G);
  if (mouseIsPressed) {
    fill("#00FF28");
  } else {
    fill("#75AF7E");
  }
  textSize(15);
  textAlign(CENTER, CENTER); // Ensure centered alignment
  text("~$hit i wanna scape!", random(0, 500), y + random(1050, 1300));
  text("~$hit i\nwanna scape!", width / 2, y + 1500);

  // 12. USER REPLIES (Dynamics)
  textFont(G);
  fill(0);
  textSize(14);
  textAlign(LEFT, CENTER);
  for (let i = 0; i < userReplies.length; i++) {
    // Moved significantly further down (Maze ends ~2350)
    let replyY = y + 2500 + (i * 40);
    // Style it a bit like a terminal or comment log
    text("> " + userReplies[i], 50, replyY);
  }
}

function keyPressed() {
  if (key === 's' || key === 'S') {
    saveCanvas('captura', 'png');
  }
}

function mousePressed() {
  // Check popups first (reverse order to click top-most first)
  for (let i = popups.length - 1; i >= 0; i--) {
    if (popups[i].clicked(mouseX, mouseY)) {
      return; // Stop if popup handled the click
    }
  }

  // Check Reply Input first (Modal overlay)
  if (showReplyInput) {
    let w = min(350, width * 0.8);
    let h = 60;
    let x = width / 2;
    let y = height / 2;
    // Check "Post" button (Right side of the input box)
    if (mouseX > x + w / 2 - 60 && mouseX < x + w / 2 && mouseY > y - 20 && mouseY < y + 20) {
      submitReply();
    }
    return; // Block underneath
  }

  // Check System Comment Reply click
  if (activeComment.visible && activeComment.showReply) {
    let w = 280;
    let h = 80;
    let x = width - w - 20;
    let y = 100;
    // Bottom area of the comment where "Reply" text is
    if (mouseX > x + 60 && mouseX < x + 120 && mouseY > y + h - 30 && mouseY < y + h) {
      showReplyInput = true;
      currentReplyText = "";
      return;
    }
  }

  // Check Persistent Comment Button click
  if (commentIconUnlocked) {
    let cBtnX = width - 50;
    let cBtnY = 110;
    if (dist(mouseX, mouseY, cBtnX, cBtnY) < 25) {
      showReplyInput = true;
      htmlReplyInput.value('');
      return;
    }
  }

  if (appState === 'NORMAL') {
    // Check Shop Interactions First (High Z-Index)
    if (showShopPromo) {
      // Visit Shop Button: Centered at width/2, height/2 + 50
      // Size: 200x50
      if (mouseX > width / 2 - 100 && mouseX < width / 2 + 100 &&
        mouseY > height / 2 + 25 && mouseY < height / 2 + 75) {
        showShopPromo = false;
        showShopScreen = true;
        return;
      }
      return; // Block other clicks? Maybe not, but promo is modal-ish?
    }

    if (showShopScreen) {
      // Skin Selection Logic for 400x380 modal
      let modalW = 400;
      let modalH = 380;
      let mX = width / 2 - modalW / 2;
      let mY = height / 2 - modalH / 2;

      // Grid Positions (matching drawShopScreenNew)
      let row1Y = mY + 150;
      let row2Y = mY + 290;
      let col1X = width / 2 - 95;
      let col2X = width / 2 + 95;
      let iS = 100; // Icon size

      let handleSkin = (k, img) => {
        if (ownedSkins[k]) {
          if (img) img2 = img;
          showShopScreen = false;
          triggerSystemComment();
        } else if (heartScore >= skinPrices[k]) {
          heartScore -= skinPrices[k];
          ownedSkins[k] = true;
          if (img) img2 = img;
          showShopScreen = false;
          triggerSystemComment();
        }
      };

      // Guante (Top Left)
      if (mouseX > col1X - iS / 2 && mouseX < col1X + iS / 2 && mouseY > row1Y - iS / 2 && mouseY < row1Y + iS / 2) {
        handleSkin('guante', imgGuante);
        return;
      }
      // Cyborg (Top Right)
      if (mouseX > col2X - iS / 2 && mouseX < col2X + iS / 2 && mouseY > row1Y - iS / 2 && mouseY < row1Y + iS / 2) {
        handleSkin('cyborg', imgCyborg);
        return;
      }
      // Cigarro (Bottom Left)
      if (mouseX > col1X - iS / 2 && mouseX < col1X + iS / 2 && mouseY > row2Y - iS / 2 && mouseY < row2Y + iS / 2) {
        handleSkin('cigarro', imgCigarro);
        return;
      }
      // Tatus (Bottom Right)
      if (mouseX > col2X - iS / 2 && mouseX < col2X + iS / 2 && mouseY > row2Y - iS / 2 && mouseY < row2Y + iS / 2) {
        handleSkin('tatus', imgTatus);
        return;
      }

      return; // Block underneath
    }

    // Persistent Shop Button Click
    if (shopUnlocked) {
      let sBtnW = 60;
      let sBtnH = 25;
      let sBtnX = width - sBtnW - 20;
      let sBtnY = 60;
      if (mouseX > sBtnX && mouseX < sBtnX + sBtnW && mouseY > sBtnY && mouseY < sBtnY + sBtnH) {
        showShopScreen = true;
        return;
      }
    }

    // Check click on "~$hit i wanna scape!" text
    // Now centered at width/2

    // Current Scroll Y positions for the text:
    let y1 = a + 1500;
    let y2 = a + altura + 1500;

    // Hit Dimensions
    let hitW = 200; // Wider hit area
    let hitH = 80;  // Taller hit area

    // Check first instance
    if (mouseX > width / 2 - hitW / 2 && mouseX < width / 2 + hitW / 2 &&
      mouseY > y1 - hitH / 2 && mouseY < y1 + hitH / 2) {
      popups.push(new Popup(width / 2 - 150, height / 2 - 75));
      return;
    }

    // Check second instance
    if (mouseX > width / 2 - hitW / 2 && mouseX < width / 2 + hitW / 2 &&
      mouseY > y2 - hitH / 2 && mouseY < y2 + hitH / 2) {
      popups.push(new Popup(width / 2 - 150, height / 2 - 75));
      return;
    }

    // Check Interactive Hearts
    for (let h of interactiveHearts) {
      h.clicked(mouseX, mouseY);
    }

    // Generic click count for Gun triggering
    // "Cuando pulsas hasta 10 veces quiero que se cambie por esta imagen... pistola"
    // NEW: "cuando das 10 veces click seguidas en menos de 5 segundos"
    let currentTime = millis();
    clickTimes.push(currentTime);

    // Filter out clicks older than 4000ms (4 seconds)
    clickTimes = clickTimes.filter(t => currentTime - t < 4000);

    // 10 clicks required
    if (clickTimes.length >= 10) {
      appState = 'GUN_AIM';
      gunStartTime = millis();
      clickTimes = []; // Reset so it doesn't re-trigger immediately
    }
  } else if (appState === 'GUN_AIM') {
    // Check for double tap to fire
    let currentTime = millis();
    if (currentTime - lastGunClickTime < 400) { // 400ms threshold for double tap
      triggerShatter();
    }
    lastGunClickTime = currentTime;
  }
}

let impactX, impactY;

function triggerShatter() {
  // Capture the current screen before breaking it
  screenCapture = get();

  // Offset impact point "up and right" relative to mouse
  // Gun is at mouseX, mouseY. 
  // User Requested: "cuando sale la pistola, se quede quieta y aparezca una diana... segun donde la sitúes, que luego la imagen de hole aparezca ahi"
  // So NO OFFSET. Exact aim.
  impactX = mouseX;
  impactY = mouseY;

  // Grass Destruction
  for (let i = grassList.length - 1; i >= 0; i--) {
    let g = grassList[i];
    // Simple distance check or hitbox check
    // Ensure we account for scrolling position if needed? 
    // Grass position is updated with scrolling. 
    // impactX/Y are screen coordinates.
    // Grass pos.x/y are screen coordinates (updated in draw).
    // Let's check distance to hole center
    let d = dist(impactX, impactY, g.pos.x, g.pos.y);
    if (d < 100) { // arbitrary hole radius/hitbox
      grassList.splice(i, 1);
    }
  }

  // Shard generation REMOVED for performance optimization.
  // We rely on the GLITCH effect on the screenCapture + the hole image.

  appState = 'SHATTERING';
  shatterStartTime = millis();
}

// --- Classes ---

let popups = [];
let interactiveHearts = [];
let heartScore = 0;
let likePhrases = [];

class Popup {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 300;
    this.h = 150;
    this.visible = true;
  }

  display() {
    if (!this.visible) return;

    // Window Body
    fill(200);
    stroke(0);
    strokeWeight(2);
    rect(this.x, this.y, this.w, this.h);

    // Header
    fill(0, 0, 150);
    rect(this.x, this.y, this.w, 30);
    fill(255);
    noStroke();
    textSize(16);
    textAlign(LEFT, CENTER);
    textFont(G); // Explicitly use sans-serif
    text("System Message", this.x + 10, this.y + 15);

    // Content
    fill(0);
    textAlign(CENTER, CENTER);
    textSize(14);
    text("Are you sure you want to exit?", this.x + this.w / 2, this.y + 60);

    // Buttons
    // Yes Button
    fill(220);
    stroke(0);
    rect(this.x + 50, this.y + 100, 80, 30);
    fill(0);
    noStroke();
    text("Yes", this.x + 90, this.y + 115);

    // No Button
    fill(220);
    stroke(0);
    rect(this.x + 170, this.y + 100, 80, 30);
    fill(0);
    noStroke();
    text("No", this.x + 210, this.y + 115);
  }

  clicked(mx, my) {
    if (!this.visible) return false;

    // Check Yes Button
    if (mx > this.x + 50 && mx < this.x + 130 && my > this.y + 100 && my < this.y + 130) {
      popups.push(new Popup(random(width - 300), random(height - 150)));
      return true;
    }

    // Check No Button
    if (mx > this.x + 170 && mx < this.x + 250 && my > this.y + 100 && my < this.y + 130) {
      this.visible = false;
      let index = popups.indexOf(this);
      if (index > -1) popups.splice(index, 1);
      return true;
    }

    if (mx > this.x && mx < this.x + this.w && my > this.y && my < this.y + this.h) {
      return true;
    }

    return false;
  }
}

class InteractiveHeart {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = 30; // Uniform size
    this.filled = false;
    this.fillTime = 0;
  }

  update() {
    if (this.filled && millis() - this.fillTime > 30000) {
      this.filled = false;
    }
  }

  display(yOffset) {
    // Only draw if on screen
    let screenY = this.y + yOffset;
    if (screenY < -50 || screenY > height + 50) return;

    push();
    translate(this.x, screenY);
    strokeWeight(2);

    if (this.filled) {
      fill(255, 0, 0);
      stroke(255, 0, 0);
    } else {
      fill(255);
      stroke(0);
    }

    beginShape();
    vertex(0, 0);
    bezierVertex(-this.size / 2, -this.size / 2, -this.size, this.size / 3, 0, this.size);
    bezierVertex(this.size, this.size / 3, this.size / 2, -this.size / 2, 0, 0);
    endShape(CLOSE);
    pop();
  }

  clicked(mx, my) {
    // Check against current scroll positions: `a` and `a + altura`
    let y1 = this.y + a;
    let y2 = this.y + a + altura;

    // Check first instance
    let d1 = dist(mx, my, this.x, y1 + this.size / 2);
    let d2 = dist(mx, my, this.x, y2 + this.size / 2);

    // Hit detection
    if (d1 < this.size * 2.5 || d2 < this.size * 2.5) {
      if (!this.filled) {
        this.filled = true;
        this.fillTime = millis();
        heartScore++;

        // Determine which heart was clicked to spawn bubble correctly
        let spawnY = (d1 < this.size * 2.5) ? y1 : y2;
        likePhrases.push(new LikePhrase(this.x, spawnY + this.size / 2));
        return true;
      }
      return true;
    }
    return false;
  }
}

const heartPhrases = [
  "you’re literally perfect!!",
  "thank u sweetieeee!!",
  "yassssss gurl!!!",
  "you ate that up fr",
  "serving energy!!",
  "main character vibes only",
  "obsessed is an understatement",
  "stoppp I can’t breathe !!!😭",
  "she understood the assignment",
  "it’s giving ICONIC!!!!!!",
  "no crumbs left!!",
  "soft launch but make it chaotic",
  "this healed something in me",
  "I fear you devoured",
  "respectfully?? I’m screaming",
  "not me crying at 3am over this",
  "say less queen!!!",
  "this is actually illegal!!",
  "the glow up is unreal!",
  "go off angel!!"
];

class LikePhrase {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = random(150, 220); // Target Size

    // Animation properties
    this.currentScale = 0;
    this.targetScale = 1;

    // Random gentle drift
    this.vx = random(-1, 1);
    this.vy = random(-1, 1);

    this.txt = random(heartPhrases);
    this.life = 255;
    this.noiseOffset = random(1000);
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    // Growth animation
    this.currentScale = lerp(this.currentScale, this.targetScale, 0.1);

    // Add "delicate" noise movement
    this.x += map(noise(this.noiseOffset), 0, 1, -0.5, 0.5);
    this.y += map(noise(this.noiseOffset + 1000), 0, 1, -0.5, 0.5);
    this.noiseOffset += 0.01;
  }

  display() {
    push();
    translate(this.x, this.y);
    scale(this.currentScale); // Apply growth
    imageMode(CENTER);

    // Draw Bubble Image
    if (bubbleImg) {
      image(bubbleImg, 0, 0, this.size, this.size);
    } else {
      // Fallback
      noFill();
      stroke(200, 200, 255);
      strokeWeight(2);
      ellipse(0, 0, this.size);
    }

    // Draw Text inside
    textAlign(CENTER, CENTER);
    rectMode(CENTER); // Important for text wrapping box
    textFont(L); // SF Pro Display Medium
    textSize(16); // Reduced from 18
    textLeading(16); // Tighten line spacing
    fill(0);
    noStroke();

    // Wrap text within a box inside the bubble
    // Box size approx 60% of bubble size to fit safely inside circle
    let boxSize = this.size * 0.6;
    text(this.txt, 0, 0, boxSize, boxSize); // x, y, w, h

    pop();
  }

  isDead() {
    // Check if off screen depending on direction
    return (this.x < -this.size * 2 || this.x > width + this.size * 2 ||
      this.y < -this.size * 2 || this.y > height + this.size * 2);
  }
}

class Grass {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D().mult(random(2, 5));
    // Size based on image aspect or fixed
    this.size = 150;
  }

  update() {
    let mouse = createVector(mouseX, mouseY);
    let d = p5.Vector.dist(mouse, this.pos);

    // Repulsion Logic (Magnets)
    if (d < 200) {
      let force = p5.Vector.sub(this.pos, mouse);
      force.setMag(map(d, 0, 200, 2, 0)); // Stronger closer
      this.vel.add(force);
    }

    // Friction to stabilize speed
    this.vel.limit(10);

    this.pos.add(this.vel);

    // Bounce off walls
    if (this.pos.x < 0 || this.pos.x > width) this.vel.x *= -1;
    if (this.pos.y < 0 || this.pos.y > height) this.vel.y *= -1;

    // Keep in bounds
    this.pos.x = constrain(this.pos.x, 0, width);
    this.pos.y = constrain(this.pos.y, 0, height);
  }

  display() {
    push();
    imageMode(CENTER);
    translate(this.pos.x, this.pos.y);
    if (grassImg) {
      image(grassImg, 0, 0, this.size, this.size);
    } else {
      fill(0, 255, 0);
      ellipse(0, 0, this.size);
    }
    pop();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  // Optional: Adjust specific element sizes or positions if needed
}

function touchMoved() {
  return false; // Prevent default browser scrolling
}

// Shop Drawing Functions
function drawShopPromo() {
  push();
  rectMode(CORNER);
  textAlign(CENTER, CENTER);
  textFont(G); // Force same font as System Message (Roboto)

  // Modal Background Overlay
  fill(0, 0, 0, 150);
  rect(0, 0, width, height);

  // Popup Dimensions (Aligned with Popup class proportions)
  let w = 350;
  let h = 180;
  let x = width / 2 - w / 2;
  let y = height / 2 - h / 2;

  // Window Body
  fill(200); // Standard Win Gray
  stroke(0);
  strokeWeight(2);
  rect(x, y, w, h);

  // Header Bar
  fill(0, 0, 150); // Win Blue
  rect(x, y, w, 30);

  // Header Text
  fill(255);
  noStroke();
  textSize(16);
  textAlign(LEFT, CENTER);
  text("System Notification", x + 10, y + 15);

  // Content Text
  fill(0);
  textAlign(CENTER, CENTER);
  textSize(14); // Matched to Popup class
  text("You are doing a good job!", width / 2, y + 80);

  // Button
  let btnW = 120;
  let btnH = 30;
  let btnX = width / 2 - btnW / 2;
  let btnY = y + 120;

  fill(220);
  stroke(0);
  strokeWeight(1);
  rect(btnX, btnY, btnW, btnH);

  fill(0);
  noStroke();
  textSize(14); // Matched to Popup botones
  text("Visit Shop", width / 2, btnY + btnH / 2);
  pop();
}

function touchStarted(event) {
  // If touching HTML elements (like input/button), allow default behavior
  // p5.js canvas usually has class 'p5Canvas', or we can check tag name
  if (event.target.tagName === 'INPUT' || event.target.tagName === 'BUTTON') {
    return true;
  }

  // Map touch to mousePressed for logic
  // This ensures better responsiveness on some mobile browsers
  if (touches.length > 0) {
    mouseX = touches[0].x;
    mouseY = touches[0].y;
    mousePressed(); // Manually trigger logic
  }

  // Prevent default scroll only on canvas
  return false;
}

function drawShopScreenNew() {
  push();
  rectMode(CORNER);
  textAlign(CENTER, CENTER);
  imageMode(CENTER);
  textFont(G); // Use Roboto

  // Modal Background
  fill(0, 0, 0, 150);
  rect(0, 0, width, height);

  // Shop Box Dimensions - Balanced size per user request
  let w = 400;
  let h = 380; // Shorter to make icons look bigger in proportion
  let x = width / 2 - w / 2;
  let y = height / 2 - h / 2;

  // Window Body
  fill(200);
  stroke(0);
  strokeWeight(2);
  rect(x, y, w, h);

  // Header Bar
  fill(0, 0, 150);
  rect(x, y, w, 30);

  // Header Text
  fill(255);
  noStroke();
  textSize(16);
  textAlign(LEFT, CENTER);
  text("Skin Shop", x + 10, y + 15);

  // Title inside body
  fill(0);
  textAlign(CENTER, CENTER);
  textSize(18); // Matched style
  text("BUY A NEW SKIN", width / 2, y + 60);

  // Show Current Balance
  textSize(14);
  text("Balance: " + heartScore + " hearts", width / 2, y + 80);

  // Grid Centers (Matching mousePressed hit boxes)
  let row1Y = y + 150;
  let row2Y = y + 290;
  let col1X = width / 2 - 95;
  let col2X = width / 2 + 95;
  let iconDisplaySize = 100;

  // Text Config
  fill(0);
  textSize(12);

  // Helper to draw items
  let drawItem = (img, k, cx, cy) => {
    if (img) image(img, cx, cy, iconDisplaySize, iconDisplaySize);
    let label = ownedSkins[k] ? "EQUIP" : (skinPrices[k] + " hearts");
    text(label, cx, cy + 60);
  };

  drawItem(imgGuante, 'guante', col1X, row1Y);
  drawItem(imgCyborg, 'cyborg', col2X, row1Y);
  drawItem(imgCigarro, 'cigarro', col1X, row2Y);
  drawItem(imgTatus, 'tatus', col2X, row2Y);

  pop();
}

function triggerSystemComment() {
  let r = floor(random(systemCommentOptions.length));
  activeComment.text = systemCommentOptions[r];
  activeComment.typed = "";
  activeComment.startTime = millis();
  activeComment.isComplete = false;
  activeComment.showReply = false;
  activeComment.visible = true;
  typingActive = true;
  commentIconUnlocked = true; // Unlock the button for future use
}

function drawCommentUI() {
  if (!activeComment.visible) return;

  // Typewriter effect
  if (typingActive) {
    let elapsed = millis() - activeComment.startTime;
    let charCount = floor(elapsed / 50); // 50ms per char
    activeComment.typed = activeComment.text.substring(0, charCount);
    if (charCount >= activeComment.text.length) {
      typingActive = false;
      activeComment.isComplete = true;
      activeComment.showReply = true;
    }
  }

  push();
  rectMode(CORNER);
  // Position: Top Right
  let w = 280;
  let h = 80;
  let x = width - w - 20;
  let y = 100;

  // Background (Instagram style - white with subtle border)
  fill(255);
  stroke(230);
  strokeWeight(1);
  rect(x, y, w, h, 10);

  // Circular Avatar (Muta)
  fill(0, 150, 255);
  noStroke();
  ellipse(x + 30, y + 30, 40, 40);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(20);
  textFont(G);
  text("M", x + 30, y + 30);

  // System Text
  fill(50);
  textAlign(LEFT, TOP);
  textSize(12);
  textStyle(BOLD);
  text("muta_system", x + 60, y + 15);

  textStyle(NORMAL);
  textSize(11); // Slightly smaller for better fit
  let wrappedText = activeComment.typed;
  text(wrappedText, x + 60, y + 35, w - 80);

  // Reply Button
  if (activeComment.showReply) {
    fill(150);
    textSize(10);
    textStyle(BOLD);
    text("Reply", x + 60, y + h - 20);
  }

  pop();
}

function drawReplyInputUI() {
  if (!showReplyInput) {
    htmlReplyInput.hide();
    return;
  }

  push();
  rectMode(CENTER);
  let w = min(350, width * 0.8);
  let h = 60;
  let x = width / 2;
  let y = height / 2;

  // Overlay
  fill(0, 150);
  rect(width / 2, height / 2, width, height);

  // Background for the whole input area
  fill(255);
  noStroke();
  rect(x, y, w, h, 30);

  // Style and position the HTML input
  htmlReplyInput.show();
  htmlReplyInput.position(x - w / 2 + 20, y - 15);
  htmlReplyInput.style('width', (w - 100) + 'px');
  htmlReplyInput.style('background', 'transparent');
  htmlReplyInput.style('border', 'none');
  htmlReplyInput.style('outline', 'none');
  htmlReplyInput.elt.focus();

  // Post button - explicitly made more visible and larger hit area
  push();
  textAlign(RIGHT, CENTER);
  textSize(16);
  textStyle(BOLD);
  textFont(G);

  // Highlight "Post" in blue
  fill(0, 149, 246);
  text("Post", x + w / 2 - 20, y);
  pop();
}

function keyPressed() {
  if (showReplyInput) {
    if (key === 'Enter') {
      submitReply();
    }
    // No need for Backspace/char additions, HTML input handles it
  }
}

function submitReply() {
  let txt = htmlReplyInput.value();
  if (txt.trim() !== "") {
    userReplies.push(txt);
    altura += 150; // Expand height for new content
    commentIconUnlocked = true; // Unlock persistent button
  }
  htmlReplyInput.value('');
  htmlReplyInput.hide();
  showReplyInput = false;
  activeComment.visible = false;
}