// Who makes it. To add someone, add an object to the list: the number of the
// agent and of the file come from the position in it.
const HIDDEN = Symbol("hidden"); // shown as a covered line

const AGENTS = [
  {
    role: "Dev",
    icon: "m8 7-5 5 5 5M16 7l5 5-5 5", // drawn in a 24 x 24 square
    about: "Escreve o código: faz tudo funcionar e cuida da segurança.",
    facts: {
      Nome: HIDDEN,
      Codinome: "JVAC99, o INTJ",
      Origem: "Terra 62",
      Poder: "Materialização de ideias em código",
      Fraqueza: "Exposição a prazos apertados",
      Parceira: "Agente 02. Sem ela, nada sai do rascunho.",
    },
    ending: "Dados restantes foram criptografados",
  },
  {
    role: "Design",
    icon: "M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3",
    about:
      "Desenha as telas e escolhe cores e palavras, para tudo ser fácil de usar.",
    facts: {
      Nome: HIDDEN,
      Codinome: "Eddie, Raio de Girassol",
      Origem: "Cidade Mineral",
      Poder: "Detecção instantânea de desalinhamento",
      Fraqueza: "Exposição a terminal e linha de comandos",
      Parceiro: "Agente 01. Sem ele, nada sai da tela de desenho.",
    },
    ending: "Dados restantes foram desalinhados de propósito",
  },
];
