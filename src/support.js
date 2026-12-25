// The Pix "copia e cola", made by pix.mjs together with the QR code.
const PIX =
  "00020126580014br.gov.bcb.pix01362c1999ea-758a-4088-9e42-29692dfe872e5204000053039865802BR5909JVAC LABS6006BRASIL62070503***6304C01F";

const COPIES = {
  code: { text: PIX, done: "Código copiado" },
  key: { text: "2c1999ea-758a-4088-9e42-29692dfe872e", done: "Chave copiada" },
};

document.querySelectorAll("[data-copy]").forEach((button) => {
  const { text, done } = COPIES[button.dataset.copy];
  const label = button.textContent;
  let timer;
  button.onclick = async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Without permission to copy, the key itself shows, to be selected.
      button.textContent = COPIES.key.text;
      return;
    }
    button.textContent = done;
    button.classList.add("done");
    timer = setTimeout(() => {
      button.textContent = label;
      button.classList.remove("done");
    }, 2200);
  };
});
