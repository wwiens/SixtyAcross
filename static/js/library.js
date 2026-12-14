"use strict";
const cards = [...document.querySelectorAll(".gallery article")];
const search = document.querySelector("#search");
const group = document.querySelector("#group");
function filter() {
  const query = search.value.trim().toLowerCase();
  let visible = 0;
  for (const card of cards) {
    const name = card.querySelector("h2").textContent.toLowerCase();
    card.hidden = !name.includes(query) || (group.value && group.value !== card.dataset.group);
    if (!card.hidden) visible++;
  }
  document.querySelector("#count").textContent =
    visible ? visible + (visible === 1 ? " face" : " faces") : "No matches";
}
document.querySelector(".filters").hidden = false;
search.oninput = group.onchange = filter;
filter();

let loading = false;
for (const card of cards) {
  const button = card.querySelector("button");
  button.hidden = false;
  button.onclick = async () => {
    if (loading) return;
    loading = button.disabled = true;
    const note = card.querySelector("[role=status]");
    note.textContent = "Loading face…";
    try {
      const response = await fetch(card.querySelector("a").href);
      if (!response.ok) throw Error();
      const packet = await response.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", packet);
      const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,"0")).join("");
      if (hex !== button.dataset.digest) throw Error();
      document.querySelector("#required").textContent = card.querySelector(".card-text").textContent;
      window.sendToClock(packet);
      note.textContent = "";
    } catch {
      note.textContent = "Couldn’t verify this face. Reload the page or download the file for manual installation.";
    } finally {
      loading = button.disabled = false;
    }
  };
}
