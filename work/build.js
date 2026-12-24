const fs=require("fs"),read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const license=read('../LICENSE').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const page=read('base.html')
  .replace('<!--LICENSE-->',()=>license)
  .replace('/*CORE*/',()=>read('gentle.js'))
  .replace('/*UI*/',()=>read('ui.js'));
fs.writeFileSync(__dirname+'/../index.html',page);
