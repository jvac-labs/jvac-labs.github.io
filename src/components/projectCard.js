const projectScreen=({image:s,alt:a})=>`
  <img class="phone" src="${safe(s)}" alt="${safe(a)}" width="750" height="1624">`,projectChip=s=>`
  <span class="chip">${safe(s)}</span>`,DARK={background:"#171E42",text:"#A9B3DE"},inEnglish=({english:s,screens:a,...e})=>({...e,...s,screens:a.map(({image:n},t)=>({image:n.replace("-pt.","-en."),alt:s.alts[t]}))}),projectCard=({dark:s=DARK,...a})=>`
  <article class="project" style="--back: ${safe(a.background)}; --text: ${safe(a.text)}; --back-dark: ${safe(s.background)}; --text-dark: ${safe(s.text)}">
    <div class="about">
      <span class="tile"><img src="${safe(a.logo)}" alt="" width="64" height="64"></span>
      <h3>${safe(a.name)}</h3>
      <p>${safe(a.about)}</p>
      <a class="btn" href="${safe(a.link)}">${safe(a.open??`Conhecer o ${a.name}`)}</a>
    </div>
    <div class="phones">
      ${a.screens.map(projectScreen).join("")}
      ${a.chips.map(projectChip).join("")}
    </div>
  </article>`;
