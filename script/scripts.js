const API_KEY = "a4ba1c06c205a4f4c2ae89dbc647187e";

async function carregarFilmes() {
  const [populares, top, lancamentos] = await Promise.all([
    fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&language=pt-BR`).then(r => r.json()),
    fetch(`https://api.themoviedb.org/3/movie/top_rated?api_key=${API_KEY}&language=pt-BR`).then(r => r.json()),
    fetch(`https://api.themoviedb.org/3/movie/now_playing?api_key=${API_KEY}&language=pt-BR`).then(r => r.json())
  ]);


  carregarBanner(populares.results[0]);

  renderizarFilmes("destaques", populares.results);
  renderizarFilmes("novidades", lancamentos.results);
  renderizarFilmes("maisAssistidos", top.results);
}

function renderizarFilmes(containerId, filmes) {
  const container = document.getElementById(containerId);

  if (!container) {
    console.error(`Elemento com id "${containerId}" não encontrado no HTML`);
    return;
  }

  container.innerHTML = filmes.map(filme => `
    <div class="movie-card" onclick='abrirModal(${JSON.stringify(filme)})'>
      <img src="https://image.tmdb.org/t/p/w500${filme.poster_path}" alt="${filme.title}">
      <h3>${filme.title}</h3>
    </div>
  `).join("");
}
carregarFilmes();

function carregarBanner(filme) {
  const banner = document.getElementById("banner");

  banner.style.backgroundImage = `
    url(https://image.tmdb.org/t/p/original${filme.backdrop_path})
  `;

  document.getElementById("bannerTitulo").textContent = filme.title;
  document.getElementById("bannerDescricao").textContent = filme.overview;
}

function scrollCarousel(id, direction) {
  const container = document.getElementById(id);

  const scrollAmount = 300; // quanto vai andar

  container.scrollBy({
    left: direction * scrollAmount,
    behavior: "smooth"
  });
}


function abrirModal(filme) {

  pegarTrailer(filme.id).then(trailerKey => {
    if (trailerKey) {
      document.getElementById("trailerFrame").src = `https://www.youtube.com/embed/${trailerKey}`;
    }
  });

  document.getElementById("modalImg").src = `https://image.tmdb.org/t/p/w500${filme.poster_path}`;
  document.getElementById("modalTitulo").textContent = filme.title;
  document.getElementById("modalDescricao").textContent = filme.overview || "Sem descrição disponível.";
  document.getElementById("modalData").textContent = filme.release_date || "Não informado";
  document.getElementById("modalNota").textContent = filme.vote_average || "Sem nota";

  document.getElementById("movieModal").classList.remove("hidden");

}

function fecharModal() {
  document.getElementById("movieModal").classList.add("hidden");
}


async function pegarTrailer(id) {
  const res = await fetch(
    `https://api.themoviedb.org/3/movie/${id}/videos?api_key=${API_KEY}&language=pt-BR`
  );

  const data = await res.json();

  const trailer = data.results.find(v => v.type === "Trailer");

  return trailer ? trailer.key : null;
}


function mostrarPagina(paginaId) {
  const paginas = document.querySelectorAll(".pagina");

  paginas.forEach(pagina => {
    pagina.classList.remove("ativa");
  });

  document.getElementById(paginaId).classList.add("ativa");

  if (paginaId === "filmes") {
    carregarPaginaFilmes();
  }

  if (paginaId === "series") {
    carregarPaginaSeries();
  }

  if (paginaId === "categorias") {
    carregarCategorias();
  }
}

async function carregarPaginaFilmes() {
  const res = await fetch(
    `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&language=pt-BR`
  );

  const data = await res.json();

  renderizarFilmes("listaFilmes", data.results);
}

async function carregarPaginaSeries() {
  const res = await fetch(
    `https://api.themoviedb.org/3/tv/popular?api_key=${API_KEY}&language=pt-BR`
  );

  const data = await res.json();

  renderizarSeries("listaSeries", data.results);
}

function renderizarSeries(containerId, series) {
  const container = document.getElementById(containerId);

  if (!container) {
    console.error(`Elemento com id "${containerId}" não encontrado no HTML`);
    return;
  }

  container.innerHTML = series.map(serie => `
    <div class="movie-card">
      <img src="https://image.tmdb.org/t/p/w500${serie.poster_path}" alt="${serie.name}">
      <h3>${serie.name}</h3>
    </div>
  `).join("");
}

async function carregarCategorias() {
  const res = await fetch(
    `https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}&language=pt-BR`
  );

  const data = await res.json();

  const container = document.getElementById("listaCategorias");

  container.innerHTML = data.genres.map(categoria => `
    <button class="categoria-btn" onclick="buscarPorCategoria(${categoria.id})">
      ${categoria.name}
    </button>
  `).join("");
}


async function buscarPorCategoria(categoriaId) {

  const res = await fetch(
    `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&language=pt-BR&with_genres=${categoriaId}`
  );

  const data = await res.json();

  // área do botão
  const acoes = document.getElementById("acoesCategorias");

  acoes.innerHTML = `
    <button class="categoria-btn voltar-btn" onclick="carregarCategorias()">
      ← Voltar
    </button>
  `;

  // área dos filmes
  const container = document.getElementById("listaCategorias");

  container.innerHTML = data.results.map(filme => `
    <div class="movie-card" onclick='abrirModal(${JSON.stringify(filme)})'>
      <img src="https://image.tmdb.org/t/p/w500${filme.poster_path}" alt="${filme.title}">
      <h3>${filme.title}</h3>
    </div>
  `).join("");
}


