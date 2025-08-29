document.addEventListener("DOMContentLoaded", () => {
  const gameBoard = document.getElementById("gameBoard");
  const scoreDisplay = document.getElementById("score");
  const timerDisplay = document.getElementById("timer");
  const resetButton = document.getElementById("resetButton");
  const modal = document.getElementById("modal");
  const modalMessage = document.getElementById("modalMessage");
  const closeModal = document.getElementById("closeModal");
  const inputNombre = document.getElementById("inputNombre");
  const nombreInputFinal = document.getElementById("nombre");
  const tiempoInputFinal = document.getElementById("tiempo");

  let score = 0;
  let timer;
  let timeElapsed = 0;
  let firstCard = null;
  let secondCard = null;
  let lockBoard = false;
  let matches = 0;
  let timerStarted = false;

  const images = [
    "img1.jpg",
    "img2.jpg",
    "img3.jpg",
    "img4.jpg",
    "img5.jpg",
    "img6.jpg",
    "img7.jpg",
    "img8.jpg",
    "img9.jpg",
    "img10.jpg",
    "img1.jpg",
    "img2.jpg",
    "img3.jpg",
    "img4.jpg",
    "img5.jpg",
    "img6.jpg",
    "img7.jpg",
    "img8.jpg",
    "img9.jpg",
    "img10.jpg",
  ];

  function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
  }

  function startGame() {
    score = 0;
    timeElapsed = 0;
    matches = 0;
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    timerStarted = false;
    document.getElementById("puntaje").value = "";
    document.getElementById("tiempo").value = "";
    nombreInputFinal.value = "";
    inputNombre.value = "";
    scoreDisplay.textContent = score;
    timerDisplay.textContent = "00:00";
    gameBoard.innerHTML = "";
    clearInterval(timer);
    hideModal();

    const shuffledImages = shuffle(images);
    shuffledImages.forEach((image) => {
      const card = document.createElement("div");
      card.classList.add("card");
      card.dataset.image = image;

      const img = document.createElement("img");
      img.src = `images/${image}`;
      card.appendChild(img);

      card.addEventListener("click", flipCard);
      gameBoard.appendChild(card);
    });
  }

  function startTimer() {
    timer = setInterval(() => {
      timeElapsed++;
      const minutes = String(Math.floor(timeElapsed / 60)).padStart(2, "0");
      const seconds = String(timeElapsed % 60).padStart(2, "0");
      timerDisplay.textContent = `${minutes}:${seconds}`;
    }, 1000);
  }

  function flipCard() {
    if (lockBoard || this === firstCard) return;

    if (!timerStarted) {
      startTimer();
      timerStarted = true;
    }

    this.classList.add("flipped");

    if (!firstCard) {
      firstCard = this;
    } else {
      secondCard = this;
      checkMatch();
    }
  }

  function checkMatch() {
    lockBoard = true;
    const isMatch = firstCard.dataset.image === secondCard.dataset.image;

    if (isMatch) {
      score += 5;
      matches++;
      updateScore();
      disableCards();

      if (matches === images.length / 2) {
        clearInterval(timer);
        setTimeout(() => {
          const tiempoFinal = timerDisplay.textContent;
          mostrarModal(score, tiempoFinal);
        }, 300);
      }
    } else {
      score -= 1;
      updateScore();
      unflipCards();
    }
  }

  function updateScore() {
    scoreDisplay.textContent = score;
    document.getElementById("puntaje").value = score;
    document.getElementById("tiempo").value = timerDisplay.textContent;
  }

  function disableCards() {
    firstCard.removeEventListener("click", flipCard);
    secondCard.removeEventListener("click", flipCard);
    resetBoard();
  }

  function unflipCards() {
    setTimeout(() => {
      firstCard.classList.remove("flipped");
      secondCard.classList.remove("flipped");
      resetBoard();
    }, 500);
  }

  function resetBoard() {
    [firstCard, secondCard, lockBoard] = [null, null, false];
  }

  function mostrarModal(puntaje, tiempoFinal) {
    modalMessage.innerHTML = `🎉 ¡Felicidades!<br>Completaste el juego en <strong>${tiempoFinal}</strong> con <strong>${puntaje}</strong> puntos.`;
    modal.style.display = "flex";

    tiempoInputFinal.value = tiempoFinal;
    document.getElementById("puntaje").value = puntaje;

    actualizarTabla();
  }

  function hideModal() {
    modal.style.display = "none";
    resetBoard();
  }

  closeModal.addEventListener("click", () => {
    const nombreIngresado = inputNombre.value.trim();
    if (nombreIngresado !== "") {
      nombreInputFinal.value = nombreIngresado;

      const formData = new FormData();
      formData.append("nombre", nombreIngresado);
      formData.append("puntaje", score);
      formData.append("tiempo", timerDisplay.textContent);

      fetch("guardar_resultado.php", {
        method: "POST",
        body: formData,
      })
        .then((response) => response.text())
        .then((data) => {
          console.log("Resultado guardado:", data);
        })
        .catch((error) => {
          console.error("Error al guardar el resultado:", error);
        });
    }
    modal.style.display = "none";
  });

  function actualizarTabla() {
    if (modal.style.display !== "flex") {
      fetch("tabla_resultados.php")
        .then((response) => {
          if (!response.ok) throw new Error("Error al cargar la tabla.");
          return response.text();
        })
        .then((html) => {
          document.getElementById("tablaResultados").innerHTML = html;
        })
        .catch((error) => {
          console.error("Error al actualizar la tabla:", error);
        });
    }
  }

  resetButton.addEventListener("click", startGame);

  startGame();
  actualizarTabla();
  setInterval(actualizarTabla, 500);
});
