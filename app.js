let animeData = [];
let filteredData = [];
let interval;

const animeSelect = document.getElementById("animeSelect");
const genreFilter = document.getElementById("genreFilter");
const poster = document.getElementById("poster");
const countdown = document.getElementById("countdown");
const info = document.getElementById("info");

const query = `
query {
  Page(perPage: 50) {
    media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC) {
      id
      title { romaji }
      genres
      nextAiringEpisode {
        airingAt
        episode
      }
      coverImage { large }
    }
  }
}
`;

async function loadAnime() {
  const res = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query }),
  });

  const data = await res.json();

  animeData = data.data.Page.media
    .filter((a) => a.nextAiringEpisode)
    .map((a, i) => ({
      id: i,
      title: a.title.romaji,
      genres: a.genres,
      episode: a.nextAiringEpisode.episode,
      release: new Date(a.nextAiringEpisode.airingAt * 1000).toISOString(),
      poster: a.coverImage.large,
    }));

  filteredData = animeData;

  setupGenres();
  renderAnimeList();
}

function setupGenres() {
  const genres = new Set();

  animeData.forEach((a) => {
    a.genres.forEach((g) => genres.add(g));
  });

  [...genres].sort().forEach((g) => {
    const opt = document.createElement("option");
    opt.value = g;
    opt.textContent = g;
    genreFilter.appendChild(opt);
  });

  genreFilter.addEventListener("change", filterAnime);
}

function filterAnime() {
  const value = genreFilter.value;

  if (value === "ALL") {
    filteredData = animeData;
  } else {
    filteredData = animeData.filter((a) => a.genres.includes(value));
  }

  renderAnimeList();
}

function renderAnimeList() {
  animeSelect.innerHTML = "";

  filteredData.forEach((a) => {
    const opt = document.createElement("option");
    opt.value = a.id;
    opt.textContent = `${a.title} • EP ${a.episode}`;
    animeSelect.appendChild(opt);
  });

  animeSelect.onchange = startCountdown;

  if (filteredData.length > 0) {
    animeSelect.value = filteredData[0].id;
    startCountdown();
  }
}

function startCountdown() {
  clearInterval(interval);

  const anime = filteredData.find((a) => a.id == animeSelect.value);

  if (!anime) return;

  poster.src = anime.poster;
  info.textContent = `${anime.title} • Episode ${anime.episode}`;

  function tick() {
    const now = Date.now();
    const target = new Date(anime.release).getTime();
    const diff = target - now;

    if (diff <= 0) {
      countdown.textContent = "00:00:00:00";
      info.textContent = "Episode Released";
      return;
    }

    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff / 3600000) % 24);
    const m = Math.floor((diff / 60000) % 60);
    const s = Math.floor((diff / 1000) % 60);

    countdown.textContent =
      String(d).padStart(2, "0") +
      ":" +
      String(h).padStart(2, "0") +
      ":" +
      String(m).padStart(2, "0") +
      ":" +
      String(s).padStart(2, "0");
  }

  tick();
  interval = setInterval(tick, 1000);
}

loadAnime();
