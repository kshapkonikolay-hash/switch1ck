const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

async function main(){
  const svgPath = path.join(__dirname,'..','assets','visual-sample.svg');
  let svg = await fs.readFile(svgPath,'utf8');

  // Variants: array of {name, c1, c2}
  const variants = [
    {name:'teal', c1:'#06b6d4', c2:'#7c3aed'},
    {name:'sun', c1:'#ffb86b', c2:'#ff6b6b'},
    {name:'mint', c1:'#34d399', c2:'#06b6d4'},
    {name:'mono', c1:'#111827', c2:'#374151'}
  ];

  const sizes = [16,32,64,128,256,512];
  const outDir = path.join(__dirname,'..','minecraft-pack','assets','minecraft','textures','block');
  await fs.mkdir(outDir,{recursive:true});

  for(const v of variants){
    const svgv = svg.replace(/stop-color="#[0-9a-fA-F]{6}"/g, (m,i)=>{
      // replace sequentially: first stop -> c1, second -> c2
      // simple approach: replace first two occurrences
      return m;
    });

    // Better: replace known ids if present, else replace gradient colors by pattern
    let svgv2 = svgv.replace(/<stop offset="0" stop-color="#[0-9a-fA-F]{6}"\/>/, `<stop offset="0" stop-color="${v.c1}"/>`);
    svgv2 = svgv2.replace(/<stop offset="1" stop-color="#[0-9a-fA-F]{6}"\/>/, `<stop offset="1" stop-color="${v.c2}"/>`);

    for(const size of sizes){
      const pngName = `visual_sample_${v.name}_${size}.png`;
      const outPath = path.join(outDir,pngName);
      const buffer = Buffer.from(svgv2);
      await sharp(buffer)
        .resize(size,size,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}})
        .png()
        .toFile(outPath);
      console.log('Wrote',outPath);
    }

    // write a default 512 main file for this variant
    const mainOut = path.join(outDir, `visual_sample_${v.name}.png`);
    await sharp(Buffer.from(svgv2)).resize(512,512,{fit:'contain'}).png().toFile(mainOut);
    console.log('Wrote', mainOut);
  }

  // Also write a default visual_sample.png from first variant
  const first = variants[0];
  const defaultSrc = path.join(outDir, `visual_sample_${first.name}.png`);
  try{ await fs.copyFile(defaultSrc, path.join(outDir,'visual_sample.png')); console.log('Default visual_sample.png created'); }catch(e){console.warn('Could not create default PNG',e);}
}

main().catch(e=>{console.error(e);process.exit(1)});
