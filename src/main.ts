import './style.css'

import startingIconUri from "./assets/starting_icon.svg";
import techIconUri from "./assets/tech_icon.svg";

import { Resource, ResourceType, ResourceStack, Converter, BorderStyle, getCardFrame, NS_URI } from "../../sidcon-custom-cards/src/Card"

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
let bottomLeftText = getOrSetDefault("bottom_left_text", "Galactic");
let bottomMiddleText = getOrSetDefault("bottom_middle_text", "");
let bottomRightText = getOrSetDefault("bottom_right_text", "Xeno");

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
  converterSvg.setAttribute("x", String(cardCenterX - converter.width() / 2));
  converterSvg.setAttribute("y", String(cardCenterY - converter.height() / 2));
  converterSvg.setAttribute("id", "converterSvg");
  // const whiteCube = new Resource(ResourceType.Yellow);
  const oldConverter = cardSvg.getElementById("converterSvg");
  if (oldConverter) {
    cardSvg.replaceChild(converterSvg, oldConverter)
  } else {
    cardSvg.appendChild(converterSvg);
  }

  // card frame
  const frameEl = cardSvg.getElementById("cardFrame")!;
  cardSvg.replaceChild(getCardFrame(faction, cardFrameColor), frameEl);

  // title
  const titleEl = cardSvg.getElementById("cardTitle")!;
  titleEl.textContent = cardTitle;

  // converter values
  const valuesEl = cardSvg.getElementById("converterValues")!;
  valuesEl.textContent = converter.getValueString();

  // top left icon
  const topLeft = document.createElementNS(NS_URI, "image");
  topLeft.setAttribute("href", techIconUri);
  topLeft.setAttribute("x", "10");
  topLeft.setAttribute("y", "10");
  const oldTopLeft = cardSvg.getElementById("topLeft")!;
  cardSvg.replaceChild(topLeft , oldTopLeft);

  // bottom text
  const bottomLeftTextEl = cardSvg.getElementById("bottomLeftText")!;
  bottomLeftTextEl.textContent = bottomLeftText;
  const bottomMiddleTextEl = cardSvg.getElementById("bottomMiddleText")!;
  bottomMiddleTextEl.textContent = bottomMiddleText;
  const bottomRightTextEl = cardSvg.getElementById("bottomRightText")!;
  bottomRightTextEl.textContent = bottomRightText;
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
factionInput.value = faction;
factionInput.addEventListener("input", (_ev) => {
  localStorage.setItem("faction", factionInput.value);
  faction = factionInput.value;
  renderCard();
});

// bottom text
const bottomLeftTextInput = document.getElementById("bottomLeftTextInput")! as HTMLInputElement;
bottomLeftTextInput.value = bottomLeftText;
bottomLeftTextInput.addEventListener("input", (_ev) => {
  localStorage.setItem("bottom_left_text", bottomLeftTextInput.value);
  bottomLeftText = bottomLeftTextInput.value;
  renderCard();
});
const bottomMiddleTextInput = document.getElementById("bottomMiddleTextInput")! as HTMLInputElement;
bottomMiddleTextInput.value = bottomMiddleText;
bottomMiddleTextInput.addEventListener("input", (_ev) => {
  localStorage.setItem("bottom_middle_text", bottomMiddleTextInput.value);
  bottomMiddleText = bottomMiddleTextInput.value;
  renderCard();
});
const bottomRightTextInput = document.getElementById("bottomRightTextInput")! as HTMLInputElement;
bottomRightTextInput.value = bottomRightText;
bottomRightTextInput.addEventListener("input", (_ev) => {
  localStorage.setItem("bottom_right_text", bottomRightTextInput.value);
  bottomRightText = bottomRightTextInput.value;
  renderCard();
});

document.addEventListener("DOMContentLoaded", (_event) => {
  renderCard();
});
