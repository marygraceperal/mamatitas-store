/** Mamatita's V1 — read-only catalog foundation. Deploy separately from GitHub Pages.
 * Set DATABASE_ID in Apps Script Script Properties. Never expose private rows.
 * No mutation routes are enabled until authentication and transaction tests pass.
 */
function doGet(e) {
  try {
    const action = String((e && e.parameter && e.parameter.action) || 'health');
    if (action === 'health') return json_({ok:true,version:'1.0-foundation',writesEnabled:false});
    if (action !== 'catalog') return json_({ok:false,error:'UNKNOWN_ACTION'});
    const id = PropertiesService.getScriptProperties().getProperty('DATABASE_ID');
    if (!id) return json_({ok:false,error:'NOT_CONFIGURED'});
    const db = SpreadsheetApp.openById(id);
    const inventory = new Map(rows_(db,'INVENTORY').map(r=>[String(r.product_id),r]));
    const categories = new Map(rows_(db,'CATEGORIES').filter(r=>yes_(r.active)).map(r=>[String(r.category_id),String(r.name)]));
    const products = rows_(db,'PRODUCTS').filter(r=>yes_(r.active)&&yes_(r.public_visible)&&r.product_id&&r.name&&r.price_centavos!==''&&Number.isSafeInteger(Number(r.price_centavos))&&Number(r.price_centavos)>0).map(r=>{
      const s=inventory.get(String(r.product_id));
      const on=s?Number(s.on_hand):0, reserved=s?Number(s.reserved):0;
      const available=Number.isSafeInteger(on)&&Number.isSafeInteger(reserved)&&on>=0&&reserved>=0?Math.max(0,on-reserved):0;
      return {id:String(r.product_id),name:String(r.name),category:categories.get(String(r.category_id))||'',unit:String(r.unit),priceCentavos:Number(r.price_centavos),imageUrl:/^https:\/\//i.test(String(r.image_url))?String(r.image_url):'',available:available>0,stockUpdatedAt:s&&s.updated_at?String(s.updated_at):null};
    });
    return json_({ok:true,products,orderingEnabled:false,generatedAt:new Date().toISOString()});
  } catch(err) { console.error(String(err)); return json_({ok:false,error:'SERVER_ERROR'}); }
}
function doPost() { return json_({ok:false,error:'WRITES_DISABLED'}); }
function rows_(db,name) {
  const sheet=db.getSheetByName(name);
  if(!sheet) throw new Error('Missing table '+name);
  const values=sheet.getDataRange().getValues();
  const headers=values.shift().map(String);
  return values.filter(r=>r.some(v=>v!=='')).map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]])));
}
function yes_(v){return v===true||String(v).toLowerCase()==='true';}
function json_(v){return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);}
