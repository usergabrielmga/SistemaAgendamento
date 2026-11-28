"use client";

import GalleryCard from "./GalleryCard";
import imgcilios from "../../../imgs/imgcilios.jpeg";
import imgFioBrasileiro from "../../../imgs/imgFioBrasileiro.jpeg";
import imgSPALabial from "../../../imgs/imgSPALabial.jpeg";
import ImgCilios from "../../../imgs/cilios.jpeg";
import ImgGaleria from "../../../imgs/img_galeria.jpeg";
import ImgSombrancelha from "../../../imgs/sombrancelha.jpg";

const images = [
  imgcilios,
  imgFioBrasileiro,
  ImgCilios,
  ImgGaleria,
  ImgSombrancelha,
  imgSPALabial,
];

export default function GalleryGrid() {
  return (
    <div
      className="
        mt-10
        sm:mt-14
        lg:mt-20
        grid
        gap-4
        sm:gap-5
        lg:gap-6
        md:grid-cols-2
        xl:grid-cols-3
      "
    >
      {images.map((image) => (
        <GalleryCard
          key={image.src}
          image={image.src}
        />
      ))}
    </div>
  );
}