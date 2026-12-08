// Botão "Copiar" do e-mail (sem JavaScript, ele fica escondido e o link continua funcionando).
for (const button of document.querySelectorAll("[data-copy]")) {
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = "Copiado";
    } catch {
      button.textContent = "Não deu para copiar";
    }
    setTimeout(() => (button.textContent = "Copiar"), 2000);
  });
}
