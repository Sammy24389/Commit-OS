const fs = require('fs');
function w(p, c) { fs.mkdirSync(require('path').dirname(p), {recursive:true}); fs.writeFileSync(p, c, 'utf8'); console.log('OK:', p); }
module.exports = w;
