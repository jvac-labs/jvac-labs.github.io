// Our creations. To add one, add an object to the list. The paths start from
// index.html. The card of the next one, still a secret, is in index.html.
const PROJECTS = [
  {
    name: "Selos",
    about:
      "Gerador de senhas e cofre seguro e pessoal, não salvamos dados, tudo fica no seu celular.",
    link: "selos/index.html",
    logo: "selos/img/logo.png",
    background: "#E3F4F0",
    text: "#3F5F5C",
    // Two screens of 750 x 1624: the one behind and the one in front.
    screens: [
      {
        image: "selos/img/vault-pt.png",
        alt: "Tela do Selos com as senhas guardadas",
      },
      {
        image: "selos/img/generator-pt.png",
        alt: "Tela do Selos que cria senhas",
      },
    ],
    chips: ["Senhas fortes e cofre seguro", "Grátis até 15 senhas"], // up to two
  },
];
