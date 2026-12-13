import { mountRail, type RailProps } from "./entry";

const samples: Record<"catalog"|"team"|"profile"|"cashier",RailProps> = {
  catalog: { kind:"catalog", heading:"A closer look", caption:"Swipe the rail or choose a product to inspect it.", items:[
    {id:"nutella",name:"Nutella Chocolate",image:"/catalog-locked-photo-v1007-a6bcf91a-8980-4ef4-b3a1-02cd5d019dac.svg",tag:"200 g",details:["200 g"]},
    {id:"mayo-small",name:"Roger’s Tru-Mayo · 1.8 L",image:"/catalog-locked-photo-v1014-b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd.svg",tag:"1.8 L",details:["1.8 L"]},
    {id:"water",name:"Nature’s Spring Distilled Water",image:"/catalog-locked-photo-v1007-a527f2fb-7518-4a91-b3ca-2fdf1120c134.svg",tag:"10 L",details:["10 L"]},
    {id:"mayo-large",name:"Roger’s Tru-Mayo · 3.5 L",image:"/catalog-locked-photo-v1014-d229bdc8-cb61-43c9-8827-f297c5b2ac96.svg",tag:"3.5 L",details:["3.5 L"]},
  ]},
  team: { kind:"team", heading:"Team & Access", caption:"Select a badge to flip it. Sample roles only.", items:[
    {id:"sam",name:"Sam",role:"Staff",team:"Johairah’s · Demo",image:"",tone:2,bio:"Helps customers find prices and scans products at the counter.",tags:["Price lookup","Cashier"]},
    {id:"alex",name:"Alex",role:"Staff",team:"Johairah’s · Demo",image:"",tone:1,bio:"Checks shelf prices and submits product estimates for review.",tags:["Catalog","Estimates"]},
    {id:"jo",name:"Jo",role:"Staff",team:"Johairah’s · Demo",image:"",tone:3,bio:"Assists with product lookup during busy shifts.",tags:["Store floor"]},
  ]},
  cashier:{kind:"profile",heading:"Cashier badge",caption:"Operator badge only. No checkout or payment settings.",items:[
    {id:"cashier-demo",name:"Sample operator",role:"Staff",team:"Johairah’s · Demo",image:"",tone:2,bio:"Signed-in cashier station.",tags:["Cashier"]},
  ]},
  profile: {kind:"profile",heading:"My Profile",caption:"Flip your badge to view your role.",items:[
    {id:"my-demo",name:"Sample profile",role:"Staff",team:"Johairah’s · Demo",image:"",tone:2,bio:"Signed-in Staff workspace.",tags:["Staff access"]},
  ]},
};

export function mountDemo():void {
  const host = document.querySelector<HTMLElement>("#rail-stage");
  const root = document.getElementById("rail-switches");
  const theme = document.getElementById("rail-theme");
  if (!host || !root || !theme) return;
  const screens = ["catalog","team","profile","cashier"] as const;
  const update = (screen: keyof typeof samples) => {
    for (const button of root.querySelectorAll("button")) button.setAttribute("aria-pressed",String(button.dataset.screen === screen));
    mountRail(host,samples[screen]);
  };
  const choice = new URL(location.href).searchParams.get("screen");
  update(screens.find(s=>s===choice) ?? "catalog");
  root.addEventListener("click",event=>{
    const target = event.target instanceof HTMLElement ? event.target.closest("button") : null;
    const choice = screens.find(s=>s===target?.dataset.screen);
    if(choice)update(choice);
  });
  theme.addEventListener("click",()=>{
    const dark = document.documentElement.dataset.j450Theme !== "dark";
    document.documentElement.dataset.j450Theme = dark ? "dark" : "light";
    theme.setAttribute("aria-pressed",String(dark));
  });
}
