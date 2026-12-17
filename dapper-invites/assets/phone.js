export const phoneLooksValid=p=>typeof p==='string'&&/^\+?[0-9 ()\-.]{7,20}$/.test(p.trim())&&(p.match(/[0-9]/g)||[]).length>=7;
