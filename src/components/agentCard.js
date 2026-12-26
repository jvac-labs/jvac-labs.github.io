const agentFact=([s,n])=>`
  <span class="fact"><b>${safe(s)}</b><span>${n===HIDDEN?'<i class="bar"></i>':safe(n)}</span></span>`,CARD={pt:{turn:"Virar o cartão",agent:"Agente",touch:"Toque",click:"Clique",see:"para ver o arquivo confidencial",file:"Arquivo Confidencial"},en:{turn:"Turn the card",agent:"Agent",touch:"Tap",click:"Click",see:"to see the confidential file",file:"Confidential File"}},agentCard=({role:s,icon:n,about:t,facts:c,ending:i},l)=>{const a=CARD[lang],e=String(l+1).padStart(2,"0");return`
    <label class="person">
      <input type="checkbox" aria-label="${a.turn}: ${safe(s)}">
      <span class="turn">
        <span class="side front">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${safe(n)}"/></svg>
          <span class="agent">${a.agent} ${e}</span>
          <span class="title">${safe(s)}</span>
          <span class="what">${safe(t)}</span>
          <span class="more"><span class="touch">${a.touch}</span><span class="click">${a.click}</span> ${a.see}</span>
        </span>
        <span class="side back">
          <span class="title">${a.file} ${e}</span>
          ${Object.entries(c).map(agentFact).join("")}
          <span class="more">${safe(i)}</span>
        </span>
      </span>
    </label>`};
