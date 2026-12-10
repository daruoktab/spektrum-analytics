// Publish short source excerpts, not the complete PDFs or local search database.
import {readFileSync,writeFileSync} from "node:fs";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const {chunks}=read("data/index/pages.json");
const manifest=read("data/reference/passages.json");
const sources=new Map(manifest.map(d=>[d.filename,d]));
const excerpts=[];
const milestones=/\b(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+20\d{2}\b/i;

for(const chunk of chunks){
  const source=sources.get(chunk.file);
  if(!source)throw Error("Unknown PDF: "+chunk.file);
  const words=chunk.body.split(/\s+/);
  const labels=/pendapatan|revenue|ebitda|profit|integrasi|infranexia|menara|tenanc|energi|paas|jaringan|penyewaan/i;
  let best=0,bestScore=-1;
  for(let i=0;i<words.length;i++){
    const window=words.slice(i,i+24);
    const score=window.filter(w=>labels.test(w)).length + 2 * Number(milestones.test(window.join(" ")));
    if(score>bestScore){best=i;bestScore=score}
  }
  excerpts.push({ticker:chunk.ticker,filename:chunk.file,title:source.title,page:chunk.page,
    publicationYear:source.publicationYear,url:source.url,source_note:source.source_note,
    extraction:chunk.extraction,excerpt:words.slice(best,best+24).join(" ")});
}
writeFileSync("data/reference/public-excerpts.json",JSON.stringify(excerpts)+"\n");
console.log(excerpts.length+" source excerpts exported");
