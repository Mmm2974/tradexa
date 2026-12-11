
document.addEventListener("DOMContentLoaded", () => {
  // Highlight the current page in the navigation.
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll(".navbar nav a").forEach(link => {
    const linkPage = link.getAttribute("href");

    if (linkPage === currentPage) {
      link.setAttribute("aria-current", "page");
      link.style.color = "#c4a7ff";
      link.style.fontWeight = "700";
    }
  });

  // Automatically update footer copyright year.
  document.querySelectorAll("[data-current-year]").forEach(element => {
    element.textContent = new Date().getFullYear();
  });
});
