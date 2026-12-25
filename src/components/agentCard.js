// A card that turns over: the role in front, the confidential file behind.
const agentFact = ([label, value]) => `
  <span class="fact"><b>${safe(label)}</b><span>${
    value === HIDDEN ? '<i class="bar"></i>' : safe(value)
  }</span></span>`;

const agentCard = ({ role, icon, about, facts, ending }, index) => {
  const number = String(index + 1).padStart(2, "0");
  return `
    <label class="person">
      <input type="checkbox" aria-label="Virar o cartão: ${safe(role)}">
      <span class="turn">
        <span class="side front">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${safe(icon)}"/></svg>
          <span class="agent">Agente ${number}</span>
          <span class="title">${safe(role)}</span>
          <span class="what">${safe(about)}</span>
          <span class="more"><span class="touch">Toque</span><span class="click">Clique</span> para ver o arquivo confidencial</span>
        </span>
        <span class="side back">
          <span class="title">Arquivo Confidencial ${number}</span>
          ${Object.entries(facts).map(agentFact).join("")}
          <span class="more">${safe(ending)}</span>
        </span>
      </span>
    </label>`;
};
