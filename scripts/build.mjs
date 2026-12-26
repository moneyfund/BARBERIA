import {mkdirSync,cpSync,rmSync,existsSync} from 'node:fs';
rmSync('dist',{recursive:true,force:true});mkdirSync('dist');
for(const p of ['index.html','admin.html','dashboard.html','control.html','shop.html','studio.html','legacy-admin.html','favicon.svg','app.js','data.js','config.js','styles.css','saas','assets'])if(existsSync(p))cpSync(p,'dist/'+p,{recursive:true});
console.log('FERRO static build ready.');
