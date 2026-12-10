document.addEventListener("DOMContentLoaded", () => {
  // 1. Update Footer Date
  const updatedEl = document.getElementById("updated");
  if (updatedEl && typeof UPDATED !== "undefined") {
    updatedEl.textContent = UPDATED;
  }

  // 2. Render Research Interest Chips
  const chipsContainer = document.getElementById("interest-chips");
  if (chipsContainer && typeof INTERESTS !== "undefined") {
    chipsContainer.innerHTML = INTERESTS.map(tag => `<span>${tag}</span>`).join("");
  }

  // 3. Helper to render Education & Experience rows
  function renderRows(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container || !items) return;

    container.innerHTML = items.map(item => {
      const logos = Array.isArray(item.logo) ? item.logo : (item.logo ? [item.logo] : []);
      const logoHtml = logos.length > 0
        ? `<div class="logos">${logos.map(l => {
            const src = typeof l === "string" ? l : l.src;
            const cls = (typeof l === "object" && l.wide) ? "widthlogo" : "logo";
            return `<img class="${cls}" src="${src}" alt="" onerror="this.style.display='none'">`;
          }).join("")}</div>`
        : "";

      const placeHtml = item.place ? `<span class="muted">, ${item.place}</span>` : "";
      const roleHtml = item.role ? `<div>${item.role}</div>` : "";
      const detailHtml = item.detail ? `<div class="muted">${item.detail}</div>` : "";
      const projectsHtml = item.projects 
        ? `<ul class="projects">${item.projects.map(p => 
            `<li><span class="muted">${p.text}</span> <span class="date">${p.date}</span></li>`
          ).join("")}</ul>` 
        : "";

      return `
        <div class="row">
          ${logoHtml}
          <div class="row-main">
            <div class="row-org">${item.org}${placeHtml}</div>
            ${roleHtml}
            ${detailHtml}
            ${projectsHtml}
          </div>
          <div class="date">${item.date}</div>
        </div>
      `;
    }).join("");
  }

  renderRows("edu-list", EDUCATION);
  renderRows("exp-list", EXPERIENCE);

  // 4. Render Publications & Tag Filters
  const pubFilters = document.getElementById("pub-filters");
  const pubList = document.getElementById("pub-list");

  function renderPubs(selectedTag = "All") {
    if (!pubList) return;

    if (!PUBS || PUBS.length === 0) {
      if (pubFilters) pubFilters.style.display = "none";
      pubList.innerHTML = `<div class="empty-state">Publications coming soon.</div>`;
      return;
    }

    const filtered = selectedTag === "All" 
      ? PUBS 
      : PUBS.filter(p => p.tags && p.tags.includes(selectedTag));

    const underReview = filtered.filter(p => p.venue.toLowerCase().includes("review") || p.venue.toLowerCase().includes("preprint"));
    const published = filtered.filter(p => !underReview.includes(p));

    const renderArticle = (pub) => {
      const authorsHtml = pub.authors.replace(
        new RegExp(`(${ME}\\*?)`, "g"), 
        `<b class="me">$1</b>`
      );
      const isPending = pub.venue.toLowerCase().includes("review");
      const badgeHtml = pub.badge ? `<span class="badge">${pub.badge}</span>` : "";
      
      const linksHtml = Object.entries(pub.links || {})
        .map(([label, url]) => `<a class="tag-link" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`)
        .join("");
        
      const topicsHtml = (pub.tags || [])
        .map(t => `<span class="topic">${t}</span>`)
        .join("");

      return `
        <article class="pub">
          <div class="pub-body">
            <div class="pub-title">${pub.title}</div>
            <div class="pub-authors">${authorsHtml}</div>
            <div class="pub-venue">
              <span class="venue ${isPending ? "pending" : ""}">${pub.venue}</span>
              ${badgeHtml}
            </div>
            <div class="pub-links">${linksHtml}${topicsHtml}</div>
          </div>
        </article>
      `;
    };

    let html = "";
    if (underReview.length > 0) {
      html += `<h3 class="pub-group">Under Review</h3>` + underReview.map(renderArticle).join("");
    }
    if (published.length > 0) {
      html += `<h3 class="pub-group">Published</h3>` + published.map(renderArticle).join("");
    }
    pubList.innerHTML = html;
  }

  if (pubFilters && typeof TAGS !== "undefined" && PUBS.length > 0) {
    const allTags = ["All", ...TAGS];
    pubFilters.innerHTML = allTags.map((tag, idx) => 
      `<button type="button" class="${idx === 0 ? "active" : ""}" data-tag="${tag}">${tag}</button>`
    ).join("");

    pubFilters.addEventListener("click", (e) => {
      if (e.target.tagName !== "BUTTON") return;
      pubFilters.querySelectorAll("button").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      renderPubs(e.target.dataset.tag);
    });
  }

  renderPubs("All");
});