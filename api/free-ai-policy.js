'use strict';
// Johairah's Bakery: explicit no-billing AI policy.
// All hosted generative AI must remain disabled, even if cloud API keys
// are accidentally present in server environment variables.
module.exports=Object.freeze({
  FREE_AI_ONLY:true,
  hostedGenerativeAI:false,
  paymentRequired:false,
  providers:['on-device OCR','browser barcode scanner','Open Food Facts','Open Beauty Facts','Open Products Facts','Open Prices']
});
