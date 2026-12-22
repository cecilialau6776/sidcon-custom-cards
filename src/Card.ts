import arrowUri from "./assets/arrow.svg";

export const NS_URI = "http://www.w3.org/2000/svg";

interface Renderable {
  getSvg(): SVGSVGElement;
}

enum BorderStyle {
  Normal = "normal",
  Donation = "donation",
  Stealing = "stealing",
}

const BORDER_INFO = {
  normal: {
    extraBorderScale: 0.24,
  },
  donation: {
    extraBorderScale: 0.26,
  },
}

enum ResourceType {
  Green,
  Brown,
  White,
  Yellow,
  Blue,
  Black,
  Ultratech,
  AnySmall,
  AnyLarge,
  WildSmall,
  WildLarge,
  UnknownSmall,
  UnknownLarge,
  Ship,
  VictoryPoint,
  Envoy,
  SmallFactory,
  LargeFactory,
  EngineerToken,
}

function resourceIsCircle(resourceType: ResourceType) {
  return (resourceType === ResourceType.VictoryPoint ||
    resourceType === ResourceType.SmallFactory ||
    resourceType === ResourceType.LargeFactory);
}

// TODO: replace with something better
function getColor(resourceType: ResourceType) {
  if (resourceType === ResourceType.Green) {
    return "limegreen";
  } else if (resourceType === ResourceType.Brown) {
    return "saddlebrown";
  } else if (resourceType === ResourceType.White) {
    return "white";
  } else if (resourceType === ResourceType.Yellow) {
    return "yellow";
  } else if (resourceType === ResourceType.Blue) {
    return "dodgerblue";
  } else if (resourceType === ResourceType.Black) {
    return "black";
  } else if (resourceType === ResourceType.Ultratech) {
    return "tan";
  } else if (resourceType === ResourceType.AnySmall) {
    return "";
  } else if (resourceType === ResourceType.AnyLarge) {
    return "";
  } else if (resourceType === ResourceType.WildSmall) {
    return "grey";
  } else if (resourceType === ResourceType.WildLarge) {
    return "grey";
  } else if (resourceType === ResourceType.UnknownSmall) {
    return "purple";
  } else if (resourceType === ResourceType.UnknownLarge) {
    return "purple";
  } else if (resourceType === ResourceType.Ship) {
    return "red";
  } else if (resourceType === ResourceType.VictoryPoint) {
    return "slateblue";
  } else if (resourceType === ResourceType.Envoy) {
    return "purple";
  } else if (resourceType === ResourceType.SmallFactory) {
    return "cyan";
  } else if (resourceType === ResourceType.LargeFactory) {
    return "deepskyblue";
  } else if (resourceType === ResourceType.EngineerToken) {
    return "cornflowerblue";
  }
  return "magenta";
}

function getScale(resourceType: ResourceType) {
  if (resourceType === ResourceType.Yellow ||
    resourceType === ResourceType.Blue ||
    resourceType === ResourceType.Black ||
    resourceType === ResourceType.AnyLarge ||
    resourceType === ResourceType.WildLarge ||
    resourceType === ResourceType.UnknownLarge
  ) {
    return 1.5;
  }
  return 1;
}

function getValue(resourceType: ResourceType) {
  if (resourceType === ResourceType.Green ||
    resourceType === ResourceType.Brown ||
    resourceType === ResourceType.White ||
    resourceType === ResourceType.AnySmall ||
    resourceType === ResourceType.WildSmall ||
    resourceType === ResourceType.UnknownSmall ||
    resourceType === ResourceType.Ship
  ) {
    return 1;
  } else if (resourceType === ResourceType.Yellow ||
    resourceType === ResourceType.Blue ||
    resourceType === ResourceType.Black ||
    resourceType === ResourceType.AnyLarge ||
    resourceType === ResourceType.WildLarge ||
    resourceType === ResourceType.UnknownLarge
  ) {
    return 1.5;
  } else if (resourceType === ResourceType.Ultratech ||
    resourceType === ResourceType.VictoryPoint
  ) {
    return 3;
  }
  return NaN;
}

class Resource implements Renderable {
  readonly resource: ResourceType;
  readonly amount: number;
  readonly borderStyle: BorderStyle;
  readonly extraBorderScale: number;
  readonly POLY_POINTS: [number, number][] = [
    [0, -16.1664],
    [14, -8.08353],
    [14, 8.08353],
    [0, 16.1664],
    [-14, 8.08353],
    [-14, -8.08353],
  ];

  constructor(resource: ResourceType, amount = 1, borderStyle = BorderStyle.Normal) {
    this.resource = resource;
    this.amount = amount;
    this.borderStyle = borderStyle;
    this.extraBorderScale = BORDER_INFO[this.borderStyle].extraBorderScale;
  }

  getPath() {
    if (resourceIsCircle(this.resource)) {
      const circle = document.createElementNS(NS_URI, "circle");
      circle.setAttribute("r", "14");
      circle.setAttribute("stroke", "#0d1721");
      circle.setAttribute("stroke-width", "0.3");
      circle.setAttribute("fill", getColor(this.resource));
      return circle;
    }
    const path = document.createElementNS(NS_URI, "path");
    const scale = getScale(this.resource);
    const pathD = this.POLY_POINTS.map(point => `${point[0] * scale} ${point[1] * scale}`).join(" ");
    path.setAttribute("d", `M ${pathD} Z`);
    path.setAttribute("stroke", "#0d1721");
    path.setAttribute("stroke-width", "0.3");
    path.setAttribute("fill", getColor(this.resource));
    return path;
  }

  getBorder() {
    if (this.borderStyle === BorderStyle.Normal) {
      return this.getNormalBorder();
    } else if (this.borderStyle === BorderStyle.Donation) {
      return this.getDonationBorder();
    }
  }

  // just do the transform nonsense, actually :/
  getNormalBorder() {
    const pathInner = this.getPath();
    const pathOuter = this.getPath();

    pathInner.setAttribute("stroke", "white");
    pathInner.setAttribute("stroke-width", "1.1");
    pathInner.setAttribute("fill", "none");

    pathOuter.setAttribute("stroke", "white");
    pathOuter.setAttribute("stroke-width", "0.6");
    pathOuter.setAttribute("fill", "none");

    if (resourceIsCircle(this.resource)) {
      pathInner.setAttribute("r", "15");
      pathOuter.setAttribute("r", "17.2");
    } else {
      const scaleA = getScale(this.resource) + 0.07;
      const aPathD = this.POLY_POINTS.map((point) => {
        const [x, y] = point;
        return `${(x * scaleA)} ${(y * scaleA)}`;
      }).join(" ");
      pathInner.setAttribute("d", `M ${aPathD} Z`);

      const scaleB = getScale(this.resource) + 0.23;
      const bPathD = this.POLY_POINTS.map((point) => {
        const [x, y] = point;
        return `${(x * scaleB)} ${(y * scaleB)}`;
      }).join(" ");
      pathOuter.setAttribute("d", `M ${bPathD} Z`);
    }
    return [pathOuter, pathInner];
  }

  getDonationBorder() {
    const pathInner = this.getPath();
    const pathDash = this.getPath();
    const pathOuter = this.getPath();
    pathInner.setAttribute("stroke", "#614b94");
    pathInner.setAttribute("stroke-width", "1.2");
    pathInner.setAttribute("fill", "none");
    pathDash.setAttribute("stroke", "#a87cb7");
    pathDash.setAttribute("stroke-width", "1.3");
    pathDash.setAttribute("stroke-dasharray", "8 8");
    pathDash.setAttribute("fill", "none");
    pathOuter.setAttribute("stroke", "#614b94");
    pathOuter.setAttribute("stroke-width", "0.6");
    pathOuter.setAttribute("fill", "none");

    if (resourceIsCircle(this.resource)) {
      pathInner.setAttribute("r", "15");
      pathDash.setAttribute("r", "16.3");
      pathOuter.setAttribute("r", "17.2");
    } else {

      const scaleA = getScale(this.resource) + 0.07;
      const aPathD = this.POLY_POINTS.map((point) => {
        const [x, y] = point;
        return `${(x * scaleA)} ${(y * scaleA)}`;
      }).join(" ");
      pathInner.setAttribute("d", `M ${aPathD} Z`);

      const scaleB = getScale(this.resource) + 0.16;
      const bPathD = this.POLY_POINTS.map((point) => {
        const [x, y] = point;
        return `${(x * scaleB)} ${(y * scaleB)}`;
      }).join(" ");
      pathDash.setAttribute("d", `M ${bPathD} Z`);

      const scaleC = getScale(this.resource) + 0.22;
      const cPathD = this.POLY_POINTS.map((point) => {
        const [x, y] = point;
        return `${(x * scaleC)} ${(y * scaleC)}`;
      }).join(" ");
      pathOuter.setAttribute("d", `M ${cPathD} Z`);
    }
    return [pathDash, pathOuter, pathInner];
  }

  getSvg() {
    let svg = document.createElementNS(NS_URI, "svg");

    for (const borderPath of this.getBorder()) {
      svg.appendChild(borderPath);
    }
    svg.appendChild(this.getPath());

    if (this.amount > 1) {
      const text = document.createElementNS(NS_URI, "text");
      text.setAttribute("class", "cube");
      text.textContent = String(this.amount);
      svg.appendChild(text);
    }


    svg.setAttribute("width", this.width());
    svg.setAttribute("height", this.height());
    svg.setAttribute("viewBox", `${-this.width() / 2} ${-this.height() / 2} ${this.width()} ${this.height()}`);
    return svg;
  }

  toStack() {
    return new ResourceStack(this);
  }

  height() {
    const smallHeight = 32.3328;
    return (this.extraBorderScale + getScale(this.resource)) * smallHeight;
  }

  width() {
    const smallWidth = 28;
    if (resourceIsCircle(this.resource)) {
      return (this.extraBorderScale + 0.01 + getScale(this.resource)) * smallWidth;
    }
    return (this.extraBorderScale + getScale(this.resource)) * smallWidth;
  }

  getValue() {
    return this.amount * getValue(this.resource);
  }
}

class ResourceStack implements Renderable {
  resources: Resource[] = [];
  spacing = 2;

  constructor(...resources: Resource[]) {
    this.resources = [...resources];
  }

  getSvg() {
    let svg = document.createElementNS(NS_URI, "svg");
    // find max height in list
    const maxHeight = Math.max(...this.resources.map(res => res.height()));

    for (const [index, resource] of this.resources.entries()) {
      const resSvg = resource.getSvg();
      // resSvg.setAttribute("x", this.width() / 2);
      resSvg.setAttribute("y", (index * (maxHeight + this.spacing)));
      svg.appendChild(resSvg);
    }
    svg.setAttribute("width", this.width());
    svg.setAttribute("height", this.height());
    return svg;
  }

  height() {
    const maxHeight = Math.max(...this.resources.map(res => res.height()));
    return this.resources.length * maxHeight + (this.resources.length - 1) * this.spacing;
  }

  width() {
    return Math.max(...this.resources.map(res => res.width()));
  }

  getValue(): [number, number] {
    const values = this.resources.map(resource => resource.getValue());
    let sum = 0;
    let hasNaN = false;
    for (const resource of this.resources) {
      const value = resource.getValue();
      if (Number.isNaN(value)) {
        hasNaN = True;
      } else {
        sum += value;
      }
    }
    return [sum, hasNaN];
  }
}

class Converter implements Renderable {
  inputs: ResourceStack[] = [];
  arrow_color: string = "white";
  outputs: ResourceStack[] = [];
  spacing = 1.5;

  constructor(inputs: ResourceStack[], outputs: ResourceSack[], arrow_color: string = "white") {
    this.inputs = inputs;
    this.outputs = outputs;
    this.arrow_color = arrow_color;
  }

  getSvg() {
    let svg = document.createElementNS(NS_URI, "svg");
    let xPos = 0;

    // inputs
    for (const [index, stack] of this.inputs.entries()) {
      const stackSvg = stack.getSvg();
      stackSvg.setAttribute("x", xPos);
      stackSvg.setAttribute("y", -stack.height() / 2);
      xPos += stack.width() + this.spacing;
      svg.appendChild(stackSvg);
    }
    // arrow
    let arrowImage = document.createElementNS(NS_URI, "image");
    arrowImage.setAttribute("href", arrowUri);
    arrowImage.setAttribute("x", xPos - this.spacing);
    arrowImage.setAttribute("y", -12.8333);
    xPos += 22.05;
    svg.appendChild(arrowImage);
    // outputs
    for (const [index, stack] of this.outputs.entries()) {
      const stackSvg = stack.getSvg();
      stackSvg.setAttribute("x", xPos);
      stackSvg.setAttribute("y", -stack.height() / 2);
      xPos += stack.width() + this.spacing;
      svg.appendChild(stackSvg);
    }

    svg.setAttribute("width", this.width());
    svg.setAttribute("height", this.height());
    svg.setAttribute("viewBox", `0 ${-this.height() / 2} ${this.width()} ${this.height()}`);

    return svg;
  }

  height() {
    return Math.max(
      ...this.inputs.map(res => res.height()),
      ...this.outputs.map(res => res.height()),
      25.6666,
    );
  }

  width() {
    return this.inputs.reduce((sum, stack) => sum + stack.width(), 0)
      + 22.05
      + this.outputs.reduce((sum, stack) => sum + stack.width(), 0)
      + (this.inputs.length + this.outputs.length - 1) * this.spacing;
  }

  getValueString() {
    let inHasNaN = false;
    const inValue = this.inputs.reduce((sum, stack) => {
      const [value, hasNaN] = stack.getValue();
      if (hasNaN) {
        inHasNaN = true;
        return sum;
      } else {
        return sum + value;
      }
    }, 0);

    let outHasNaN = false;
    const outValue = this.outputs.reduce((sum, stack) => {
      const [value, hasNaN] = stack.getValue();
      if (hasNaN) {
        outHasNaN = true;
        return sum;
      } else {
        return sum + value;
      }
    }, 0);

    return `${inValue}${inHasNaN ? '?' : ''} ‣ ${outValue}${outHasNaN ? '?' : ''}`;
  }
}

const UPGRADE_BORDER_PATH = "M 0,194.4 H 119.8 l 14,14 V 240";
const TOP_LEFT_BORDER_PATH = "M 0,46.8 h 36.8 l 10.9,-10.9 V 0";
const FACTION_FRAME_PATH = "M 0,61.6 h 24 l 4.5,4.5 v 108 l -4.5,4.5 H 0 Z";
const FACTION_FRAME_ACCENT_A_PATH = "M 14,46.8 V 61.6";
const FACTION_FRAME_ACCENT_B_PATH = "M 18,46.8 v 7.4 L 24,57.8 V 61.6";
const TITLE_FRAME_PATH = "M 47.7,35.9 h 59 l 9,14 h 18";
const TITLE_HEXAGONS_PATH = "M 0,0 V 46.8 h 36.8 l 10.9,-10.9 h 59 l 9,14 H 220.3 l 9,-14 h 59 l 10.9,10.9 h 36.8 V 0 Z";

export function getCardFrame(factionName: string, color: string) {
  const topLeft = document.createElementNS(NS_URI, "path");
  topLeft.setAttribute("d", TOP_LEFT_BORDER_PATH);
  const topRight = topLeft.cloneNode() as SVGPathElement;
  topRight.setAttribute("transform", "translate(336) scale(-1, 1)");

  const bottomLeft = document.createElementNS(NS_URI, "path");
  bottomLeft.setAttribute("d", UPGRADE_BORDER_PATH);
  const bottomRight = bottomLeft.cloneNode() as SVGPathElement;
  bottomRight.setAttribute("transform", "translate(336) scale(-1, 1)");

  const leftFactionFrameGroup = document.createElementNS(NS_URI, "g");
  const factionNamePath = document.createElementNS(NS_URI, "path");
  factionNamePath.setAttribute("d", FACTION_FRAME_PATH);
  factionNamePath.setAttribute("fill", "currentColor");
  const factionNameOverlayPath = factionNamePath.cloneNode() as SVGPathElement;
  factionNameOverlayPath.setAttribute("fill", "url(#hexagonPattern)");
  factionNameOverlayPath.setAttribute("stroke", "none");
  factionNameOverlayPath.setAttribute("opacity", "0.3");
  const factionNameAccentPathA = document.createElementNS(NS_URI, "path");
  factionNameAccentPathA.setAttribute("d", FACTION_FRAME_ACCENT_A_PATH);
  const factionNameAccentPathB = document.createElementNS(NS_URI, "path");
  factionNameAccentPathB.setAttribute("d", FACTION_FRAME_ACCENT_B_PATH);
  leftFactionFrameGroup.appendChild(factionNameAccentPathA);
  leftFactionFrameGroup.appendChild(factionNameAccentPathB);
  leftFactionFrameGroup.appendChild(factionNamePath);
  leftFactionFrameGroup.appendChild(factionNameOverlayPath);

  const titleHexagons = document.createElementNS(NS_URI, "path");
  titleHexagons.setAttribute("d", TITLE_HEXAGONS_PATH);
  titleHexagons.setAttribute("fill", "url(#titleHexagonPattern)");
  titleHexagons.setAttribute("stroke", "none");
  titleHexagons.setAttribute("opacity", "0.3");

  const rightFactionFrameGroup = leftFactionFrameGroup.cloneNode(true) as SVGGElement;
  rightFactionFrameGroup.setAttribute("transform", "translate(336) scale(-1, 1)");

  const leftTitleFramePath = document.createElementNS(NS_URI, "path");
  leftTitleFramePath.setAttribute("d", TITLE_FRAME_PATH);
  const rightTitleFramePath = leftTitleFramePath.cloneNode() as SVGPathElement;
  rightTitleFramePath.setAttribute("transform", "translate(336) scale(-1, 1)");

  const leftFactionNameText = document.createElementNS(NS_URI, "text");
  leftFactionNameText.textContent = factionName;
  leftFactionNameText.setAttribute("transform", "rotate(-90)");
  leftFactionNameText.setAttribute("transform-origin", "center");
  leftFactionNameText.setAttribute("stroke", "none");
  leftFactionNameText.setAttribute("x", "13.5");
  leftFactionNameText.setAttribute("y", "120");
  const rightFactionNameText = leftFactionNameText.cloneNode(true) as SVGTextElement;
  rightFactionNameText.setAttribute("transform", "rotate(90)");
  rightFactionNameText.setAttribute("x", "322.5");

  const frameGroup = document.createElementNS(NS_URI, "g");
  frameGroup.appendChild(titleHexagons);
  frameGroup.appendChild(topLeft);
  frameGroup.appendChild(topRight);
  frameGroup.appendChild(leftTitleFramePath);
  frameGroup.appendChild(rightTitleFramePath);
  frameGroup.appendChild(leftFactionFrameGroup);
  frameGroup.appendChild(rightFactionFrameGroup);
  frameGroup.appendChild(bottomLeft);
  frameGroup.appendChild(bottomRight);
  frameGroup.appendChild(leftFactionNameText);
  frameGroup.appendChild(rightFactionNameText);
  frameGroup.setAttribute("stroke-width", "1.5");
  frameGroup.setAttribute("fill", "none");
  frameGroup.setAttribute("color", color);
  frameGroup.setAttribute("stroke", "currentColor");
  frameGroup.setAttribute("id", "cardFrame");
  return frameGroup;
}

export { Resource, ResourceType, ResourceStack, Converter, BorderStyle };
