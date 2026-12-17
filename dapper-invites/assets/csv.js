export const csvCell=v=>'"'+String(v??'').replace(/^\s*[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';
export const toCsv=(keys,rows)=>'﻿'+[keys.map(csvCell).join(','),...rows.map(r=>keys.map(k=>csvCell(r[k])).join(','))].join('\n');
