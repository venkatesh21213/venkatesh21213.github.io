/* Catch the Star — small engagement game */
(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        var board     = document.getElementById('game-board');
        var overlay   = document.getElementById('game-overlay');
        var startBtn  = document.getElementById('game-start');
        var scoreEl   = document.getElementById('game-score');
        var timeEl    = document.getElementById('game-time');
        var bestEl    = document.getElementById('game-best');

        if (!board || !startBtn) return;

        var GAME_DURATION = 30;
        var SPAWN_MS      = 700;
        var STAR_LIFE_MS  = 1400;

        var score, timeLeft, spawnInterval, countdownInterval, isPlaying = false;

        // Restore best score
        var best = parseInt(localStorage.getItem('catchStarBest') || '0', 10);
        bestEl.textContent = best;

        function rand(min, max) { return Math.random() * (max - min) + min; }

        function spawnStar() {
            if (!isPlaying) return;
            var star = document.createElement('div');
            star.className = 'game-star';
            star.textContent = '⭐';

            var rect = board.getBoundingClientRect();
            var x = rand(8, rect.width  - 52);
            var y = rand(8, rect.height - 52);
            star.style.left = x + 'px';
            star.style.top  = y + 'px';

            star.addEventListener('click', function (e) {
                e.stopPropagation();
                if (star.classList.contains('popped')) return;
                star.classList.add('popped');
                score++;
                scoreEl.textContent = score;
                showScorePop(x, y);
                setTimeout(function () { star.remove(); }, 300);
            });

            board.appendChild(star);
            setTimeout(function () { if (star.parentNode) star.remove(); }, STAR_LIFE_MS);
        }

        function showScorePop(x, y) {
            var pop = document.createElement('div');
            pop.className = 'score-pop';
            pop.textContent = '+1';
            pop.style.left = x + 'px';
            pop.style.top  = y + 'px';
            board.appendChild(pop);
            setTimeout(function () { pop.remove(); }, 700);
        }

        function startGame() {
            score = 0;
            timeLeft = GAME_DURATION;
            scoreEl.textContent = '0';
            timeEl.textContent  = timeLeft;
            isPlaying = true;
            overlay.classList.add('hidden');

            // Clear any leftover stars
            board.querySelectorAll('.game-star, .score-pop').forEach(function (n) { n.remove(); });

            spawnInterval = setInterval(spawnStar, SPAWN_MS);
            spawnStar();

            countdownInterval = setInterval(function () {
                timeLeft--;
                timeEl.textContent = timeLeft;
                if (timeLeft <= 0) endGame();
            }, 1000);
        }

        function endGame() {
            isPlaying = false;
            clearInterval(spawnInterval);
            clearInterval(countdownInterval);
            board.querySelectorAll('.game-star').forEach(function (n) { n.remove(); });

            var newBest = false;
            if (score > best) {
                best = score;
                localStorage.setItem('catchStarBest', String(best));
                bestEl.textContent = best;
                newBest = true;
            }

            overlay.innerHTML =
                '<div>' +
                  '<div class="game-msg">' +
                    (newBest ? '🏆 New Best! ' : 'Time\'s up! ') +
                    'You scored <span style="color:#ffd700">' + score + '</span>' +
                  '</div>' +
                  '<button id="game-start" class="button" type="button">Play Again</button>' +
                '</div>';
            overlay.classList.remove('hidden');
            document.getElementById('game-start').addEventListener('click', startGame);
        }

        startBtn.addEventListener('click', startGame);
    });
})();

