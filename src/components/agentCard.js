const agentFact=([a,s])=>`
  <span class="fact"><b>${safe(a)}</b><span>${s===HIDDEN?'<i class="bar"></i>':safe(s)}</span></span>`,agentCard=({role:a,icon:s,about:e,facts:p,ending:c},t)=>{const n=String(t+1).padStart(2,"0");return`
    <label class="person">
      <input type="checkbox" aria-label="Virar o cartão: ${safe(a)}">
      <span class="turn">
        <span class="side front">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${safe(s)}"/></svg>
          <span class="agent">Agente ${n}</span>
          <span class="title">${safe(a)}</span>
          <span class="what">${safe(e)}</span>
          <span class="more"><span class="touch">Toque</span><span class="click">Clique</span> para ver o arquivo confidencial</span>
        </span>
        <span class="side back">
          <span class="title">Arquivo Confidencial ${n}</span>
          ${Object.entries(p).map(agentFact).join("")}
          <span class="more">${safe(c)}</span>
        </span>
      </span>
    </label>`};
