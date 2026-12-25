// Puts the cards on the page, from the lists in data.
document
  .getElementById("projetos")
  .insertAdjacentHTML("afterbegin", PROJECTS.map(projectCard).join(""));
document.getElementById("agentes").innerHTML = AGENTS.map(agentCard).join("");

// A quick tap ends before the button has time to move: the pressed look stays
// for a moment, so that the person sees it.
document.addEventListener("pointerdown", (event) => {
  const pressed = event.target.closest(".btn, .person");
  if (!pressed) return;
  pressed.classList.add("pressed");
  const release = () =>
    setTimeout(() => pressed.classList.remove("pressed"), 160);
  addEventListener("pointerup", release, { once: true });
  addEventListener("pointercancel", release, { once: true });
});
