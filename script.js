// כפתורי חוקים וסגירה
const rulesBtn = document.getElementById('rules-btn');
const closeBtn = document.getElementById('close-btn');

// חלון החוקים + קנבס
const rules = document.getElementById('rules');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// ניקוד התחלתי
let score = 0;

// כמות לבנים (שורה/עמודה)
const brickRowCount = 9;
const brickColumnCount = 5;

// הגדרת הכדור
const ball = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  size: 10,
  speed: 4,
  dx: 4,
  dy: -4
};

// הגדרת המשטח (Paddle)
const paddle = {
  x: canvas.width / 2 - 40,
  y: canvas.height - 20,
  w: 80,
  h: 10,
  speed: 8,
  dx: 0
};

// הגדרת הלבנים (מידות, מרווחים ומיקום התחלתי)
const brickInfo = {
  w: 70,
  h: 20,
  padding: 10,
  offsetX: 45,
  offsetY: 60,
  visible: true
};

// יצירת מערך לבנים דו־ממדי (עמודות * שורות)
const bricks = [];
for (let i = 0; i < brickRowCount; i++) {
  bricks[i] = [];
  for (let j = 0; j < brickColumnCount; j++) {
    const x = i * (brickInfo.w + brickInfo.padding) + brickInfo.offsetX;
    const y = j * (brickInfo.h + brickInfo.padding) + brickInfo.offsetY;
    bricks[i][j] = { x, y, ...brickInfo };
  }
}

// ציור הכדור
function drawBall() {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
  ctx.fillStyle = '#0095dd';
  ctx.fill();
  ctx.closePath();
}

// ציור המשטח
function drawPaddle() {
  ctx.beginPath();
  ctx.rect(paddle.x, paddle.y, paddle.w, paddle.h);
  ctx.fillStyle = '#0095dd';
  ctx.fill();
  ctx.closePath();
}

// ציור הניקוד
function drawScore() {
  ctx.font = '20px Arial';
  ctx.fillText(`Score: ${score}`, canvas.width - 100, 30);
}

// ציור הלבנים
function drawBricks() {
  bricks.forEach(column => {
    column.forEach(brick => {
      ctx.beginPath();
      ctx.rect(brick.x, brick.y, brick.w, brick.h);
      ctx.fillStyle = brick.visible ? '#0095dd' : 'transparent';
      ctx.fill();
      ctx.closePath();
    });
  });
}

// הזזת המשטח ימינה/שמאלה + הגבלת יציאה מגבולות הקנבס
function movePaddle() {
  paddle.x += paddle.dx;

  // קיר ימני
  if (paddle.x + paddle.w > canvas.width) {
    paddle.x = canvas.width - paddle.w;
  }

  // קיר שמאלי
  if (paddle.x < 0) {
    paddle.x = 0;
  }
}

// הזזת הכדור + בדיקות התנגשות
function moveBall() {
  ball.x += ball.dx;
  ball.y += ball.dy;

  // התנגשות בקירות ימין/שמאל
  if (ball.x + ball.size > canvas.width || ball.x - ball.size < 0) {
    ball.dx *= -1;
  }

  // התנגשות בקיר עליון
  if (ball.y - ball.size < 0) {
    ball.dy *= -1;
  }

  // התנגשות עם המשטח
  if (
    ball.x - ball.size > paddle.x &&
    ball.x + ball.size < paddle.x + paddle.w &&
    ball.y + ball.size > paddle.y
  ) {
    ball.dy = -ball.speed;
  }

  // התנגשות עם לבנים
  bricks.forEach(column => {
    column.forEach(brick => {
      if (!brick.visible) return;

      // בדיקת חפיפה בין הכדור ללבנה
      if (
        ball.x - ball.size > brick.x &&
        ball.x + ball.size < brick.x + brick.w &&
        ball.y + ball.size > brick.y &&
        ball.y - ball.size < brick.y + brick.h
      ) {
        ball.dy *= -1;
        brick.visible = false;
        increaseScore();
      }
    });
  });

  // פגיעה בתחתית = הפסד (איפוס ניקוד והחזרת לבנים)
  if (ball.y + ball.size > canvas.height) {
    showAllBricks();
    score = 0;

    // אופציונלי: להחזיר את הכדור למרכז
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = ball.speed;
    ball.dy = -ball.speed;
  }
}

// העלאת ניקוד
function increaseScore() {
  score++;

  // אם שברנו את כל הלבנים → להחזיר הכל
  // שים לב: במקור היה brickRowCount * brickRowCount (טעות קטנה)
  const totalBricks = brickRowCount * brickColumnCount;
  if (score % totalBricks === 0) {
    showAllBricks();
  }
}

// החזרת כל הלבנים
function showAllBricks() {
  bricks.forEach(column => {
    column.forEach(brick => (brick.visible = true));
  });
}

// ציור כל האובייקטים
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBall();
  drawPaddle();
  drawScore();
  drawBricks();
}

// לולאת המשחק
function update() {
  movePaddle();
  moveBall();
  draw();
  requestAnimationFrame(update);
}

update();

// מקשים לחיצה
function keyDown(e) {
  if (e.key === 'Right' || e.key === 'ArrowRight') {
    paddle.dx = paddle.speed;
  } else if (e.key === 'Left' || e.key === 'ArrowLeft') {
    paddle.dx = -paddle.speed;
  }
}

// מקשים שחרור
function keyUp(e) {
  if (
    e.key === 'Right' ||
    e.key === 'ArrowRight' ||
    e.key === 'Left' ||
    e.key === 'ArrowLeft'
  ) {
    paddle.dx = 0;
  }
}

// מאזינים למקלדת
document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);

// פתיחה/סגירה של חלון החוקים
rulesBtn.addEventListener('click', () => rules.classList.add('show'));
closeBtn.addEventListener('click', () => rules.classList.remove('show'));
