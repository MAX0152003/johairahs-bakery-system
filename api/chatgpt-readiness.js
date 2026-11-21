'use strict';
// Informational, fail-closed status for the approved-client Sign in with ChatGPT
// integration. A configured client ID alone does NOT enable authentication or
// grant ChatGPT plan usage; real consent, OIDC verification and secure token
// lifecycle handling are required before activation.
module.exports=async(req,res)=>{
 res.setHeader('Content-Type','application/json; charset=utf-8');
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'){res.statusCode=405;res.setHeader('Allow','GET');return res.end(JSON.stringify({error:'Method not allowed'}))}
 const approvedClient=Boolean(process.env.OPENAI_SIWC_CLIENT_ID?.startsWith('oaiapp_'));
 res.statusCode=200;
 return res.end(JSON.stringify({
  service:'Sign in with ChatGPT',
  status:approvedClient?'client_id_received_integration_not_yet_active':'awaiting_openai_approval',
  connection_available:false,
  plan_usage_active:false,
  no_api_billing:true,
  current_ai:'on-device barcode + OCR and free public product references',
  request_access_url:'https://openai.com/form/sign-in-with-chatgpt-interest/',
  docs_url:'https://developers.openai.com/siwc/website',
  note:approvedClient?'An approved client ID is configured. OAuth, local-account linking and plan-permission checks must be completed before connecting.':'OpenAI approval and an issued website client ID are required before account authorization can start.'
 }));
};
