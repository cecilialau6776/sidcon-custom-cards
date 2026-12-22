import './style.css'

import { Resource, ResourceType, ResourceStack, Converter, BorderStyle, getCardFrame, NS_URI } from "./Card"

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
let cardTitle = getOrSetDefault("card_title", "example card");
let cardFrameColor = getOrSetDefault("card_frame_color", "red");
let faction = getOrSetDefault("faction", "Kjas");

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
  const input = [
    (new Resource(ResourceType.Green, 5)).toStack(),
    // (new Resource(ResourceType.Blue)).toStack(),
  ];
  const output = [
    (new Resource(ResourceType.Ship, 2)).toStack(),
    (new Resource(ResourceType.VictoryPoint)).toStack(),
    // new ResourceStack(new Resource(ResourceType.White), new Resource(ResourceType.Green)),
    // new ResourceStack(new Resource(ResourceType.Black), new Resource(ResourceType.Blue)),
    new ResourceStack(new Resource(ResourceType.Yellow), new Resource(ResourceType.Blue)),
    new ResourceStack(new Resource(ResourceType.Brown, 2, BorderStyle.Donation), new Resource(ResourceType.Green, 2, BorderStyle.Donation)),
    // (new Resource(ResourceType.VictoryPoint, 1, BorderStyle.Donation)).toStack(),
    // (new Resource(ResourceType.Ship,2)).toStack(),
    // (new Resource(ResourceType.Ultratech, 2)).toStack(),
    // (new Resource(ResourceType.Green)).toStack(),
  ];
  new ResourceStack(new Resource(ResourceType.Yellow), new Resource(ResourceType.Blue));
  const converter = new Converter(input, output);
  const converterSvg = converter.getSvg();
  converterSvg.setAttribute("x", cardCenterX - converter.width() / 2);
  converterSvg.setAttribute("y", cardCenterY - converter.height() / 2);
  converterSvg.setAttribute("id", "converterSvg");
  // const whiteCube = new Resource(ResourceType.Yellow);
  const oldConverter = cardSvg.getElementById("converterSvg");
  if (oldConverter) {
    cardSvg.replaceChild(converterSvg, oldConverter)
  } else {
    cardSvg.appendChild(converterSvg);
  }
  // 1in = 96 px
  // https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length#absolute_length_units
  // cardSvg.setAttribute("viewBox", `0 0 ${card_width * 96} ${card_height * 96}`);

  // card frame
  const frameEl = cardSvg.getElementById("cardFrame")!;
  cardSvg.replaceChild(getCardFrame(faction, cardFrameColor), frameEl);

  // title
  const titleEl = cardSvg.getElementById("cardTitle")!;
  titleEl.textContent = cardTitle;

  // converter values
  const valuesEl = cardSvg.getElementById("converterValues")!;
  valuesEl.textContent = converter.getValueString();
}


// card scale
const cardScaleInputs = document.getElementById("cardScale")!.querySelectorAll("input");
cardScaleInputs.forEach((inputEl) => {
  inputEl.value = String(cardScale);
  inputEl.addEventListener("input", (_ev) => {
    localStorage.setItem("card_scale", inputEl.value);
    cardScale = Number(inputEl.value);
    cardScaleInputs.forEach((el) => { el.value = String(cardScale) });
    renderCard();
  });
});

// card title
const cardTitleInput = document.getElementById("cardTitle")! as HTMLInputElement;
cardTitleInput.value = String(cardTitle);
cardTitleInput.addEventListener("input", (_ev) => {
  localStorage.setItem("card_title", cardTitleInput.value);
  cardTitle = cardTitleInput.value;
  renderCard();
});

// cardFrameColor
const cardFrameColorInput = document.getElementById("cardFrameColor")! as HTMLInputElement;
cardFrameColorInput.value = String(cardFrameColor);
cardFrameColorInput.addEventListener("input", (_ev) => {
  localStorage.setItem("card_frame_color", cardFrameColorInput.value);
  cardFrameColor = cardFrameColorInput.value;
  renderCard();
});

// faction
const factionInput = document.getElementById("faction")! as HTMLInputElement;
factionInput.value = String(faction);
factionInput.addEventListener("input", (_ev) => {
  localStorage.setItem("faction", factionInput.value);
  faction = factionInput.value;
  renderCard();
});

document.addEventListener("DOMContentLoaded", (_event) => {
  renderCard();
});
