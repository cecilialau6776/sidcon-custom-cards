import './style.css'

import { Resource, ResourceType, ResourceStack, Converter } from "./Card"

function getOrSetDefault(key: string, default_value: any) {
  const value = localStorage.getItem(key);
  if (value === null) {
    localStorage.setItem(key, String(default_value));
    return String(default_value);
  }
  return String(value);
}

// load from localsettings
let cardScale = Number(getOrSetDefault("card_scale", 100));
let cardWidth = Number(getOrSetDefault("card_width", 3.5));
let cardHeight = Number(getOrSetDefault("card_height", 2.5));

enum Size {
  Small,
  Large,
}

const cardSvgContainer = document.getElementById("cardSvgContainer")! as HTMLDivElement;
const cardSvg = document.getElementById("cardSvg")! as unknown as SVGSVGElement;

function renderCard() {
  // scaling
  const scaledWidth = (cardScale * cardWidth / 100);
  const scaledHeight = (cardScale * cardHeight / 100);
  cardSvgContainer.style.width = scaledWidth + "in";
  cardSvgContainer.style.height = scaledHeight + "in";

  // misc
  const cardCenterX = 96 * cardWidth / 2;
  const cardCenterY = 96 * cardHeight / 2;

  // draw
  const yellowCube = new Resource(ResourceType.Yellow);
  const input = [
    (new Resource(ResourceType.Yellow, 2)).toStack(),
    (new Resource(ResourceType.Blue)).toStack(),
  ];
  const output = [
    new ResourceStack(new Resource(ResourceType.Yellow), new Resource(ResourceType.Black, 2)),
    (new Resource(ResourceType.White, 3)).toStack(),
    (new Resource(ResourceType.Brown)).toStack(),
    (new Resource(ResourceType.Green)).toStack(),
  ];
  new ResourceStack(new Resource(ResourceType.Yellow), new Resource(ResourceType.Blue));
  const converter = new Converter(input, output);
  const converterSvg = converter.getSvg();
  converterSvg.setAttribute("x", cardCenterX - converter.width()/2);
  converterSvg.setAttribute("y", cardCenterY - converter.height()/2);
  // const whiteCube = new Resource(ResourceType.Yellow);
  cardSvg.appendChild(converterSvg);
  // 1in = 96 px
  // https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length#absolute_length_units
  // cardSvg.setAttribute("viewBox", `0 0 ${card_width * 96} ${card_height * 96}`);
}



// card scale
const card_scale_inputs = document.getElementById("cardScale")!.querySelectorAll("input");
card_scale_inputs.forEach((inputEl) => {
  inputEl.value = String(cardScale);
  inputEl.addEventListener("input", (ev) => {
    localStorage.setItem("card_scale", inputEl.value);
    cardScale = Number(inputEl.value);
    card_scale_inputs.forEach((el) => { el.value = String(cardScale) });
    renderCard();
  });
});

document.addEventListener("DOMContentLoaded", (event) => {
  renderCard();
});
