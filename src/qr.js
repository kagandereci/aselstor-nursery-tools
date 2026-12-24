import QRCode from "qrcode";
export async function qrSvg(text) {
  if (
    typeof text !== "string" ||
    !text.trim() ||
    new TextEncoder().encode(text).length > 512
  )
    throw new RangeError("INVALID_QR_TEXT");
  return QRCode.toString(text, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 4,
  });
}
