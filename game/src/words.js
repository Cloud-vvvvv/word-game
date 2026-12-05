// The word list the game checks guesses against: common English words of
// 3, 4 and 5 letters. Only words on this list count; the list is wide on
// purpose, so a real word a player finds is almost always in it.

// Letters weighted by how often they appear in English words, used when a
// fresh letter drops onto the board.
const LETTER_BAG =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

export function randomLetter(random) {
  return LETTER_BAG[Math.floor(random() * LETTER_BAG.length)];
}

export const WORDS = new Set(
  (
    'act add age ago aid aim air all and ant ape apt arc are arm art ash ask ate ' +
    'bad bag ban bar bat bay bed bee beg bet bid big bin bit bow box boy bud bug bun bus but buy bye ' +
    'cab can cap car cat cod cog cop cow coy cry cub cue cup cut ' +
    'dam day den dew did die dig dim dip dog dot dry due dug ' +
    'ear eat eel egg ego elf elm end era eve eye ' +
    'fan far fat fee few fig fin fir fit fix fly fog for fox fun fur ' +
    'gag gap gas gem get gig gin got gum gun gut guy gym ' +
    'ham has hat hay hen her hey hid him hip his hit hog hop hot how hub hue hug hut ' +
    'ice ill ink inn ion its ' +
    'jam jar jaw jet job joy jug jut ' +
    'keg ken key kid kin kit ' +
    'lab lad lag lam lap law lay leg let lid lie lip lit log lot low ' +
    'mad man map mat may men met mix mob mom mud mug ' +
    'nap net new nil nod nor not now nut ' +
    'oak oar oat odd off oil old one opt orb ore our out owl own ' +
    'pad pal pan par pat pay pea pen per pet pie pig pin pit ply pod pop pot pro pry pub pun pup put ' +
    'rag ram ran rap rat raw ray red rib rid rig rim rip rob rod rot row rub rug rum run rut ' +
    'sad sap sat saw say sea see set sew she shy sin sip sir sit six ski sky sly sob sod son sow soy spa spy sub sum sun ' +
    'tab tag tan tap tar tea ten the tie tin tip toe ton top tot tow toy try tub tug two ' +
    'use van vat vet via vow ' +
    'war was wax way web wed wet who why win wit won ' +
    'yak yam yap yaw yep yes yet you ' +
    'zip zoo ' +
    // 4 letters
    'able acid acre aged also area army aunt auto away ' +
    'baby back bake ball band bank bare bark barn base bath beam bean bear beat beef been beer bell belt bend bent best beta bill bind bird bite blow blue boat body boil bold bolt bond bone book boom boot bore born boss both bowl bulk bull bump burn bush busy ' +
    'cake calf call calm came camp cane cape care cart case cash cast cave cell chap chat chef chin chip cite city clad clam clan clap claw clay clip club clue coal coat code coil coin cold colt comb come cook cool cope copy cord core cork corn cost cozy crab crew crib crop crow cube cuff cure curl cute ' +
    'dare dark dart dash data date dawn dead deaf deal dear debt deck deed deep deer demo dent deny desk dial dice died diet dime dine dirt disc dish dive dock does doll dome done door dose dove down drag draw drew drip drop drum duck dude dull dumb dump dust duty ' +
    'each earl earn ease east easy echo edge edit else emit epic even ever evil exam exit ' +
    'face fact fail fair fall fame fare farm fast fate fear feat feed feel feet fell felt fern file fill film find fine fire firm fish fist five flag flap flat flaw flea fled flee flex flip flow foam fold folk fond font food fool foot ford fore fork form fort foul four free frog from fuel full fund ' +
    'gain gala game garb gate gave gear gene gift girl give glad glow glue goal goat gold golf gone good gown grab grain gram grand grant grape graph grasp grass grave gray great greed green greet grid grief grill grin grip grit groan groom gross group grow guard guess guest guide guild guilt ' +
    'habit hair half hall halt hand hang hard harm hate have hawk head heal heap hear heart heat held hell help herb here hero hers high hill hint hire hold hole holy home honey hood hook hope horn horse hose host hour house huge human hunt hurt ' +
    'icon idea idle inch into iron isle item ' +
    'jazz jeans jewel join joke judge juice jump junk jury just ' +
    'keen keep kept kick kill kind king kiss knee knew knit know ' +
    'labor lack lady laid lake lamp land lane large last late laugh lawn lead leaf leak lean learn lease least leave left lemon lend lens less level liar life lift light like limb limit line link lion list live load loan lock lone long look loose lord lose loss lost loud love luck lung ' +
    'made mail main make male mall many march mark mart mask mass mast mate math meal mean meat meet melt mend menu mere mess might mild mile milk mill mind mine mint miss mist mode model modern money month mood moon more most moth mount mouse mouth move much muscle music must ' +
    'nail name near neat neck need nest never news next nice nick night nine none noon norm north nose note noun ' +
    'obey object offer often once only onto open opera oral orbit order organ other oven over owe owner ' +
    'pace pack page pain paint pair pale panel paper park part party pass past path pay peace peach peak pencil people phase phone photo pick piece pile pink pipe pitch place plain plan plane plant plate play plot plus pocket poem poet point pole police policy poll pond pool poor port pose post pound pour powder power praise pray press pretty price pride print prior prize proof proud prove pull pulse pump punch pure purple push ' +
    'queen quick quiet quite ' +
    'race radio rain raise range rank rare rate rather reach read ready real realm rear reason rebel recall recent recipe record redo refer reform refuse regard region regret regular reign relate relax release relief rely remain remark remote remove rent repair repeat reply report rest result retire return reveal review reward rice rich ride ridge right ring riot rise risk river road roam roar rock role roll roof room root rope rose rough round route royal rude rule rural rush ' +
    'safe sail salad sale salt same sand sane save scale scan scar scare scene scent school scope score seal search season seat second secret seed seek seem seen self sell send sense sent serve seven shade shake shall shame shape share sharp sheep sheet shelf shell shift shine ship shirt shock shoe shoot shop shore short shot should shoulder shout show shut shy sick side sigh sight sign silent silk silly silver simple since sing single sink sister site size skill skin skirt slave sleep slice slide slight slim slip slow small smart smell smile smoke smooth snake snap snow soap social sock soda sofa soft soil solar sold sole solid solve some song soon sore sort soul sound soup source south space spare speak special speech speed spell spend spice spin spirit spite split spoil spoke spoon sport spot spray spread spring square stable staff stage stair stand star start state station stay steady steal steam steel steep stem step stick still sting stir stock stomach stone stood stop store storm story stove straight strange stream street strength stress stretch strict strike string strip stroke strong struggle student study stuff stupid style subject submit such sudden suffer sugar suit summer supply support sure surface surprise surround survey survive suspect sweet swim swing switch symbol symptom system ' +
    'table tail take tale talk tall tank tape target task taste tax teach team tear tell tend term test text than thank that their them then theory there these they thick thin thing think third this those though thought thousand threat three throat through throw thumb thus ticket tide tight time tiny tire title toast today together toilet token told tomato tomorrow tone tongue tonight took tool tooth top topic total touch tough tour toward towel tower town trace track trade train trait transfer trap travel tray treat tree trend trial tribe trick trip troop trouble truck true truly trunk trust truth try tube tune turn twice twin type typical ' +
    'ugly ultimate unable uncle under unit united until upon upper upset urban urge used useful user usual ' +
    'valid value various vast vehicle venture verb very vessel victim victory video view village visit visual voice volume vote ' +
    'wage wait wake walk wall want warm warn wash waste watch water wave weak wealth wear weather web wedding week weigh welcome well west what wheel when where which while whisper white whole whose why wide wife wild will wind window wine wing winner winter wipe wire wise wish with within without witness wolf woman wonder wood word work worker world worry worth would wound wrap wrist write writer wrong ' +
    'yard year yellow yield young youth ' +
    'zero zone ' +
    // 5 letters
    'about above abuse accent accept access accident account accuse achieve acid across act action active actor acute adapt add address admit adopt adult advance affair affect afraid after again agent agree ahead alarm album alert alike alive allow almost alone aloud alpha already also alter always amaze amber among amount ample amuse anchor ancient anger angle angry animal ankle answer apart apple apply april area argue arise armed armor army around arrive arrow art artist aside ask asleep aspect assess asset assign assist assume assure athlete atlas attach attack attain attempt attend attract august author autumn avenue average avoid awake award aware awful axis ' +
    'baby bacon badge badly bagel baker balance ball band bank bar bare bark barn base basic basis basket bath battle beach bead beam bean bear beard beast beat beauty beef before begin behalf behave behind being belief bell belong below belt bench bend benefit berry beside best beta better beyond bid big bill bind bird birth bit bite black blade blame blank blast blend bless blind block blood blow blue board boat body boil bold bolt bomb bond bone bonus book boost boot border born borrow boss both bother bottle bottom bound bowl box boy brain branch brave bread break breath breeze brick bridge brief bright bring broad broke bronze brook broom brother brow brown brush bubble buck budget build bulb bulk bull bullet bunch burden burn burst bury bus bush business busy but butter button buy buyer buzz ' +
    'cabin cable cake call calm camera camp canal cancel cancer candle canvas cap capital captain car carbon card care career careful carpet carry cart case cash cast castle cat catch cattle cause cease cell cent center chain chair chalk chance change chaos chapter charge chart chase cheap check cheese chef chest chief child chill chip choice choose chop church circle cite city civil claim class clean clear clerk clever click client cliff climb clock close cloth cloud club clue coach coast coat code coffee coin cold collapse collar collect college color column comb come comfort comic common compact company compare compete complete complex comply compose compound compute concert conclude condition conduct confess confirm conflict congress connect consent consider consist constant consult contact contain content contest context control convert cook cool cope copy cord core corn corner correct cost cotton couch could count county couple course court cousin cover crack craft crash crazy cream create credit creek crew crime crisis crisp cross crowd crucial cruel cruise crush cry culture cup cure curious current curtain curve custom cut cycle ' +
    'daily dairy damage dance danger dare dark data date dawn day dead deal dear death debate debt decade decide deck declare decline deep deer defeat defect defend define degree delay delete delight deliver demand demo dense deny depart depend deposit depth deputy derive describe desert design desk despite detail detect develop device devil diagram dial dialog diary did die diet differ difficult dig digital dim dinner direct dirt dirty disagree disappear disaster discount discover discuss disease dish disk dismiss display distance distinct divide do doctor dog doll domain donate done door dose dot double doubt down dozen draft drag drain drama draw dream dress drift drill drink drive drop drum dry duck due dull dump dust duty dwarf dwell ' +
    'each eager eagle early earn earth ease east easy eat echo edge edit educate effect effort egg eight either elbow elder elect elegant element elephant else email embark emerge emotion empire employ empty enable end enemy energy engage engine enjoy enormous enough ensure enter entire entry envelope equal equip error escape essay essential estate estimate ethic even event every exact exam example exceed except exchange excite excuse exercise exist exit expand expect expense expert explain explode export expose express extend extra extreme eye ' +
    'face fact factor fail fair faith fall false family famous fancy far farm fashion fast fat fate father fault favor fear feast feather feature fee feed feel fellow female fence fever few fiber fiction field fierce fight figure file fill film final finance find fine finger finish fire firm first fish fit five fix flag flame flash flat flavor flee fleet flesh flex flight float flood floor flour flow fluid fly focus fog fold folk follow food fool foot for force forecast forest forget fork form formal former forth fortune forum forward found frame free freeze frequent fresh friend frog from front frost fruit fuel full fun fund funny fur future ' +
    'gain galaxy gallery game gap garage garden gas gate gather gear gem gender gene general genius genre gentle get ghost giant gift girl give glad glance glass gleam glide global glory glove glow glue goal goat god gold golf gone good goods govern grab grace grade grain grand grant grape graph grasp grass grateful grave gray great green greet grid grief grill grin grip grit grocery ground group grow guard guess guest guide guilty guitar gun gut guy ' +
    'habit hair half hall halt hand handle hang happen happy hard harm harvest hat hate have hawk hazard head heal health hear heart heat heavy height held hell help hence herb here hero hers hey hidden high hill hint hip hire his hit hobby hold hole holy home honest honey honor hook hope horizon horn horse hose host hotel hour house huge human humor hunt hurry hurt husband ' +
    'ice icon idea ideal idle ignore ill image imagine impact imply import impose improve inch income indeed index indoor infant infect inflow inform injury inner input insect inside insist inspect inspire install instant instead instrument insult intact intake integer intend intense intent interact interest internal into invent invest invite involve iron island issue it item its itself ' +
    'jacket jail jam january jar jazz jeans jet jewel job join joint joke journal journey joy judge juice july jump june jungle junior jury just justice justify ' +
    'keen keep kept key kick kid kill kind king kingdom kiss kit kitchen knee knew knit knock know known ' +
    'lab label labor lack ladder lady lake lamp land lane language lap large largely laser last late later laugh law lawn lay layer lead leader leaf league lean learn least leather leave lecture left leg legal legend lemon lend lens less lesson let letter level liar liberty library license lid lie life lift light like likely limb limit line link lion lip liquid list lit little live load loan local lock log logic lonely long look loose lose loss lot loud love low lower loyal luck lunch lung ' +
    'machine mad made magic mail main major make male mall man manage manner many map march margin mark market marriage married marry mask mass master match mate math matter may mayor meal mean measure meat media meet member memory mental mention menu mere merit mess metal meter method middle might mild mile milk mill mind mine minor mint minute mirror miss mission mistake mix mode model modern modest moment money month mood moon moral more morning most mother motion motor mount mouse mouth move movie much multiple muscle museum music must mutual my myth ' +
    'nail name narrow nation native nature near neat neck need needle negative neglect neighbor neither nerve nest net network neutral never new news next nice night nine no noble nod noise none noon nor normal north nose note nothing notice notion novel now nuclear number nurse nut ' +
    'oak oar oat oath obey object observe obtain obvious occasion occupy occur ocean odd off offer officer often oil old on once one only onto open opera opinion oppose option or oral orbit order organ origin other ought our out outcome outer output outside oven over owe own owner ' +
    'pace pack page pain paint pair pale pan panel panic paper parade parent park part party pass past path patient pattern pause pay peace peach peak pen pencil people pepper per perfect perform perhaps period permanent permit person pet phase phone photo phrase pick picture piece pig pile pin pink pipe pitch place plain plan plane planet plant plate platform play player please plenty plot plus pocket poem poet point pole police policy polite poll pond pool poor pop popular port pose position positive possess post pot potato pound pour powder power praise pray precise predict prefer prepare present press pretty prevent price pride priest prime print prior prison private prize pro problem proceed process produce product profile profit program progress project promise prompt proof proper propose protect proud prove provide public pull pulse pump punch pupil pure purple purpose push put ' +
    'quality quarter queen question quick quiet quite quote ' +
    'race radio rail rain raise rally ram range rank rapid rare rate rather raw ray reach react read ready real realm rear reason rebel recall receive recent recipe record red redo refer reflect reform refuse regard region regret regular relate relax release relief rely remain remark remote remove rent repair repeat reply report represent require rescue research reserve resist resolve resort resource respect respond rest result retire return reveal review reward rice rich ride right rigid ring riot rip rise risk river road roam roar rock role roll roof room root rope rose rough round route row royal rub rude rug rule run rural rush ' +
    'sad safe sail salad sale salt same sample sand sane sat save say scale scan scar scare scene scent school scope score sea seal search season seat second secret see seed seek seem seen self sell send sense sent serve session set settle seven shade shake shall shame shape share sharp she sheep sheet shelf shell shift shine ship shirt shock shoe shoot shop shore short shot should shoulder shout show shut shy sick side sigh sight sign signal silent silk silly silver similar simple since sing single sink sir sister sit site six size ski skill skin skirt sky slave sleep slice slide slight slim slip slow small smart smell smile smoke smooth snake snap snow so soap social sock soda sofa soft soil solar sold sole solid solve some son song soon sore sorry sort soul sound soup source south space spare speak special speech speed spell spend spice spin spirit spite split spoil spoke spoon sport spot spray spread spring square stable staff stage stair stand star start state station stay steady steal steam steel steep stem step stick still sting stir stock stomach stone stood stop store storm story stove straight strange stream street strength stress stretch strict strike string strip stroke strong struggle student study stuff stupid style subject submit such sudden suffer sugar suit sum summer sun super supply support sure surface surprise surround survey survive suspect sweet swim swing switch symbol symptom system ' +
    'table tail take tale talk tall tank tap tape target task taste tax tea teach team tear tech tell ten tend term test text than thank that the their them then theory there these they thick thin thing think third this those though thought thousand threat three throat through throw thumb thus ticket tide tie tight time tin tiny tip tire title to toast today toe together toilet token told tomato tomorrow ton tone tongue tonight too took tool tooth top topic total touch tough tour toward towel tower town toy trace track trade train trait transfer trap travel tray treat tree trend trial tribe trick trip troop trouble truck true truly trunk trust truth try tube tune turn twice twin two type typical ' +
    'ugly ultimate unable uncle under unit united until up upon upper upset urban urge us use used useful user usual ' +
    'valid value various vast vehicle venture verb very vessel victim victory video view village visit visual voice volume vote ' +
    'wage wait wake walk wall want war warm warn wash waste watch water wave way weak wealth wear weather web wedding week weigh welcome well west wet what wheel when where which while whisper white whole whose why wide wife wild will win wind window wine wing winner winter wipe wire wise wish with within without witness wolf woman wonder wood word work worker world worry worth would wound wrap wrist write writer wrong ' +
    'yard year yellow yield young youth ' +
    'zero zone zoo'
  ).split(/\s+/),
);

export function isWord(text) {
  return WORDS.has(text.toLowerCase());
}

/** Words on the list starting with `letter` (3–4 letters), for planting
 *  a guaranteed next link on the board. */
export function wordsStartingWith(letter) {
  const first = letter.toLowerCase();
  const out = [];
  for (const word of WORDS) {
    if (word[0] === first && word.length >= 3 && word.length <= 4) out.push(word);
  }
  return out;
}
