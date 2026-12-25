// The card of an app: what it is on one side, its screens on the other.
const projectScreen = ({ image, alt }) => `
  <img class="phone" src="${safe(image)}" alt="${safe(alt)}" width="750" height="1624">`;

const projectChip = (text) => `
  <span class="chip">${safe(text)}</span>`;

const projectCard = (project) => `
  <article class="project" style="--back: ${safe(project.background)}; --text: ${safe(project.text)}">
    <div class="about">
      <span class="tile"><img src="${safe(project.logo)}" alt="" width="64" height="64"></span>
      <h3>${safe(project.name)}</h3>
      <p>${safe(project.about)}</p>
      <a class="btn" href="${safe(project.link)}">Conhecer o ${safe(project.name)}</a>
    </div>
    <div class="phones">
      ${project.screens.map(projectScreen).join("")}
      ${project.chips.map(projectChip).join("")}
    </div>
  </article>`;
