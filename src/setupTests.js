import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "util";

// jsdom omits these; react-router v7 needs them at import time.
if (typeof global.TextEncoder === "undefined") {
  global.TextEncoder = TextEncoder;
  global.TextDecoder = TextDecoder;
}

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}
