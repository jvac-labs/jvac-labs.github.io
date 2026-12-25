// The Pix "copia e cola", made by pix.mjs together with the QR code.
const PIX =
  "00020126580014br.gov.bcb.pix01362c1999ea-758a-4088-9e42-29692dfe872e5204000053039865802BR5909JVAC LABS6006BRASIL62070503***6304C01F";

document.getElementById("copiar").onclick = async ({ currentTarget }) => {
  const label = currentTarget;
  try {
    await navigator.clipboard.writeText(PIX);
    label.textContent = "Código copiado";
  } catch {
    label.textContent = "Não deu para copiar. Use a chave abaixo.";
  }
  setTimeout(() => (label.textContent = "Copiar código Pix"), 2500);
};
