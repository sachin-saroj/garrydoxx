import { INK, SKIN_TONES, oval, rrect, path2d, seg, quadSeg, mixHex } from './palette.js';
import { STATUS, strictResolve } from './registry.js';
import { drawExpression } from './ink-expressions.js';
import { drawHairBack, drawHairFront } from './ink-hair.js';
import { drawCostumeTorso, resolveCostume } from './costumes.js';
import { drawGarry } from './ink-garry.js';
import { solveIK2Link, drawLimbSegment, drawLeg, drawHandLayered } from './ink-rig.js';

// Distinct jaw/head shapes + nose styles + neck lengths + shoulder/waist builds across all 144 Indian characters
const RAW_CAST = [
  ['C001','Dadi storyteller','elder_stoop',1.54,'broad_elder',2,'Low bun','#b8b4bd','Winter shawl','pallu_hood','none','round_gold','bindi_red','gold_stud','shuffle','Ghar & mohalla','button'],
  ['C002','Nana chess player','elder_stoop',1.68,'square_jaw',3,'Receding','#c7c2c9','Formal waistcoat','none','walrus','wire_rim','none','none','measured','Ghar & mohalla','aquiline'],
  ['C003','Working maa','average',1.62,'oval',2,'Low pony','#2d1e29','Kurta pajama','none','none','none','bindi_red','gold_stud','brisk','Ghar & mohalla','button'],
  ['C004','Papa home cook','stocky',1.74,'pear_cheek',3,'Side part','#352330','Chai apron','none','short_beard','none','none','none','measured','Ghar & mohalla','broad'],
  ['C005','College didi','slim',1.65,'gaunt_angular',1,'High pony','#261a24','College casual','none','none','none','none','hoop','bounce','Ghar & mohalla','button'],
  ['C006','School bhai','child',1.38,'child_round',2,'Spikes','#291d28','Home wear','none','none','none','freckles','none','hurry','Ghar & mohalla','button'],
  ['C007','Toddler','child',0.98,'child_round',0,'Loose curls','#32222d','Home wear','none','none','none','none','none','bounce','Ghar & mohalla','none'],
  ['C008','Retired neighbour','elder_stoop',1.69,'pear_cheek',2,'Side part','#9ea1ab','Cardigan','none','pencil','half_moon','wrinkle_lines','none','shuffle','Ghar & mohalla','long'],
  ['C009','Housing society secretary','broad',1.72,'square_jaw',4,'Slick back','#2f232c','Safari suit','none','handlebar','thick_black','none','none','march','Ghar & mohalla','broad'],
  ['C010','Weekend gardener','average',1.67,'round',4,'Crew cut','#5c5258','Field vest','visor_cap','stubble','none','none','none','measured','Ghar & mohalla','button'],
  ['C011','Newspaper reader','stocky',1.70,'broad_elder',3,'Silver temples','#4b4048','Dhoti shirt','none','pencil','half_moon','none','none','shuffle','Ghar & mohalla','long'],
  ['C012','Visiting cousin','slim',1.63,'oval',1,'Short bob','#352330','Denim jacket','none','none','none','none','gold_stud','brisk','Ghar & mohalla','button'],
  ['C013','Primary schoolgirl','child',1.26,'child_round',2,'Twin braids','#281b26','School uniform','none','none','none','none','none','bounce','School & college','none'],
  ['C014','Primary schoolboy','child',1.28,'child_round',3,'Crew cut','#2b1e29','School uniform','none','none','none','freckles','none','hurry','School & college','none'],
  ['C015','Class monitor','child',1.42,'oval',1,'Centre part','#2d1e29','School uniform','none','none','wire_rim','none','none','march','School & college','button'],
  ['C016','Science teacher','slim',1.64,'gaunt_angular',2,'Low bun','#382934','Lab coat','none','none','thick_black','bindi_black','gold_stud','measured','School & college','aquiline'],
  ['C017','Maths tutor','slim',1.73,'gaunt_angular',4,'Receding','#4a3e46','Kurta pajama','none','pencil','round_gold','tilak','none','measured','School & college','long'],
  ['C018','Principal','stocky',1.66,'square_jaw',3,'Long bob','#b4b0ba','Blazer','none','none','half_moon','wrinkle_lines','gold_stud','march','School & college','aquiline'],
  ['C019','Librarian','slim',1.61,'oval',1,'Braided bun','#665b64','Office sari','none','none','round_gold','bindi_red','gold_stud','measured','School & college','button'],
  ['C020','Lab assistant','average',1.71,'round',4,'Buzz','#2b1f29','Lab coat','none','stubble','safety_goggles','none','none','brisk','School & college','broad'],
  ['C021','Hostel student','athletic',1.76,'gaunt_angular',3,'Fringe','#2a1e28','College casual','none','stubble','none','none','none','swagger','School & college','aquiline'],
  ['C022','College debater','slim',1.69,'oval',2,'Curly crop','#2d2029','Blazer','none','none','thick_black','none','none','brisk','School & college','button'],
  ['C023','Sports coach','broad',1.82,'square_jaw',5,'Flat top','#281c24','Track suit','peaked_cap','handlebar','none','none','none','march','School & college','broad'],
  ['C024','School bus attendant','average',1.60,'pear_cheek',3,'Braided bun','#33242e','Reflective vest','none','none','none','bindi_red','gold_stud','brisk','School & college','button'],
  ['C025','Kirana malik','stocky',1.69,'pear_cheek',3,'Side part','#3b2b35','1980s distributor','none','handlebar','none','none','none','measured','Kirana & bazaar','broad'],
  ['C026','Kirana assistant','slim',1.62,'oval',4,'Curly crop','#2b1e28','Vendor kurta','none','none','none','none','none','hurry','Kirana & bazaar','button'],
  ['C027','Saree shop owner','average',1.61,'pear_cheek',2,'Low bun','#32222c','Handloom sari','none','none','wire_rim','bindi_red','jhumka','measured','Kirana & bazaar','button'],
  ['C028','Sabzi vendor','stocky',1.60,'round',5,'Single braid','#35252f','Vendor kurta','pallu_hood','none','none','bindi_red','hoop','heavy','Kirana & bazaar','broad'],
  ['C029','Fruit seller','average',1.68,'oval',4,'Short coils','#291d27','Retail polo','visor_cap','stubble','none','none','none','brisk','Kirana & bazaar','button'],
  ['C030','Flower vendor','slim',1.58,'oval',4,'Flower braid','#241822','Handloom sari','none','none','none','bindi_red','jhumka','bounce','Kirana & bazaar','button'],
  ['C031','Street bookseller','elder_stoop',1.66,'gaunt_angular',3,'Silver temples','#6b636b','Cardigan','none','short_beard','round_gold','wrinkle_lines','none','shuffle','Kirana & bazaar','long'],
  ['C032','Bargaining customer','average',1.60,'pear_cheek',2,'High bun','#352330','Salwar suit','none','none','none','bindi_red','jhumka','brisk','Kirana & bazaar','button'],
  ['C033','Sachet collector','child',1.46,'child_round',2,'Curly crop','#352330','1980s distributor','none','none','none','freckles','none','bounce','Kirana & bazaar','none'],
  ['C034','Wholesale buyer','broad',1.77,'pear_cheek',4,'Slick back','#2e212a','Formal waistcoat','none','walrus','none','none','none','heavy','Kirana & bazaar','broad'],
  ['C035','Weighing clerk','slim',1.67,'gaunt_angular',3,'Centre part','#3a2b34','1970s shop clerk','none','pencil','thick_black','none','none','measured','Kirana & bazaar','long'],
  ['C036','Bazaar porter','athletic',1.75,'square_jaw',6,'Crew cut','#261a24','Vendor kurta','turban','short_beard','none','none','none','heavy','Kirana & bazaar','broad'],
  ['C037','Chaiwala','average',1.67,'round',4,'Side part','#32232c','Chai apron','none','handlebar','none','none','none','hurry','Food & hospitality','button'],
  ['C038','Idli stall owner','stocky',1.59,'pear_cheek',5,'Flower braid','#251923','Handloom sari','none','none','none','bindi_red','gold_stud','brisk','Food & hospitality','broad'],
  ['C039','Dosa cook','slim',1.70,'oval',5,'Buzz','#2a1e28','Chef whites','gandhi_cap','pencil','none','tilak','none','hurry','Food & hospitality','long'],
  ['C040','Dhaba chef','broad',1.79,'pear_cheek',4,'Curly crop','#2d202a','Chai apron','turban','full_beard','none','none','none','heavy','Food & hospitality','broad'],
  ['C041','Tiffin carrier','athletic',1.71,'gaunt_angular',4,'Buzz','#2e222b','Dhoti shirt','gandhi_cap','handlebar','none','none','none','hurry','Food & hospitality','aquiline'],
  ['C042','Mithai maker','stout',1.72,'pear_cheek',2,'Receding','#4a3b44','Chai apron','none','walrus','none','tilak','none','measured','Food & hospitality','broad'],
  ['C043','Bakery owner','average',1.63,'oval',2,'Messy bun','#3c2934','Café apron','none','none','none','none','gold_stud','brisk','Food & hospitality','button'],
  ['C044','Café barista','slim',1.66,'gaunt_angular',1,'Top knot','#2b1e28','Café apron','none','goatee','thick_black','none','none','bounce','Food & hospitality','button'],
  ['C045','Restaurant server','slim',1.72,'oval',2,'Slick back','#291c26','Waiter vest','none','none','none','none','none','brisk','Food & hospitality','aquiline'],
  ['C046','Hotel receptionist','slim',1.65,'oval',1,'Layered waves','#2f212b','Blazer','none','none','none','none','gold_stud','measured','Food & hospitality','button'],
  ['C047','Wedding caterer','stocky',1.74,'square_jaw',3,'Side part','#352330','Wedding sherwani','turban','handlebar','none','none','none','march','Food & hospitality','broad'],
  ['C048','Canteen cashier','average',1.64,'round',3,'Fringe','#2f232c','Retail polo','none','stubble','wire_rim','none','none','measured','Food & hospitality','button'],
  ['C049','Auto driver','average',1.69,'square_jaw',4,'Side part','#2c1f29','Auto khaki','none','handlebar','none','none','none','swagger','Transport & travel','aquiline'],
  ['C050','Bus conductor','slim',1.71,'gaunt_angular',4,'Crew cut','#362932','Conductor uniform','peaked_cap','pencil','none','none','none','brisk','Transport & travel','long'],
  ['C051','City bus driver','broad',1.78,'square_jaw',5,'Buzz','#3c3138','Auto khaki','peaked_cap','walrus','aviator','none','none','heavy','Transport & travel','broad'],
  ['C052','Metro commuter','slim',1.68,'oval',2,'High fade','#261b25','Business suit','none','none','wire_rim','none','none','hurry','Transport & travel','button'],
  ['C053','Cycle courier','athletic',1.73,'gaunt_angular',4,'Crew cut','#2b1e28','Delivery jacket','helmet','stubble','none','none','none','hurry','Transport & travel','aquiline'],
  ['C054','Railway porter','athletic',1.72,'square_jaw',6,'Buzz','#261a24','Delivery jacket','turban','handlebar','none','none','none','heavy','Transport & travel','broad'],
  ['C055','Train passenger','stocky',1.67,'pear_cheek',3,'Centre part','#382934','Kurta pajama','none','none','round_gold','none','none','shuffle','Transport & travel','button'],
  ['C056','Platform vendor','slim',1.66,'gaunt_angular',5,'Short coils','#2b1e28','Vendor kurta','none','stubble','none','none','none','hurry','Transport & travel','long'],
  ['C057','Taxi driver','stocky',1.73,'pear_cheek',4,'Receding','#4a3e46','Auto khaki','peaked_cap','full_beard','thick_black','none','none','measured','Transport & travel','broad'],
  ['C058','Truck driver','broad',1.81,'square_jaw',5,'Curly crop','#2d202a','Denim jacket','turban','full_beard','none','none','none','heavy','Transport & travel','broad'],
  ['C059','Station master','stocky',1.75,'square_jaw',3,'Silver temples','#473d44','Postal uniform','peaked_cap','walrus','wire_rim','none','none','march','Transport & travel','aquiline'],
  ['C060','Tourist guide','slim',1.67,'oval',2,'Loose curls','#35242f','Field vest','visor_cap','goatee','aviator','none','none','bounce','Transport & travel','button'],
  ['C061','Paddy farmer','average',1.66,'gaunt_angular',6,'Crew cut','#2c2028','Dhoti shirt','none','handlebar','none','none','none','heavy','Gaon & agriculture','long'],
  ['C062','Cotton grower','average',1.68,'oval',5,'Buzz','#35262e','Weaver cotton','turban','short_beard','none','none','none','measured','Gaon & agriculture','aquiline'],
  ['C063','Dairy farmer','stocky',1.60,'round',4,'Single braid','#291d26','Handloom sari','none','none','none','bindi_red','hoop','brisk','Gaon & agriculture','button'],
  ['C064','Farm worker','athletic',1.70,'square_jaw',6,'Short coils','#281b25','Dhoti shirt','visor_cap','stubble','none','none','none','heavy','Gaon & agriculture','broad'],
  ['C065','Tractor driver','broad',1.77,'square_jaw',5,'Side part','#32232c','Denim jacket','turban','handlebar','none','none','none','swagger','Gaon & agriculture','broad'],
  ['C066','Fisherwoman','athletic',1.61,'oval',6,'Low bun','#251822','Handloom sari','none','none','none','bindi_red','hoop','brisk','Gaon & agriculture','button'],
  ['C067','Beekeeper','average',1.69,'oval',3,'Crew cut','#352330','Monsoon coat','visor_cap','none','safety_goggles','none','none','measured','Gaon & agriculture','button'],
  ['C068','Village postmaster','elder_stoop',1.65,'pear_cheek',3,'Silver temples','#6b636b','Postal uniform','peaked_cap','pencil','half_moon','none','none','shuffle','Gaon & agriculture','long'],
  ['C069','Panchayat member','broad',1.73,'pear_cheek',4,'Slick back','#4f434a','Formal waistcoat','gandhi_cap','walrus','round_gold','tilak','none','march','Gaon & agriculture','broad'],
  ['C070','Rural teacher','slim',1.61,'oval',3,'Single braid','#2d1e29','School teacher suit','none','none','wire_rim','bindi_black','gold_stud','measured','Gaon & agriculture','button'],
  ['C071','Pottery seller','stocky',1.65,'round',5,'Receding','#4a3c44','Weaver cotton','none','short_beard','none','none','none','measured','Gaon & agriculture','broad'],
  ['C072','Handloom weaver','elder_stoop',1.62,'gaunt_angular',4,'Low bun','#9c99a3','Weaver cotton','none','none','round_gold','wrinkle_lines','none','shuffle','Gaon & agriculture','long'],
  ['C073','Young founder','slim',1.75,'oval',2,'Curly crop','#2d202a','College casual','none','stubble','thick_black','none','none','brisk','Office & business','aquiline'],
  ['C074','Factory owner','stout',1.76,'pear_cheek',3,'Receding','#4a3e46','Safari suit','none','handlebar','round_gold','none','none','heavy','Office & business','broad'],
  ['C075','Sales rep','slim',1.72,'gaunt_angular',2,'Quiff','#2b1e28','Business suit','none','none','none','none','none','brisk','Office & business','aquiline'],
  ['C076','Bank manager','stocky',1.74,'square_jaw',3,'Silver temples','#473d44','Business suit','none','pencil','wire_rim','none','none','march','Office & business','long'],
  ['C077','Accountant','slim',1.66,'gaunt_angular',2,'Centre part','#3a2b34','Formal waistcoat','none','pencil','half_moon','none','none','measured','Office & business','long'],
  ['C078','Office intern','slim',1.70,'oval',1,'Fringe','#2d2029','Retail polo','none','none','thick_black','none','none','hurry','Office & business','button'],
  ['C079','HR lead','slim',1.64,'oval',1,'Long bob','#2c1f29','Blazer','none','none','none','bindi_black','gold_stud','brisk','Office & business','button'],
  ['C080','Software developer','average',1.74,'round',2,'Loose curls','#2b1f29','College casual','none','stubble','thick_black','none','none','shuffle','Office & business','button'],
  ['C081','Receptionist','slim',1.63,'oval',2,'High bun','#2d1e29','Blazer','none','none','none','none','gold_stud','measured','Office & business','button'],
  ['C082','Courier coordinator','average',1.71,'square_jaw',4,'Crew cut','#352330','Delivery jacket','peaked_cap','goatee','none','none','none','hurry','Office & business','broad'],
  ['C083','Investor','broad',1.78,'square_jaw',2,'Slick back','#7c7680','Business suit','none','none','round_gold','none','none','measured','Office & business','aquiline'],
  ['C084','Customer support agent','average',1.65,'oval',3,'High fade','#2a1e28','Retail polo','none','none','wire_rim','none','none','bounce','Office & business','button'],
  ['C085','Family doctor','average',1.73,'oval',2,'Side part','#4a3d45','Lab coat','none','pencil','round_gold','none','none','measured','Health & science','aquiline'],
  ['C086','Staff nurse','slim',1.62,'oval',2,'Braided bun','#2b1e28','Scrubs','none','none','none','bindi_black','gold_stud','brisk','Health & science','button'],
  ['C087','Pharmacist','average',1.68,'square_jaw',3,'Centre part','#3c3139','Lab coat','none','none','half_moon','none','none','measured','Health & science','long'],
  ['C088','Paramedic','athletic',1.75,'square_jaw',4,'High fade','#291c26','Reflective vest','none','stubble','none','none','none','hurry','Health & science','broad'],
  ['C089','Dentist','slim',1.64,'oval',1,'Low pony','#2d1e29','Scrubs','none','none','safety_goggles','none','gold_stud','measured','Health & science','button'],
  ['C090','Surgeon','athletic',1.77,'gaunt_angular',3,'Buzz','#2d1e29','Scrubs','gandhi_cap','none','wire_rim','none','none','march','Health & science','aquiline'],
  ['C091','Hospital patient','elder_stoop',1.63,'broad_elder',2,'Receding','#9c98a3','Patient gown','none','none','none','wrinkle_lines','none','shuffle','Health & science','long'],
  ['C092','Hospital attendant','average',1.61,'round',4,'Low bun','#352330','Winter shawl','none','none','none','bindi_red','gold_stud','measured','Health & science','button'],
  ['C093','Lab scientist','slim',1.68,'oval',2,'Shoulder curls','#2d202a','Lab coat','none','none','safety_goggles','none','none','brisk','Health & science','aquiline'],
  ['C094','Field researcher','athletic',1.71,'gaunt_angular',3,'Side pony','#352330','Field research gear','visor_cap','none','none','none','none','brisk','Health & science','button'],
  ['C095','Astronomer','slim',1.66,'oval',1,'Layered waves','#2e202b','Cardigan','none','none','round_gold','none','gold_stud','measured','Health & science','aquiline'],
  ['C096','Space traveller','athletic',1.76,'square_jaw',3,'Crew cut','#2b1e28','Space suit','helmet','none','none','none','none','march','Health & science','broad'],
  ['C097','Electrician','slim',1.71,'gaunt_angular',4,'Buzz','#2c1f29','Construction vest','hard_hat','stubble','safety_goggles','none','none','brisk','Trades & industry','aquiline'],
  ['C098','Plumber','stocky',1.72,'pear_cheek',4,'Crew cut','#352330','Mechanic coverall','none','handlebar','none','none','none','heavy','Trades & industry','broad'],
  ['C099','Carpenter','athletic',1.74,'square_jaw',4,'Side part','#3a2b34','Workshop apron','none','short_beard','none','none','none','measured','Trades & industry','broad'],
  ['C100','Cycle mechanic','slim',1.67,'gaunt_angular',5,'Curly crop','#291d27','Mechanic coverall','peaked_cap','stubble','none','none','none','hurry','Trades & industry','button'],
  ['C101','Tailor','elder_stoop',1.65,'broad_elder',3,'Silver temples','#6b636b','Kurta pajama','none','pencil','half_moon','none','none','shuffle','Trades & industry','long'],
  ['C102','Construction supervisor','broad',1.78,'square_jaw',4,'Flat top','#2b1e28','Construction vest','hard_hat','walrus','none','none','none','march','Trades & industry','broad'],
  ['C103','Factory operator','average',1.69,'round',4,'Buzz','#2c2028','Factory uniform','gandhi_cap','none','safety_goggles','none','none','measured','Trades & industry','button'],
  ['C104','Packaging worker','slim',1.62,'oval',4,'Low pony','#2d1e29','Factory uniform','none','none','none','bindi_red','none','hurry','Trades & industry','button'],
  ['C105','Warehouse picker','athletic',1.74,'square_jaw',5,'High fade','#261a24','Reflective vest','none','stubble','none','none','none','hurry','Trades & industry','broad'],
  ['C106','Auto mechanic','stocky',1.73,'square_jaw',5,'Buzz','#291c26','Mechanic coverall','turban','full_beard','none','none','none','heavy','Trades & industry','broad'],
  ['C107','Painter','slim',1.68,'oval',4,'Messy bun','#3c2e38','Workshop apron','gandhi_cap','goatee','none','none','none','bounce','Trades & industry','button'],
  ['C108','Repair technician','average',1.70,'gaunt_angular',3,'Short coils','#2d202a','Field vest','none','stubble','thick_black','none','none','brisk','Trades & industry','long'],
  ['C109','Traffic officer','athletic',1.79,'square_jaw',4,'Buzz','#2b1e28','Reflective vest','peaked_cap','handlebar','aviator','none','none','march','Public services','broad'],
  ['C110','Constable','broad',1.78,'square_jaw',4,'Crew cut','#2b1e28','Auto khaki','peaked_cap','walrus','none','none','none','march','Public services','broad'],
  ['C111','Firefighter','broad',1.82,'square_jaw',5,'Buzz','#291c26','Fire coat','hard_hat','short_beard','none','none','none','heavy','Public services','broad'],
  ['C112','Postal carrier','average',1.69,'oval',3,'Side part','#3b2d36','Postal uniform','peaked_cap','pencil','none','none','none','brisk','Public services','long'],
  ['C113','Sanitation worker','athletic',1.66,'oval',5,'Low bun','#291c26','Reflective vest','none','none','none','bindi_red','hoop','brisk','Public services','button'],
  ['C114','Court clerk','elder_stoop',1.68,'gaunt_angular',3,'Receding','#756e75','1970s shop clerk','none','pencil','half_moon','wrinkle_lines','none','shuffle','Public services','long'],
  ['C115','Lawyer','slim',1.74,'gaunt_angular',2,'Slick back','#2c1f29','Lawyer bands','none','none','wire_rim','none','none','march','Public services','aquiline'],
  ['C116','Judge','stout',1.72,'broad_elder',3,'Silver temples','#c4c2cc','Judge robe','none','walrus','round_gold','wrinkle_lines','none','measured','Public services','broad'],
  ['C117','Election officer','average',1.64,'oval',2,'Short bob','#352330','School teacher suit','none','none','thick_black','bindi_black','gold_stud','measured','Public services','button'],
  ['C118','Municipal engineer','stocky',1.75,'square_jaw',3,'Side part','#352330','Construction vest','hard_hat','short_beard','wire_rim','none','none','march','Public services','broad'],
  ['C119','Forest ranger','athletic',1.76,'gaunt_angular',4,'High fade','#2b1e28','Forest uniform','visor_cap','short_beard','none','none','none','march','Public services','aquiline'],
  ['C120','Rescue volunteer','athletic',1.73,'oval',3,'High pony','#2d1e29','Delivery jacket','none','none','none','none','none','hurry','Public services','button'],
  ['C121','Field reporter','slim',1.64,'oval',2,'Long bob','#2c1f29','News vest','none','none','none','none','gold_stud','brisk','Media & sport','button'],
  ['C122','Camera operator','broad',1.78,'square_jaw',3,'Quiff','#2b1e28','Field vest','peaked_cap','goatee','none','none','none','heavy','Media & sport','broad'],
  ['C123','Photojournalist','average',1.69,'gaunt_angular',3,'Messy bun','#352330','News vest','none','stubble','none','none','none','hurry','Media & sport','aquiline'],
  ['C124','Radio host','average',1.70,'round',2,'Loose curls','#2d202a','Denim jacket','none','none','thick_black','none','none','bounce','Media & sport','button'],
  ['C125','Film director','stocky',1.74,'pear_cheek',3,'Top knot','#3b2d36','Blazer','peaked_cap','full_beard','thick_black','none','none','swagger','Media & sport','broad'],
  ['C126','Theatre actor','slim',1.75,'gaunt_angular',2,'Slick back','#2b1e28','Stage costume','none','handlebar','none','tilak','none','swagger','Media & sport','aquiline'],
  ['C127','Cricket batter','athletic',1.77,'square_jaw',3,'Crew cut','#2b1e28','Cricket whites','helmet','none','none','none','none','march','Media & sport','aquiline'],
  ['C128','Wicket keeper','athletic',1.71,'oval',3,'High fade','#291c26','Cricket whites','none','stubble','none','none','none','bounce','Media & sport','button'],
  ['C129','Football player','athletic',1.74,'gaunt_angular',4,'Spikes','#2a1e28','Football kit','none','none','none','none','none','hurry','Media & sport','aquiline'],
  ['C130','Kabaddi player','broad',1.80,'square_jaw',5,'Buzz','#261a24','Kabaddi kit','none','handlebar','none','none','none','heavy','Media & sport','broad'],
  ['C131','Sprinter','slim',1.73,'gaunt_angular',4,'High pony','#281b26','Track suit','none','none','none','none','none','hurry','Media & sport','button'],
  ['C132','Street musician','slim',1.68,'oval',3,'Shoulder curls','#352330','Kurta pajama','none','goatee','round_gold','none','hoop','bounce','Media & sport','long'],
  ['C133','Ancient merchant','stocky',1.70,'pear_cheek',4,'Slick back','#352330','Merchant wrap','turban','full_beard','none','tilak','gold_stud','measured','Period & folklore','broad'],
  ['C134','Royal adviser','slim',1.74,'gaunt_angular',3,'Silver temples','#6b636b','Court dress','turban','walrus','none','tilak','gold_stud','measured','Period & folklore','aquiline'],
  ['C135','Palace messenger','athletic',1.71,'oval',4,'Top knot','#2b1e28','Travel cloak','none','stubble','none','none','none','hurry','Period & folklore','button'],
  ['C136','Court poet','slim',1.69,'oval',3,'Long straight','#32232c','Regal robes','none','goatee','none','tilak','none','measured','Period & folklore','long'],
  ['C137','Queen','slim',1.64,'oval',1,'Braided bun','#241822','Festival lehenga','none','none','none','bindi_red','jhumka','measured','Period & folklore','aquiline'],
  ['C138','King','broad',1.81,'square_jaw',3,'Long straight','#2f212b','Regal robes','turban','handlebar','none','tilak','gold_stud','march','Period & folklore','broad'],
  ['C139','Travelling scholar','elder_stoop',1.67,'gaunt_angular',3,'Top knot','#8d8894','Merchant wrap','none','full_beard','none','tilak','none','shuffle','Period & folklore','long'],
  ['C140','Village storyteller','stocky',1.66,'round',4,'Curly crop','#4a3c44','Weaver cotton','turban','handlebar','none','tilak','hoop','bounce','Period & folklore','broad'],
  ['C141','Silent film projectionist','slim',1.70,'gaunt_angular',3,'Centre part','#352330','1940s printer','none','pencil','round_gold','none','none','measured','Period & folklore','long'],
  ['C142','1940s printer','average',1.68,'square_jaw',3,'Side part','#352330','1940s printer','gandhi_cap','pencil','wire_rim','none','none','brisk','Period & folklore','button'],
  ['C143','1970s shop clerk','slim',1.67,'oval',3,'Side part','#2e202b','1970s shop clerk','none','pencil','thick_black','none','none','measured','Period & folklore','long'],
  ['C144','1980s distributor','average',1.73,'square_jaw',2,'Quiff','#2b1e28','1980s distributor','none','handlebar','aviator','none','none','swagger','Period & folklore','aquiline'],
];

const BUILD_DIM = {
  child:       { torsoW: 0.84, legThick: 3.4, armThick: 3.4, headScale: 1.08, hipY: -36, shoulderY: -30, neck: 3, armSeg: 18 },
  slim:        { torsoW: 0.88, legThick: 3.6, armThick: 3.5, headScale: 0.96, hipY: -47, shoulderY: -40, neck: 7, armSeg: 22 },
  average:     { torsoW: 1.00, legThick: 4.1, armThick: 3.9, headScale: 1.00, hipY: -44, shoulderY: -39, neck: 5, armSeg: 22 },
  stocky:      { torsoW: 1.18, legThick: 4.6, armThick: 4.4, headScale: 1.02, hipY: -42, shoulderY: -38, neck: 3, armSeg: 22 },
  broad:       { torsoW: 1.28, legThick: 4.9, armThick: 4.7, headScale: 0.98, hipY: -46, shoulderY: -42, neck: 4, armSeg: 24 },
  elder_stoop: { torsoW: 0.95, legThick: 3.5, armThick: 3.4, headScale: 1.00, hipY: -39, shoulderY: -35, neck: 4, armSeg: 21, stoop: 0.16 },
  athletic:    { torsoW: 1.10, legThick: 4.4, armThick: 4.3, headScale: 0.94, hipY: -48, shoulderY: -42, neck: 6, armSeg: 23 },
  stout:       { torsoW: 1.32, legThick: 5.0, armThick: 4.6, headScale: 1.04, hipY: -40, shoulderY: -37, neck: 2, armSeg: 22 },
};

const JAW_PATH = {
  child_round:   (rx, ry) => `M${-rx} 0 Q${-rx} ${-ry} 0 ${-ry} Q${rx} ${-ry} ${rx} 0 Q${rx} ${ry} 0 ${ry} Q${-rx} ${ry} ${-rx} 0 Z`,
  round:         (rx, ry) => `M${-rx} 0 Q${-rx} ${-ry} 0 ${-ry} Q${rx} ${-ry} ${rx} 0 Q${rx} ${ry} 0 ${ry} Q${-rx} ${ry} ${-rx} 0 Z`,
  oval:          (rx, ry) => `M${-rx * 0.92} -4 Q${-rx * 0.92} ${-ry * 1.06} 0 ${-ry * 1.06} Q${rx * 0.92} ${-ry * 1.06} ${rx * 0.92} -4 Q${rx * 0.85} ${ry * 1.05} 0 ${ry * 1.05} Q${-rx * 0.85} ${ry * 1.05} ${-rx * 0.92} -4 Z`,
  square_jaw:    (rx, ry) => `M${-rx} -6 Q${-rx} ${-ry} 0 ${-ry} Q${rx} ${-ry} ${rx} -6 L${rx * 0.96} ${ry * 0.68} Q${rx * 0.85} ${ry} 0 ${ry} Q${-rx * 0.85} ${ry} ${-rx * 0.96} ${ry * 0.68} Z`,
  pear_cheek:    (rx, ry) => `M${-rx * 0.86} -8 Q${-rx * 0.86} ${-ry} 0 ${-ry} Q${rx * 0.86} ${-ry} ${rx * 0.86} -8 Q${rx * 1.12} ${ry * 0.6} ${rx * 0.6} ${ry} Q0 ${ry * 1.06} ${-rx * 0.6} ${ry} Q${-rx * 1.12} ${ry * 0.6} ${-rx * 0.86} -8 Z`,
  gaunt_angular: (rx, ry) => `M${-rx * 0.88} -6 Q${-rx * 0.88} ${-ry * 1.05} 0 ${-ry * 1.05} Q${rx * 0.88} ${-ry * 1.05} ${rx * 0.88} -6 L${rx * 0.68} ${ry * 0.72} Q0 ${ry * 1.12} ${-rx * 0.68} ${ry * 0.72} Z`,
  broad_elder:   (rx, ry) => `M${-rx * 0.98} -4 Q${-rx * 0.98} ${-ry} 0 ${-ry} Q${rx * 0.98} ${-ry} ${rx * 0.98} -4 Q${rx * 1.04} ${ry * 0.82} 0 ${ry * 0.96} Q${-rx * 1.04} ${ry * 0.82} ${-rx * 0.98} -4 Z`,
};

const HEAD_SIZE = {
  child_round:   [30, 29],
  round:         [31, 30],
  oval:          [28, 32],
  square_jaw:    [30, 30],
  pear_cheek:    [31, 31],
  gaunt_angular: [27, 32],
  broad_elder:   [32, 30],
};

export const CHARACTERS = RAW_CAST.map((r) => ({
  id: r[0], name: r[1], build: r[2], height: r[3], headShape: r[4],
  skinTone: r[5], hair: r[6], hairColor: r[7], costume: r[8], headgear: r[9],
  facialHair: r[10], glasses: r[11], mark: r[12], earring: r[13], gait: r[14],
  group: r[15], nose: r[16] || 'button', status: STATUS.IMPLEMENTED,
}));

export const GARRY_SPEC = {
  id: 'GARRY', name: 'Garry (Deadpan Capybara)', build: 'stocky', height: 1.48,
  headShape: 'capybara', skinTone: 6, hair: 'Bald', hairColor: '#8c583a',
  costume: 'Home wear', headgear: 'none', facialHair: 'none', glasses: 'round_gold',
  mark: 'none', earring: 'none', gait: 'measured', group: 'Mascot',
  status: STATUS.IMPLEMENTED,
};

const BY_ID = new Map();
for (const ch of CHARACTERS) {
  BY_ID.set(ch.id.toLowerCase(), ch);
  BY_ID.set(ch.name.toLowerCase(), ch);
}
BY_ID.set('garry', GARRY_SPEC);

export function resolveCharacter(key = 'C033') {
  return strictResolve(BY_ID, key, 'character');
}

function drawNose(c, nose, shadowCol) {
  if (!nose || nose === 'none') return;
  if (nose === 'button') {
    quadSeg(c, 5, 2, 8.5, 4, 5, 6, 1.4, shadowCol);
  } else if (nose === 'aquiline') {
    path2d(c, 'M5 -1 L11 5 Q8 7 4 6', null, 1.5, INK);
  } else if (nose === 'broad') {
    path2d(c, 'M2 4 Q6 8 10 4', shadowCol, 1.4, INK);
  } else if (nose === 'long') {
    path2d(c, 'M6 -2 L8 6 Q6 8 3 6', null, 1.45, INK);
  }
}

function drawFacialHair(c, kind, col) {
  if (!kind || kind === 'none') return;
  if (kind === 'pencil') {
    quadSeg(c, 5, 8, -1, 6, -6, 10, 1.8, col);
    quadSeg(c, 5, 8, 11, 6, 16, 10, 1.8, col);
  } else if (kind === 'handlebar') {
    path2d(c, 'M6 8 Q-2 4 -10 11 Q-6 15 6 10 Q15 16 21 10 Q14 5 6 8 Z', col, 1.0);
  } else if (kind === 'walrus') {
    path2d(c, 'M6 7 Q-6 5 -12 16 Q-2 18 6 13 Q14 18 22 15 Q17 5 6 7 Z', col, 1.1);
  } else if (kind === 'short_beard') {
    path2d(c, 'M-22 8 Q-12 29 8 29 Q24 27 28 8 Q18 19 6 18 Q-8 19 -22 8 Z', col, 1.3);
  } else if (kind === 'full_beard') {
    path2d(c, 'M-24 6 Q-18 35 6 36 Q26 33 29 6 Q18 17 6 17 Q-8 18 -24 6 Z', col, 1.4);
  } else if (kind === 'goatee') {
    path2d(c, 'M0 16 Q6 28 13 16 Q7 20 0 16 Z', col, 1.0);
  } else if (kind === 'stubble') {
    for (let i = -3; i <= 4; i++) oval(c, 4 + i * 4.5, 20 + Math.abs(i), 0.7, 0.7, '#3b2c3566');
  }
}

function drawGlasses(c, kind) {
  if (!kind || kind === 'none') return;
  const col = kind === 'round_gold' ? '#d4a038' : (kind === 'thick_black' ? '#241b29' : '#4a5568');
  const lw = kind === 'thick_black' ? 2.1 : 1.35;
  for (const x of [-5, 15]) {
    if (kind === 'aviator' || kind === 'safety_goggles') {
      rrect(c, x - 8, -7.5, 16, 13, 4, kind === 'safety_goggles' ? '#a5ecff44' : '#33282022', lw, col);
    } else if (kind === 'half_moon') {
      path2d(c, `M${x - 7.5} -1 L${x + 7.5} -1 Q${x + 7} 7 ${x} 7 Q${x - 7} 7 ${x - 7.5} -1 Z`, '#ffffff18', lw, col);
    } else {
      oval(c, x, -1, 8, 7, '#ffffff14', lw, 0, col);
    }
  }
  seg(c, 3, -2, 7, -2, lw * 0.85, col);
}

export function drawHumanHead(c, spec, opts = {}) {
  const { turn = 1, lookX = 0, lookY = 0, expr = 'Neutral', blink = false, talk = 0, backView = false } = opts;
  const skin={base:'#fffdf8',shadow:'#dfddea',blush:'#ed9195'};
  const [rx0,ry0]=HEAD_SIZE[spec.headShape] || [30,30];
  const rx=30+(rx0-30)*.5,ry=30+(ry0-30)*.4;
  c.save();
  c.scale(turn,1);
  drawHairBack(c,{hair:spec.hair,color:spec.hairColor,headgear:spec.headgear});
  const wash=c.createRadialGradient(-7,-12,1,2,-3,34);
  wash.addColorStop(0,'#fffefc');wash.addColorStop(.73,'#fcfbff');wash.addColorStop(1,'#e0dfea');
  oval(c,0,0,rx,ry,wash,1.85);
  path2d(c,'M-27 4 Q-20 23 10 26 Q-21 30 -27 4Z','#c9cbe56b');
  if (!backView) {
    if (spec.earring === 'jhumka') {
      oval(c, -rx + 1, 7, 3, 4.2, '#f9be34', 1.0);
      path2d(c, `M${-rx - 2} 11 L${-rx + 4} 11 L${-rx + 6} 16 L${-rx - 4} 16 Z`, '#ffd761', 0.9);
    } else if (spec.earring === 'gold_stud') {
      oval(c, -rx + 1, 5, 2.2, 2.2, '#f9be34', 0.8);
    } else if (spec.earring === 'hoop') {
      oval(c, -rx + 1, 8, 4.2, 5.2, null, 1.3, 0, '#f9be34');
    }

    drawExpression(c, { expr, lookX, lookY, blink, talk, blushColor: skin.blush + '88' });
    

    if (spec.mark === 'bindi_red') oval(c, 5, -10, 1.8, 1.9, '#cf3734');
    else if (spec.mark === 'bindi_black') oval(c, 5, -10, 1.5, 1.5, INK);
    else if (spec.mark === 'tilak') rrect(c, 3.8, -17, 2.6, 8, 1, '#e64c2e', 0.5);
    else if (spec.mark === 'freckles') {
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) oval(c, 4 + s * (15 + j * 2), 5 + j % 2, 0.55, 0.55, '#9d6555');
    } else if (spec.mark === 'wrinkle_lines') {
      seg(c, -4, -19, 14, -19, 0.9, skin.shadow);
    }

    drawFacialHair(c, spec.facialHair, spec.hairColor);
    drawGlasses(c, spec.glasses);
  }

  drawHairFront(c, { hair: spec.hair, color: spec.hairColor, headgear: spec.headgear });
  c.restore();
}

export function drawActor(c, charId, t, opt = {}) {
  const spec = typeof charId === 'string' ? resolveCharacter(charId) : charId;
  if (spec.id === 'GARRY') return drawGarry(c, t, opt);

  const dim = BUILD_DIM[spec.build] || BUILD_DIM.average;
  const skin = {base:'#fdfbff',shadow:'#c2bbc9'};
  const costumeId = opt.costume || spec.costume;
  const costSpec = resolveCostume(costumeId).params;

  const {
    bend = 0,
    turn = 1,
    feet = [0, 0],
    lift = [0, 0],
    footAngles = [0, 0],
    l = [-21, -18],
    r = [23, -18],
    lPose = 'Relaxed',
    rPose = 'Relaxed',
    lWrist = 0,
    rWrist = 0,
    tilt = 0,
    headTilt = 0,
    expr = 'Neutral',
    look = [0, 0],
    talk = 0,
    backView = false,
    heldL = null,
    heldR = null,
    gripPressure = 1,
    hipBob = 0,
    pelvisShift = 0,
    idSeed = 0,
  } = opt;

  const hip = dim.hipY + bend * 20 - hipBob;
  const rot = (dim.stoop || 0) + tilt + bend * 0.56;
  const X = Math.sin(rot), Y = Math.cos(rot);
  const bone = (x, y) => [pelvisShift + x * Y - y * X, hip + x * X + y * Y];
  const shL = bone(opt.sideProfile ? 5.5 : -14 * dim.torsoW, dim.shoulderY);
  const shR = bone(14 * dim.torsoW, dim.shoulderY);
  const L1 = dim.armSeg, L2 = dim.armSeg * 0.95;

  const lookX = Array.isArray(look) ? look[0] : look;
  const lookY = Array.isArray(look) ? look[1] : 0;
  const blink = (t * 1.35 + (idSeed || Number(spec.id.slice(1))*.317)) % 4.1 < 0.095;

  c.save();
  c.scale(turn, 1);

  // Legs with heel-strike / toe-off angle
  const legSpread = 8 * dim.torsoW;
  drawLeg(c, pelvisShift - legSpread, hip, feet[0] - legSpread - 2, lift[0], {
    shoe: costSpec.shoe, pants: costSpec.pants, thick: dim.legThick, footAngle: footAngles[0],
  });
  drawLeg(c, pelvisShift + legSpread, hip, feet[1] + legSpread + 2, lift[1], {
    shoe: costSpec.shoe, pants: costSpec.pants, thick: dim.legThick, footAngle: footAngles[1],
  });

  // Far arm (elbow pole points down/back cleanly)
  const ikL = solveIK2Link(shL, l, L1, L2, -1);
  drawLimbSegment(c, shL, ikL.elbow, ikL.hand, costSpec.base, skin.base, costSpec.sleeve, dim.armThick + 1.4, dim.armThick);
  const handLInfo = drawHandLayered(c, {
    x: ikL.hand[0], y: ikL.hand[1], pose: lPose, wristAngle: lWrist,
    skin: skin.base, skinShadow: skin.shadow, held: heldL, gripPressure,
  });

  // Torso + Neck + Head
  c.save();
  c.translate(pelvisShift, hip);
  c.rotate(rot);
  drawCostumeTorso(c, costumeId, { torsoW: dim.torsoW*.92 });
  // Neck column connecting torso to head
  rrect(c, -4.5, dim.shoulderY - 12 - dim.neck, 9, 6 + dim.neck, 3, skin.shadow, 1.3);
  c.translate(0, dim.shoulderY - 34 - dim.neck);
  c.rotate(-rot * 0.55 + headTilt);
  c.scale(dim.headScale*.92,dim.headScale*.92);
  drawHumanHead(c, spec, { lookX, lookY, expr, blink, talk, backView });
  c.restore();

  // Near arm
  const ikR = solveIK2Link(shR, r, L1, L2, 1);
  drawLimbSegment(c, shR, ikR.elbow, ikR.hand, costSpec.base, skin.base, costSpec.sleeve, dim.armThick + 1.4, dim.armThick);
  const handRInfo = drawHandLayered(c, {
    x: ikR.hand[0], y: ikR.hand[1], pose: rPose, wristAngle: rWrist,
    skin: skin.base, skinShadow: skin.shadow, held: heldR, gripPressure,
  });

  c.restore();

  return {
    shL, shR,
    elbowL: ikL.elbow, elbowR: ikR.elbow,
    handL: ikL.hand, handR: ikR.hand,
    palmL: handLInfo.palm, palmR: handRInfo.palm,
    thumbR: handRInfo.thumbTip, indexR: handRInfo.indexTip,
    footL: [feet[0] - legSpread - 2, -lift[0]],
    footR: [feet[1] + legSpread + 2, -lift[1]],
    height: spec.height,
  };
}
