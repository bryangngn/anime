const grid = document.getElementById("grid");
const scoreEl = document.getElementById("score");
let score = 0;
let isPlaying = false; // ← bandera para controlar si ya hay una reproducción en curso

// 🎵 Lista de archivos de audio (usa nombres reales con tildes)
const fileNames = [
  "digimon",
  "jojo's_bizarre_adventure",
  "samurai_x",
  "chainsaw_man",
  "lupin",
  "slayers",
  "kill_la_kill",
  "dragon_ball_gt",
  "marmalade_boy",
  "shaman_king",
  "elfen_lied",
  "shingeki_no_kyojin",
  "chicho_terremoto",
  "samurai_champloo",
  "astroboy",
  "pokemon",
  "inazuma_eleven",
  "berserk",
  "yu_gi_oh!",
  "wolf's_rain",
  "haikyuu",
  "sailor_moon",
  "mobile_suit_gundam",
  "my_hero_academia",
  "los_diarios_de_la_boticaria",
  "campeones",
  "cowboy_bebop",
  "dragon_ball_z",
  "fruits_basket",
  "detective_conan",
  "ashita_no_joe",
  "fairy_tail",
  "naruto",
  "fullmetal_alchemist",
  "tragones_y_mazmorras",
  "kimetsu_no_yaiba",
  "flcl",
  "candy_candy",
  "vinland_saga",
  "tokyo_revengers",
  "future_boy_conan",
  "hajime_no_ippo",
  "doraemon",
  "hellsing",
  "ranma_1-2",
  "el_barón_rojo",
  "sakura_card_captor",
  "jujutsu_kaisen",
  "bleach",
  "hunter_x_hunter",
  "solo_leveling",
  "yu_yu_hakusho",
  "los_caballeros_del_zodiaco",
  "akira",
  "trigun",
  "love_hina",
  "gintama",
  "code_geass",
  "medabots",
  "dr._slump",
  "nana",
  "fire_force",
  "neon_genesis_evangelion",
  "blue_lock",
  "one_punch_man",
  "mazinger_z",
  "baccano!",
  "pluto",
  "one_piece",
  "dan_da_dan",
  "serial_experiments_lain",
  "ghost_in_the_shell",
  "kaiju_no._8",
  "parasite",
  "dragon_ball",
  "death_note",
  "mob_psycho_100",
  "ana_de_las_tejas_verdes",
  "utena",
  "inuyasha",
  "re-zero",
  "city_hunter",
  "shin_chan",
  "overlord",
  "spy_x_family",
  "legend_of_the_galactic_heroes",
  "monster",
  "chobits",
  "slam_dunk",
  "kare_kano",
  "bola_de_dan",
  "fushigi_yugi",
  "the_prince_of_tennis",
  "beyblade",
  "tokyo_ghoul",
  "shin_sekai_yori",
  "paranoia_agent",
  "soul_eater",
  "heidi",
  "naruto_shippuden",
];

const songs = fileNames.map((fileName, i) => ({
  id: i + 1,
  src: `audio/${fileName}.mp3`,
  title: decodeURIComponent(fileName.replace(/_/g, " ")).toUpperCase()
}));

let progress = JSON.parse(localStorage.getItem("musicaProgress")) || {
  aciertos: [],
  score: 0
};

score = progress.score;
scoreEl.textContent = `Puntuación: ${score} / ${songs.length}`;

// Modal y referencias
const answerModal = document.getElementById("answer-modal");
const answerInput = document.getElementById("answer-input");
const suggestionsBox = document.getElementById("suggestions");
const submitAnswerBtn = document.getElementById("submit-answer");
const cancelAnswerBtn = document.getElementById("cancel-answer");

let currentSong = null;
let currentButton = null;

// Mostrar modal personalizado
function openAnswerModal(song, button) {
  currentSong = song;
  currentButton = button;
  answerInput.value = "";
  suggestionsBox.innerHTML = "";
  answerModal.style.display = "flex";
  answerInput.focus();
}

// Validar respuesta sin cerrar el modal si falla
submitAnswerBtn.addEventListener("click", () => {
  if (!currentSong || !currentButton) return;

  const userAnswer = answerInput.value.toUpperCase().trim();

  if (userAnswer === currentSong.title) {
    if (!progress.aciertos.includes(currentSong.id)) {
      progress.aciertos.push(currentSong.id);
      score++;
      progress.score = score;
      localStorage.setItem("musicaProgress", JSON.stringify(progress));
    }

    currentButton.classList.remove("incorrect");
    currentButton.classList.add("correct");
    currentButton.disabled = true;
    answerModal.style.display = "none";
    scoreEl.textContent = `Puntuación: ${score} / ${songs.length}`;

    if (score === songs.length) {
      document.getElementById("victory-banner").style.display = "flex";
    }
  } else {
    currentButton.classList.add("incorrect");
    alert("Incorrecto. Puedes intentarlo de nuevo o salir.");
  }
});

// Salir del modal
cancelAnswerBtn.addEventListener("click", () => {
  answerModal.style.display = "none";
});

// Autocompletado dinámico
answerInput.addEventListener("input", () => {
  const query = answerInput.value.toUpperCase();
  suggestionsBox.innerHTML = "";

  if (query.length === 0) return;

  const matches = songs
    .map(s => s.title)
    .filter(title => title.includes(query));

  matches.forEach(title => {
    const div = document.createElement("div");
    div.className = "suggestion-item";
    div.textContent = title;
    div.addEventListener("click", () => {
      answerInput.value = title;
      suggestionsBox.innerHTML = "";
    });
    suggestionsBox.appendChild(div);
  });
});

// Generar cuadrícula
songs.forEach((song, i) => {
  const cell = document.createElement("div");
  cell.className = "song-cell";

  const btn = document.createElement("button");
  btn.className = "song-btn";
  btn.textContent = (i + 1).toString();

  if (progress.aciertos.includes(song.id)) {
    btn.classList.add("correct");
    btn.disabled = true;
  }

  btn.addEventListener("click", () => {
    if (btn.classList.contains("correct") || isPlaying) return;

    isPlaying = true;
    const audio = new Audio(song.src);
    audio.play();

    setTimeout(() => {
      audio.pause();
      isPlaying = false;
      openAnswerModal(song, btn);
    }, 5000);
  });

  cell.appendChild(btn);
  grid.appendChild(cell);
});

// Mostrar / ocultar soluciones
let solutionsVisible = false;
document.getElementById("toggle-solutions").addEventListener("click", () => {
  const buttons = document.querySelectorAll(".song-btn");

  buttons.forEach((btn, index) => {
    const song = songs[index];
    const existing = btn.parentNode.querySelector(".solution-text");

    if (solutionsVisible) {
      if (existing) existing.remove();
    } else {
      if (!existing) {
        const solution = document.createElement("div");
        solution.className = "solution-text";
        solution.textContent = song.title;
        btn.parentNode.appendChild(solution);
      }
    }
  });

  solutionsVisible = !solutionsVisible;
  document.getElementById("toggle-solutions").textContent = solutionsVisible
    ? "Ocultar soluciones"
    : "Mostrar soluciones";
});

// Reiniciar juego
document.getElementById("reset").addEventListener("click", () => {
  if (confirm("¿Seguro que quieres reiniciar el juego?")) {
    localStorage.removeItem("musicaProgress");
    location.reload();
  }
});

// Volver a jugar
document.getElementById("play-again").addEventListener("click", () => {
  localStorage.removeItem("musicaProgress");
  location.reload();
});

// Prevenir inspección básica
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
  if (
    e.key === 'F12' ||
    (e.ctrlKey && e.shiftKey && ['I', 'J'].includes(e.key.toUpperCase())) ||
    (e.ctrlKey && ['U', 'S'].includes(e.key.toUpperCase()))
  ) {
    e.preventDefault();
  }
});