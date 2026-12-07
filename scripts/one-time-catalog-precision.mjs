import sharp from 'sharp';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const rows=JSON.parse(await readFile('catalog-fourth-pass/manifest.json','utf8'));
const output='catalog-precision-pass';await mkdir(output,{recursive:true});
/* Individually traced from the full-size source-preserving candidates. Polygon coordinates
 * use the exact raster dimensions, never stretch the artwork or erase interior labels.
 * Clip only exterior residual matte; source alpha remains an upper bound. */
const masks={
 1:{mode:'edge',points:[[20,148],[872,23],[875,53],[953,97],[972,124],[972,563],[963,576],[223,673],[193,674],[168,669],[29,611],[21,600]]},
 2:{mode:'edge',points:[[20,20],[613,20],[613,91],[604,100],[599,126],[596,300],[597,490],[598,695],[603,852],[605,909],[615,919],[615,971],[20,972],[20,921],[30,909],[34,870],[37,720],[35,540],[33,350],[31,170],[25,102],[20,93]]},
 3:{mode:'edge',points:[[35,40],[637,20],[635,63],[627,110],[627,183],[628,285],[628,442],[627,590],[626,739],[625,859],[628,963],[588,970],[245,968],[23,960],[21,943],[27,911],[35,824],[39,754],[41,609],[40,473],[40,301],[41,152],[40,81]]},
 5:{mode:'shape',points:[[66,20],[503,21],[616,182],[624,225],[605,438],[589,625],[566,778],[543,863],[505,920],[454,965],[63,969],[22,935],[22,876],[51,718],[58,596],[73,476],[79,366],[79,283],[68,186],[61,91]]},
 8:{mode:'full',points:[[21,22],[694,22],[694,957],[681,970],[38,966],[27,950]]},
 9:{mode:'edge',points:[[19,19],[796,19],[796,970],[19,970]]}
};
const result=[];
for(const row of rows){const spec=masks[row.number];if(!spec)continue;
 const c=row.candidates.find(z=>z.mode===spec.mode);
 const input=await readFile('catalog-fourth-pass/'+c.path);
 const {width,height}=await sharp(input).metadata();if(width!==c.width||height!==c.height)throw Error('dimension mismatch');
 const points=spec.points.map(p=>p.join(',')).join(' ');
 const svg=Buffer.from('<svg width="'+width+'" height="'+height+'" xmlns="http://www.w3.org/2000/svg"><polygon points="'+points+'" fill="white" /></svg>');
 const binary=await sharp(input).ensureAlpha().composite([{input:svg,blend:'dest-in'}]).webp({quality:96,alphaQuality:100,effort:5}).toBuffer();
 const stats=await sharp(binary).stats();if(stats.channels[3].min!==0||stats.channels[3].max!==255)throw Error('alpha check');
 const path=row.id+'.webp';await writeFile(output+'/'+path,binary);
 result.push({...row,mode:'manual-contour',path,width,height,bytes:binary.length,sha256:createHash('sha256').update(binary).digest('hex'),review:'Individually traced exterior silhouette over source-derived pixels'});
}
await writeFile(output+'/manifest.json',JSON.stringify(result,null,2));
console.log('Prepared',result.length,'individually traced product photographs');