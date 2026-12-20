import arrowUri from "./assets/arrow.svg";

const NS_URI = "http://www.w3.org/2000/svg";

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

// TODO: replace with something better
function getColor(resourceType: ResourceType) {
  if (resourceType === ResourceType.Green) {
    return "green";
  } else if (resourceType === ResourceType.Brown) {
    return "brown";
  } else if (resourceType === ResourceType.White) {
    return "white";
  } else if (resourceType === ResourceType.Yellow) {
    return "yellow";
  } else if (resourceType === ResourceType.Blue) {
    return "blue";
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
    return "purple";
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
  if (resourceType === ResourceType.Green ||
    resourceType === ResourceType.Brown ||
    resourceType === ResourceType.White ||
    resourceType === ResourceType.AnySmall ||
    resourceType === ResourceType.WildSmall ||
    resourceType === ResourceType.UnknownSmall
  ) {
    return 2 / 3;
  }
  return 1;
}

class Resource {
  readonly resource: ResourceType;
  readonly amount: number;
  readonly donation: boolean;
  readonly borderSize = 2;
  readonly POLY_POINTS: [number, number][] = [
    [0, -24.2496],
    [21, -12.1253],
    [21, 12.1243],
    [0, 24.2496],
    [-21, 12.1243],
    [-21, -12.1253],
  ];

  constructor(resource: ResourceType, amount = 1, donation: boolean = false) {
    this.resource = resource;
    this.amount = amount;
    this.donation = donation;
  }

  getPath(svg: SVGSVGElement) {
    const path = document.createElementNS(NS_URI, "path");
    const scale = getScale(this.resource);
    const pathD = this.POLY_POINTS.map(point => `${point[0] * scale} ${point[1] * scale}`).join(" ");
    path.setAttribute("d", `M ${pathD} ${this.POLY_POINTS[0][0] * scale} ${this.POLY_POINTS[0][1] * scale}`);
    path.setAttribute("stroke", "#0d1721");
    path.setAttribute("stroke-width", 0.5);
    path.setAttribute("fill", getColor(this.resource));
    return path;
  }

  // just do the transform nonsense, actually :/
  getBorder() {
    const path = document.createElementNS(NS_URI, "path");
    const scale = getScale(this.resource);
    const pathD = this.POLY_POINTS.map((point) => {
      const [x, y] = point;
      return `${(x * scale) + (Math.sign(x) * .5)} ${(y * scale) + (Math.sign(y) * .5)}`;
    }).join(" ");
    path.setAttribute("d", `M ${pathD} ${this.POLY_POINTS[0][0] * scale + .5} ${this.POLY_POINTS[0][1] * scale + .5}`);
    path.setAttribute("stroke", "white");
    path.setAttribute("stroke-width", 1);
    path.setAttribute("fill", "none");
    return path;
  }

  getSvg() {
    let svg = document.createElementNS(NS_URI, "svg");

    svg.appendChild(this.getPath(svg));
    svg.appendChild(this.getBorder());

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
    const largeHeight = 48.4992 + this.borderSize;
    return getScale(this.resource) * largeHeight;
  }

  width() {
    const largeWidth = 42 + this.borderSize;
    return getScale(this.resource) * largeWidth;
  }
}

class ResourceStack {
  resources: Resource[] = [];
  spacing = 2.5;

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
}

class Converter {
  inputs: ResourceStack[] = [];
  arrow_color: string = "white";
  outputs: ResourceStack[] = [];
  spacing = 2.5;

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
}

export { Resource, ResourceType, ResourceStack, Converter };
