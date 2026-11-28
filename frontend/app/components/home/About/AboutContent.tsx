"use client";

import AboutFeatures from "./AboutFeatures";

export default function AboutContent() {
  return (
    <div>

      <span
        className="
          text-[10px]
          sm:text-xs
          uppercase
          tracking-[0.35em]
          text-[#C68E7E]
        "
      >
        Sobre mim
      </span>

      <h2
        className="
          mt-3
          sm:mt-4
          text-3xl
          sm:text-4xl
          lg:text-5xl
          font-bold
          leading-tight
          text-[#2F1A11]
        "
      >
        Paixão por
        <br />
        realçar a beleza
        <br />
        natural
      </h2>

      <p
        className="
          mt-5
          sm:mt-8
          text-sm
          sm:text-base
          lg:text-[17px]
          leading-7
          lg:leading-8
          text-[#6E625C]
        "
      >
        Sobre mim
        Sou Jhenyffer Kassandra, Lash Designer, apaixonada por realçar a beleza de cada olhar e transformar pequenos detalhes em grandes diferenças.
        Acredito que a extensão de cílios vai muito além da estética: é autoestima, confiança, cuidado e amor-próprio.
        Cada atendimento é realizado com dedicação, carinho e respeito à individualidade de cada cliente, porque para mim, não é apenas sobre cílios, é sobre fazer cada mulher se sentir ainda mais linda e confiante.
      </p>

      <p
        className="
          mt-4
          sm:mt-6
          text-sm
          sm:text-base
          lg:text-[17px]
          leading-7
          lg:leading-8
          text-[#6E625C]
        "
      >
        Trabalho com técnicas modernas, produtos de qualidade
        e um atendimento totalmente personalizado para cada cliente.
      </p>

      <AboutFeatures />

    </div>
  );
}