// Puts the cards on the page, from the lists in data.
document
  .getElementById("projetos")
  .insertAdjacentHTML("afterbegin", PROJECTS.map(projectCard).join(""));
document.getElementById("agentes").innerHTML = AGENTS.map(agentCard).join("");
