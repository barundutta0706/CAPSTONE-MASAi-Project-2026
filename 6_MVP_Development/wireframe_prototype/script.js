const screens = Array.from(document.querySelectorAll(".screen"));
const navButtons = Array.from(document.querySelectorAll("[data-target]"));
const title = document.querySelector("#screen-title");

function showScreen(targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;

  screens.forEach((screen) => {
    screen.classList.toggle("is-active", screen.id === targetId);
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.target === targetId);
  });

  title.textContent = target.dataset.title || "Wireframe";
}

navButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    showScreen(button.dataset.target);
  });
});
