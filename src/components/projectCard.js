const projectScreen=({image:s,alt:a})=>`
  <img class="phone" src="${safe(s)}" alt="${safe(a)}" width="750" height="1624">`,projectChip=s=>`
  <span class="chip">${safe(s)}</span>`,projectCard=s=>`
  <article class="project" style="--back: ${safe(s.background)}; --text: ${safe(s.text)}">
    <div class="about">
      <span class="tile"><img src="${safe(s.logo)}" alt="" width="64" height="64"></span>
      <h3>${safe(s.name)}</h3>
      <p>${safe(s.about)}</p>
      <a class="btn" href="${safe(s.link)}">Conhecer o ${safe(s.name)}</a>
    </div>
    <div class="phones">
      ${s.screens.map(projectScreen).join("")}
      ${s.chips.map(projectChip).join("")}
    </div>
  </article>`;
