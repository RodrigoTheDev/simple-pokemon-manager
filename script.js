const addBtn = document.getElementById("addPokemonBtn");
const list = document.getElementById("pokemonList");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importInput = document.getElementById("importInput");

let counter = 0;

addBtn.addEventListener("click", () => {
  createPokemonCard();
});

function createPokemonCard() {
  counter++;

  const card = document.createElement("div");
  card.className = "pokemon-card";

  card.innerHTML = `
    <div class="card-header">
      <h2 class="pokemon-title">Novo Pokémon</h2>
      <button class="toggle-btn">-</button>
    </div>

    <div class="card-body">
      <div class="field">
        <label>Nome</label>
        <input type="text" class="pokemon-name" placeholder="Ex: Charizard">
      </div>

      <div class="field">
        <label>Nível</label>
        <input type="number" class="level" value="0">
      </div>

      <div class="hp-bar-container">
        <div class="hp-bar"></div>
      </div>
      <div class="hp-text">HP: 100 / 100</div>

      <div class="stats">
        <div class="field">
          <label>HP Máximo</label>
          <input type="number" class="hp-max" value="100" min="1">
        </div>

        <div class="field">
          <label>HP Atual</label>
          <input type="number" class="hp-current" value="100" min="0">
        </div>

        <div class="field"><label>Ataque</label><input type="number" class="attack" value="0"></div>
        <div class="field"><label>Defesa</label><input type="number" class="defense" value="0"></div>
        <div class="field"><label>Sp. Atk</label><input type="number" class="sp-atk" value="0"></div>
        <div class="field"><label>Sp. Def</label><input type="number" class="sp-def" value="0"></div>
        <div class="field"><label>Velocidade</label><input type="number" class="speed" value="0"></div>
        <div class="field"><label>XP</label><input type="number" class="xp" value="0"></div>
      </div>

      <div class="field">
        <label>Natureza</label>
        <input type="text" class="nature" placeholder="Ex: Jolly">
      </div>

      <div class="field">
        <label>Ability</label>
        <input type="text" class="ability" placeholder="Ex: Blaze">
      </div>

      <div class="field">
        <label>Movimentos</label>
        <div class="moves-field">
          <input type="text" class="move" placeholder="Ex: Hyper Beam">
          <input type="text" class="move" placeholder="Ex: Hyper Beam">
          <input type="text" class="move" placeholder="Ex: Hyper Beam">
          <input type="text" class="move" placeholder="Ex: Hyper Beam">
        </div>
      </div>
    </div>

    <button class="remove-btn">Remover</button>
  `;

  list.appendChild(card);

  const nameInput = card.querySelector(".pokemon-name");
  const titleEl = card.querySelector(".pokemon-title");
  const toggleBtn = card.querySelector(".toggle-btn");

  const hpMaxInput = card.querySelector(".hp-max");
  const hpCurrentInput = card.querySelector(".hp-current");
  const hpBar = card.querySelector(".hp-bar");
  const hpText = card.querySelector(".hp-text");
  const removeBtn = card.querySelector(".remove-btn");

  function updateTitle() {
    const name = nameInput.value.trim();
    titleEl.textContent = name !== "" ? name : "Novo Pokémon";
  }

  function updateHP() {
    let max = parseInt(hpMaxInput.value) || 1;
    let current = parseInt(hpCurrentInput.value) || 0;

    if (current > max) current = max;
    if (current < 0) current = 0;

    const percent = (current / max) * 100;
    hpBar.style.width = percent + "%";

    if (percent > 50) {
      hpBar.style.backgroundColor = "#4caf50";
    } else if (percent > 20) {
      hpBar.style.backgroundColor = "#ff9800";
    } else {
      hpBar.style.backgroundColor = "#f44336";
    }

    hpText.textContent = `HP: ${current} / ${max}`;
  }

  toggleBtn.addEventListener("click", () => {
    card.classList.toggle("collapsed");

    if (card.classList.contains("collapsed")) {
      toggleBtn.textContent = "+";
    } else {
      toggleBtn.textContent = "-";
    }
  });

  removeBtn.addEventListener("click", () => {
    card.remove();
  });

  nameInput.addEventListener("input", updateTitle);
  hpMaxInput.addEventListener("input", updateHP);
  hpCurrentInput.addEventListener("input", updateHP);

  updateTitle();
  updateHP();

  return card;
}

exportBtn.addEventListener("click", async () => {
  const pokemons = [];

  document.querySelectorAll(".pokemon-card").forEach(card => {
    const moves = Array.from(card.querySelectorAll(".move")).map(m => m.value);

    const data = {
      name: card.querySelector(".pokemon-name").value,
      level: parseInt(card.querySelector(".level").value) || 0,
      nature: card.querySelector(".nature").value,
      ability: card.querySelector(".ability").value,
      hpMax: parseInt(card.querySelector(".hp-max").value) || 0,
      hpCurrent: parseInt(card.querySelector(".hp-current").value) || 0,
      attack: parseInt(card.querySelector(".attack").value) || 0,
      defense: parseInt(card.querySelector(".defense").value) || 0,
      spAtk: parseInt(card.querySelector(".sp-atk").value) || 0,
      spDef: parseInt(card.querySelector(".sp-def").value) || 0,
      speed: parseInt(card.querySelector(".speed").value) || 0,
      xp: parseInt(card.querySelector(".xp").value) || 0,
      moves: moves
    };

    pokemons.push(data);
  });

  const json = JSON.stringify(pokemons, null, 2);

  if ("showSaveFilePicker" in window) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: "meu-time.json",
        types: [{ description: "JSON", accept: { "application/json": [".json"] } }]
      });

      const writable = await handle.createWritable();
      await writable.write(json);
      await writable.close();
      return;
    } catch {
      return;
    }
  }

  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "meu-time.json";
  a.click();
  URL.revokeObjectURL(url);
});

importBtn.addEventListener("click", () => {
  importInput.click();
});

importInput.addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);

      list.innerHTML = "";

      data.forEach(pokemon => {
        const card = createPokemonCard();

        card.querySelector(".pokemon-name").value = pokemon.name || "";
        card.querySelector(".level").value = pokemon.level ?? 0;
        card.querySelector(".nature").value = pokemon.nature || "";
        card.querySelector(".ability").value = pokemon.ability || "";
        card.querySelector(".hp-max").value = pokemon.hpMax ?? 0;
        card.querySelector(".hp-current").value = pokemon.hpCurrent ?? 0;
        card.querySelector(".attack").value = pokemon.attack ?? 0;
        card.querySelector(".defense").value = pokemon.defense ?? 0;
        card.querySelector(".sp-atk").value = pokemon.spAtk ?? 0;
        card.querySelector(".sp-def").value = pokemon.spDef ?? 0;
        card.querySelector(".speed").value = pokemon.speed ?? 0;
        card.querySelector(".xp").value = pokemon.xp ?? 0;

        const moveInputs = card.querySelectorAll(".move");
        moveInputs.forEach((input, i) => {
          input.value = pokemon.moves?.[i] || "";
        });

        card.querySelector(".pokemon-name").dispatchEvent(new Event("input"));
        card.querySelector(".hp-current").dispatchEvent(new Event("input"));
      });

    } catch {
      alert("Arquivo JSON inválido!");
    }
  };

  reader.readAsText(file);
});
