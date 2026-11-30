document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);

  // Datos de respaldo para poder ver la interfaz si XAMPP/MySQL está apagado.
  const datos = [
    ["Max","Perro","2 años","Macho","Huánuco"],["Luna","Gato","1 año","Hembra","Lima"],
    ["Toby","Perro","3 años","Macho","Huánuco"],["Bella","Perro","4 años","Hembra","Tingo María"],
    ["Rocky","Perro","5 años","Macho","Lima"],["Milo","Gato","8 meses","Macho","Huánuco"],
    ["Coco","Gato","2 años","Hembra","Pasco"],["Nala","Perro","1 año","Hembra","Huánuco"],
    ["Bruno","Perro","6 años","Macho","Lima"],["Kira","Gato","3 años","Hembra","Huánuco"],
    ["Simba","Gato","1 año","Macho","Tingo María"],["Maya","Perro","2 años","Hembra","Huánuco"],
    ["Zeus","Perro","4 años","Macho","Lima"],["Nina","Gato","6 meses","Hembra","Huánuco"],
    ["Leo","Gato","2 años","Macho","Pasco"],["Lola","Perro","3 años","Hembra","Huánuco"],
    ["Thor","Perro","5 años","Macho","Tingo María"],["Mia","Gato","1 año","Hembra","Lima"],
    ["Teo","Perro","7 meses","Macho","Huánuco"],["Sasha","Gato","4 años","Hembra","Huánuco"],
    ["Jack","Perro","2 años","Macho","Lima"],["Kiara","Perro","1 año","Hembra","Huánuco"],
    ["Oreo","Gato","2 años","Macho","Tingo María"],["Doki","Perro","3 años","Macho","Huánuco"],
    ["Canela","Gato","5 años","Hembra","Pasco"]
  ];
  // WhatsApp del dueño de las mascotas de ejemplo: CÁMBIALO por un número real (con código de país, sin +)
  const DUENO_DEMO = "51900000000";
  // Deja solo números; si tiene 9 dígitos le agrega el código de Perú (51)
  const limpiarWA = n => { n = String(n).replace(/\D/g, ""); return n.length === 9 ? "51" + n : n; };
  const fondos = ["#EDE9FE","#DBEAFE","#DDD6FE","#BFDBFE","#F5F3FF"];
  let mascotas = datos.map((d, i) => ({ id: i, nombre: d[0], especie: d[1], edad: d[2], sexo: d[3], lugar: d[4], whatsapp: DUENO_DEMO, foto: null }));
  let favoritos = new Set();
  let filtro = "todos", busqueda = "", pos = 0, lista = [], timer;

  const track = $("track"), counter = $("counter"), modal = $("modal");
  const icono = m => (m.especie === "Perro" ? "🐶" : "🐱");
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 3000);
  }

  function normalizarMascota(m) {
    return { ...m, id: Number(m.id), whatsapp: limpiarWA(m.whatsapp), foto: m.foto || null };
  }

  async function cargarMascotas() {
    try {
      const r = await fetch("api.php");
      if (!r.ok) throw new Error("No se pudo consultar la base de datos");
      const data = await r.json();
      if (Array.isArray(data.mascotas)) {
        mascotas = data.mascotas.map(normalizarMascota);
        render();
        toast(`✅ ${mascotas.length} mascotas cargadas desde MySQL`);
      }
    } catch (error) {
      console.warn(error);
      toast("⚠️ MySQL no está disponible; se muestran datos de respaldo");
    }
  }

  // ===== Render del carrusel =====
  function render() {
    const q = busqueda.toLowerCase();
    lista = mascotas.filter(m =>
      (filtro === "todos" || (filtro === "fav" ? favoritos.has(m.id) : m.especie === filtro)) &&
      (m.nombre + " " + m.lugar).toLowerCase().includes(q));
    track.innerHTML = lista.length ? lista.map(m => `
      <article class="card">
        <div class="pic" style="background:${fondos[m.id % fondos.length]}">
          ${m.foto ? `<img src="${m.foto}" alt="${esc(m.nombre)}">` : icono(m)}
          <button class="fav" data-act="fav" data-id="${m.id}" aria-label="Favorito">${favoritos.has(m.id) ? "❤️" : "🤍"}</button>
        </div>
        <div class="body">
          <h3>🐾 ${esc(m.nombre).toUpperCase()}</h3>
          <p>${m.especie} • ${esc(m.edad)} • ${m.sexo}</p>
          <p>📍 ${esc(m.lugar)}</p>
          <span class="tag">En adopción</span>
          <button class="btn" data-act="info" data-id="${m.id}">Ver información</button>
        </div>
      </article>`).join("") : `<p class="empty">😿 No encontramos mascotas con ese filtro.</p>`;
    pos = 0; mover(); actualizarExtras();
  }

  const visibles = () => (innerWidth <= 700 ? 1 : innerWidth <= 1000 ? 2 : 4);

  function mover() {
    const v = visibles(), max = Math.max(0, lista.length - v);
    if (pos > max) pos = 0;
    if (pos < 0) pos = max;
    const c = track.querySelector(".card");
    track.style.transform = c ? `translateX(-${pos * (c.offsetWidth + 20)}px)` : "none";
    counter.textContent = lista.length ? `${pos + 1}–${Math.min(pos + v, lista.length)} de ${lista.length}` : "0 mascotas";
  }
  const avanzar = n => { pos += n; mover(); reiniciarAuto(); };
  ["next", "next2"].forEach(id => $(id).addEventListener("click", () => avanzar(1)));
  ["prev", "prev2"].forEach(id => $(id).addEventListener("click", () => avanzar(-1)));
  addEventListener("resize", mover);

  // Avance automático (se pausa con el mouse encima)
  function reiniciarAuto() { clearInterval(timer); timer = setInterval(() => { pos++; mover(); }, 4000); }
  $("adoptar").addEventListener("mouseenter", () => clearInterval(timer));
  $("adoptar").addEventListener("mouseleave", reiniciarAuto);
  reiniciarAuto();

  // Deslizar con el dedo
  let x0 = null;
  track.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
  track.addEventListener("touchend", e => {
    if (x0 !== null && Math.abs(e.changedTouches[0].clientX - x0) > 40) avanzar(e.changedTouches[0].clientX < x0 ? 1 : -1);
    x0 = null;
  });

  // Filtros y búsqueda
  $("chips").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    b.classList.add("active"); filtro = b.dataset.f; render();
  });
  $("search").addEventListener("input", e => { busqueda = e.target.value.trim(); render(); });

  // Estadísticas y lista del formulario de contacto
  function actualizarExtras() {
    $("statTotal").textContent = mascotas.length;
    $("statDogs").textContent = mascotas.filter(m => m.especie === "Perro").length;
    $("statCats").textContent = mascotas.filter(m => m.especie === "Gato").length;
  }

  // Clics en tarjetas: favorito e información
  track.addEventListener("click", e => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const id = Number(b.dataset.id);
    if (b.dataset.act === "fav") {
      favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
      const p = pos; render(); pos = p; mover();
    } else abrirInfo(mascotas.find(m => m.id === id));
  });

  function abrirInfo(m) {
    $("modalBody").innerHTML = `
      <div class="big">${icono(m)}</div><h3>🐾 ${esc(m.nombre)}</h3>
      <p><b>Especie:</b> ${m.especie}</p><p><b>Edad:</b> ${esc(m.edad)}</p>
      <p><b>Sexo:</b> ${m.sexo}</p><p><b>Ubicación:</b> 📍 ${esc(m.lugar)}</p>
      <p><b>Estado:</b> En adopción ❤️</p>
      <p><b>WhatsApp del dueño:</b> 📱 +${m.whatsapp}</p>
      <a class="btn btn-wa" target="_blank" rel="noopener"
         href="https://wa.me/${m.whatsapp}?text=${encodeURIComponent(`Hola, vi a ${m.nombre} en Huellitas en Casa y quiero adoptarlo/a. ¿Sigue disponible?`)}">💬 Escribir por WhatsApp</a>`;
    modal.hidden = false;
  }
  $("closeModal").addEventListener("click", () => modal.hidden = true);
  modal.addEventListener("click", e => { if (e.target === modal) modal.hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") modal.hidden = true; });

  // ===== Publicar mascota =====
  $("petForm").addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target, d = new FormData(f), nombre = d.get("nombre").trim();
    try {
      const r = await fetch("api.php", { method: "POST", body: d });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "No se pudo guardar la mascota");
      mascotas.unshift(normalizarMascota(data.mascota));
      filtro = "todos"; busqueda = ""; $("search").value = "";
      document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.f === "todos"));
      render(); f.reset(); $("adoptar").scrollIntoView();
      toast(`🎉 ${nombre} ya está publicado en MySQL`);
    } catch (error) {
      toast(`❌ ${error.message}`);
    }
  });

  // ===== Menú móvil =====
  const menu = $("menu");
  $("menuBtn").addEventListener("click", () => menu.classList.toggle("open"));
  menu.addEventListener("click", e => { if (e.target.tagName === "A") menu.classList.remove("open"); });

  render();
  cargarMascotas();
});
