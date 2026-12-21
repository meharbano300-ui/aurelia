// id, name, Wikipedia article (photo source), country, region, price (Rs), story, ingredients
const rows = [
 ['espresso','Espresso','Espresso','Italy','Europe',450,'A short, strong shot pressed through fine grounds, topped with crema.','Ground coffee|Hot water'],
 ['flat-white','Flat White','Flat white','Australia','Pacific',650,'Espresso under a thin layer of silky steamed milk.','Espresso|Steamed milk'],
 ['turkish','Turkish Coffee','Turkish coffee','Türkiye','Asia',550,'Very fine coffee simmered in a cezve and served unfiltered.','Fine ground coffee|Water|Sugar'],
 ['olla','Café de Olla','Café de olla','Mexico','Americas',600,'Coffee brewed in a clay pot with cinnamon and raw cane sugar.','Coffee|Cinnamon|Piloncillo'],
 ['vietnam','Cà Phê Sữa Đá','Vietnamese iced coffee','Vietnam','Asia',700,'Slow phin drip over sweet condensed milk, poured on ice.','Dark roast|Condensed milk|Ice'],
 ['cappuccino','Cappuccino','Cappuccino','Italy','Europe',650,'Equal parts espresso, steamed milk and foam.','Espresso|Milk|Foam'],
 ['cold-brew','Cold Brew','Cold brew coffee','USA','Americas',700,'Steeped cold for many hours for a smooth, mellow cup.','Coarse coffee|Cold water|Ice'],
 ['touba','Café Touba','Café Touba','Senegal','Africa',600,'Coffee roasted with grains of Selim for a peppery warmth.','Coffee|Grains of Selim|Cloves'],
 ['latte','Caffè Latte','Latte','Italy','Europe',680,'Mostly steamed milk, a shot of espresso and a little foam.','Espresso|Steamed milk'],
 ['affogato','Affogato','Affogato','Italy','Europe',750,'Hot espresso poured over vanilla gelato.','Espresso|Vanilla gelato'],
 ['mocha','Caffè Mocha','Caffè mocha','USA','Americas',750,'Espresso and chocolate under soft steamed milk.','Espresso|Chocolate|Steamed milk'],
 ['macchiato','Macchiato','Caffè macchiato','Italy','Europe',550,'A shot of espresso marked with a spoon of milk foam.','Espresso|Milk foam']
];
const strength = { espresso: 5, 'flat-white': 3, turkish: 5, olla: 3, vietnam: 4, cappuccino: 3, 'cold-brew': 4, touba: 4, latte: 2, affogato: 3, mocha: 3, macchiato: 4 };
export const coffees = rows.map(([id,name,wiki,country,region,price,story,ing]) => ({id,name,wiki,country,region,price,story,ingredients:ing.split('|'),strength:strength[id]}));
export const places = [
 {id:'beans',name:'The beans',wiki:'Coffee bean',story:'Beans are the seeds of the coffee fruit. Roasting turns them from green to brown and builds their aroma.'},
 {id:'roast',name:'The roast',wiki:'Coffee roasting',story:'Light roasts keep bright, fruity notes. Dark roasts taste bolder and more bitter.'},
 {id:'house',name:'The house',wiki:'Coffeehouse',story:'A table, a warm cup and no hurry. We are open every day, 8 am to 11 pm.'}
];

// Change these to your own business details. whatsapp: digits only with country code, e.g. 923001234567
export const shop = { whatsapp: '', delivery: 200, freeOver: 3000, hours: '8 am to 11 pm, every day' };
