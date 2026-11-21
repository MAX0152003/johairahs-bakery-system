/* Zero-billing product recognition for Johairah's Bakery.
   Browser-only OCR, barcode scanning and public product data remain enabled.
   This does not connect to ChatGPT or invoke the OpenAI paid API. */
window.JOHAIRAH_FREE_AI_ONLY=true;
window.JOHAIRAH_AI_MODE=Object.freeze({
  name:'Free built-in recognition',
  backend:'public data only',
  labelReading:'on-device OCR',
  barcodeReading:'on-device and open-source scanner',
  hostedGenerativeAI:false,
  apiBilling:false
});
