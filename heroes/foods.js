'use strict';

// ============ 小吃介紹資料（heroes/ 頁面用）============
// 角色名字、稱號、技能名、數值都直接讀遊戲的 js/01-heroes.js，這裡只放「食物」的部分。
//
// 想自己加東西，每個小吃有兩個欄位可以填：
//   photo: 'photos/tofu.jpg'   ← 照片放進 heroes/photos/ 資料夾，填檔名就會顯示（請用自己拍的照片）
//   note:  { cn: '…', en: '…' } ← 你自己吃過的感想
//
// skills 依序對應 Q、E、R 三招。
const FOOD_INFO = {
  scallion: {
    say: 'cōng yóu bǐng',
    taste: { cn: '酥、鹹香、有層次', en: 'Crisp, savoury, layered' },
    what: { cn: '麵團擀薄，抹上油，撒滿蔥花和鹽，捲起來再壓平，下鍋煎到兩面金黃。「捲起來」這一步，就是咬下去會一層一層的原因。',
            en: 'Dough is rolled thin, brushed with oil, covered in scallions and salt, then rolled up, flattened and pan-fried until golden. Rolling it up is what makes the layers.' },
    story: { cn: '宜蘭縣三星鄉的蔥很有名，當地不少攤位就用三星蔥做蔥油餅。台中也有開了四十年的老攤，賣的是眷村口味。',
             en: 'Sanxing in Yilan County is famous for its scallions, and many stalls there use them in their pancakes. In Taichung, one 40-year-old stall still sells the style of the old military villages.' },
    skills: [
      { cn: '五香粉的香氣往前噴，打中前方一整片敵人。', en: 'A blast of five-spice hits everyone in front.' },
      { cn: '煎餅要用油。踩著油滑出去，跑得更快。', en: 'Pancakes need oil. Slide on it and run faster.' },
      { cn: '麵皮會捲。把最近的敵人包起來，動不了。', en: 'Dough rolls up. Wrap the nearest enemy so they cannot move.' } ],
    src: [['食尚玩家：宜蘭蔥油餅', 'https://supertaste.tvbs.com.tw/hot/341979'], ['食尚玩家：台中眷村蔥油餅', 'https://supertaste.tvbs.com.tw/food/346363']],
  },
  squid: {
    say: 'kǎo yóuyú',
    taste: { cn: '鹹甜、有嚼勁、炭火香', en: 'Sweet-salty, chewy, smoky' },
    what: { cn: '整隻魷魚攤平，在烤台上一邊壓一邊刷醬，烤好剪成小塊。火要大、時間要短，烤太久肉就會變硬。',
            en: 'A whole squid is flattened on the grill, brushed with sauce, then cut into bites. The heat is high and the time is short, because squid turns tough if it cooks too long.' },
    story: { cn: '烤魷魚有兩種：新鮮魷魚軟嫩多汁，魷魚乾越嚼越香。嘉義有一家六十年的老店，到現在還是用炭火烤魷魚乾。',
             en: 'There are two kinds: fresh squid is soft and juicy, while dried squid gets tastier as you chew. A 60-year-old shop in Chiayi still grills dried squid over charcoal.' },
    skills: [
      { cn: '長長的觸手甩出去，把敵人打退。', en: 'A long tentacle whips out and knocks enemies back.' },
      { cn: '觸手會纏人。被打中的敵人走不快。', en: 'Tentacles tangle. Anyone hit slows down.' },
      { cn: '魷魚會噴墨。前方炸開一大片墨汁。', en: 'Squid squirt ink. A big splash bursts in front.' } ],
    src: [['食尚玩家：炭烤乾魷魚', 'https://supertaste.tvbs.com.tw/hot/339382']],
  },
  tofu: {
    say: 'chòu dòufu',
    taste: { cn: '外酥內嫩、聞起來臭', en: 'Crisp outside, soft inside, very smelly' },
    what: { cn: '豆腐泡進發酵過的滷水，吸飽味道再下鍋油炸。夜市的吃法是淋上醬汁和蒜泥，配一把酸甜的台式泡菜解膩。',
            en: 'Tofu soaks in fermented brine, then goes into the deep fryer. Night markets serve it with sauce and garlic, plus sweet-sour pickled cabbage to balance the oil.' },
    story: { cn: '有個傳說：清朝康熙年間，考試落榜的王致和把賣不完的豆腐醃起來，打開後很臭，吃起來卻很香。不過那是北京的臭豆腐，跟台灣夜市炸的不一樣。',
             en: 'A legend says that in the Qing dynasty, Wang Zhihe failed his exam and salted his unsold tofu. It came out smelly but delicious. That is the Beijing kind, though, and it is different from the fried tofu in Taiwan.' },
    legend: true,
    skills: [
      { cn: '炸得酥脆，用硬硬的外皮往前衝撞。', en: 'Fried hard and crisp, it charges straight ahead.' },
      { cn: '外殼就是盾牌，受到的傷害減半。', en: 'The crust is a shield that halves damage.' },
      { cn: '臭味留在地上，敵人站在裡面會一直扣血。', en: 'The smell stays on the ground and keeps hurting enemies inside.' } ],
    src: [['Wikipedia: Stinky tofu', 'https://en.wikipedia.org/wiki/Stinky_tofu'], ['康健：臭豆腐', 'https://www.commonhealth.com.tw/article/75391']],
  },
  bubble: {
    say: 'zhēnzhū nǎichá',
    taste: { cn: '甜、冰涼、QQ的', en: 'Sweet, icy, chewy' },
    what: { cn: '奶茶加上煮軟的粉圓，再加冰塊搖一搖。粉圓是用樹薯粉做的，黑黑圓圓像珍珠，所以叫珍珠奶茶。',
            en: 'Milk tea shaken with ice and soft tapioca balls. The balls are made from cassava starch, and they look like black pearls, so in Chinese the drink is called “pearl milk tea”.' },
    story: { cn: '是誰發明的？台南的翰林茶館和台中的春水堂都說是自己，為此打了十年官司。2019 年法院認為，這是任何人都能調的飲料，不必判定誰是第一。',
             en: 'Who invented it? Hanlin Tea Room in Tainan and Chun Shui Tang in Taichung both say they did, and they fought in court for ten years. In 2019 the court said anyone can mix this drink, so it did not need to decide who was first.' },
    skills: [
      { cn: '糖分讓人有精神，攻擊力變高。', en: 'Sugar gives energy, so attacks hit harder.' },
      { cn: '冰塊丟出去，把一群敵人凍住。', en: 'Throw the ice and freeze a whole group.' },
      { cn: '用粗吸管一次噴出九顆珍珠。', en: 'Shoot nine pearls at once.' } ],
    src: [['Taipei Times', 'https://taipeitimes.com/News/feat/archives/2018/11/13/2003704115/1'], ['NOWnews：珍奶發明權', 'https://www.nownews.com/news/6813048']],
  },
  sausage: {
    say: 'dàcháng bāo xiǎocháng',
    taste: { cn: '炭烤香、鹹甜、飽足', en: 'Smoky, sweet-salty, filling' },
    what: { cn: '「大腸」是糯米腸，「小腸」是香腸。兩條都用炭火烤過，把糯米腸剖開，夾進香腸，再加蒜頭、酸菜，像台灣版的熱狗堡。',
            en: 'The “big sausage” is sticky rice and the “small sausage” is pork. Both are grilled over charcoal. The rice sausage is cut open, and the pork one goes inside with garlic and pickles, like a Taiwanese hot dog.' },
    story: { cn: '外層的糯米腸傳統上用豬大腸灌，裡面的香腸比較細，用小腸，名字就是這樣來的。有人說它最早是花蓮客家人帶去工作的點心，1990 年代才在各大夜市流行，但發明的人是誰，已經查不出來了。',
             en: 'The rice sausage is traditionally stuffed in large intestine and the thinner pork sausage in small intestine, which gives the snack its name. Some say it began as a work snack among Hakka people in Hualien and spread to night markets in the 1990s, but nobody knows who invented it.' },
    legend: true,
    skills: [
      { cn: '炭火上身，下一次攻擊會燒傷敵人。', en: 'Charcoal heat makes the next hit burn.' },
      { cn: '糯米很黏，踩到就走不動。', en: 'Sticky rice slows anyone who steps in it.' },
      { cn: '像騎機車穿過夜市，一路撞過去。', en: 'Charge through like a scooter in a night market.' } ],
    src: [['Wikipedia: Small sausage in large sausage', 'https://en.wikipedia.org/wiki/Small_sausage_in_large_sausage'], ['新住民數位資訊e網', 'https://nit.immigration.gov.tw/Multicultural/Detail/a9102cdf-b30f-469f-9118-2af145f8faa6']],
  },
  hawthorn: {
    say: 'táng húlu',
    taste: { cn: '外脆、先甜後酸', en: 'Crackly, sweet then sour' },
    what: { cn: '水果串在竹籤上，裹一層熱糖漿，冷掉後變成透明的脆糖殼。傳統用的是山楂；在台灣夜市，也常看到小番茄夾蜜餞。',
            en: 'Fruit on a stick is dipped in hot sugar syrup, which cools into a clear, crunchy shell. The classic fruit is hawthorn. In Taiwan you often see cherry tomatoes with preserved plum.' },
    story: { cn: '有個傳說：南宋光宗的妃子生病，吃了冰糖煮的山楂才好起來。這沒有可靠的史料，比較確定的是，清朝的《燕京歲時記》就寫過「冰糖壺盧」。',
             en: 'A legend says a consort of Emperor Guangzong got well after eating hawthorn cooked with sugar. There is no solid record of that, but a Qing dynasty book about Beijing does describe the snack.' },
    legend: true,
    skills: [
      { cn: '糖殼碎成三片，像玻璃一樣利。', en: 'The shell breaks into three glass-sharp pieces.' },
      { cn: '紅光一閃就隱身，敵人找不到你。', en: 'A red flash, and you are invisible.' },
      { cn: '竹籤往前刺，瞬間跳到敵人身上。', en: 'Leap onto an enemy, stick first.' } ],
    src: [['新京報：冰糖葫蘆', 'https://www.bjnews.com.cn/detail/1796863024189203.html'], ['食力：糖葫蘆', 'https://www.foodnext.net/life/culture/paper/6971019133']],
  },
  oyster: {
    say: 'ô-á-tsian',
    sayNote: { cn: '台語', en: 'Taiwanese' },
    taste: { cn: '滑嫩、鮮、甜鹹醬', en: 'Slippery, fresh, sweet-savoury sauce' },
    what: { cn: '鐵板上放新鮮蚵仔，倒入地瓜粉漿，打顆蛋、加青菜，煎到邊邊有點焦，最後淋上紅紅的甜鹹醬。粉漿煎熟後滑滑的，是它最特別的口感。',
            en: 'Fresh oysters go on a hot plate with sweet potato starch batter, an egg and greens, fried until the edges brown, then covered in a sweet-savoury sauce. The starch turns soft and slippery, and that texture is what makes it special.' },
    story: { cn: '常聽到的說法是：鄭成功的軍隊缺糧，就地用蚵仔和地瓜粉煎來吃。這是民間傳說，沒有史料能證明。',
             en: 'People often say Koxinga’s soldiers ran out of food and fried oysters with sweet potato starch. It is a folk story, and no record proves it.' },
    legend: true,
    skills: [
      { cn: '加顆蛋很補，馬上回復 50 點血。', en: 'An egg is good for you: heal 50 HP at once.' },
      { cn: '蚵仔會自己追著敵人跑。', en: 'An oyster that chases its target.' },
      { cn: '滑滑的粉漿鋪在地上，敵人走不快。', en: 'Slippery batter on the floor slows enemies down.' } ],
    src: [['天下雜誌：蚵仔煎', 'https://www.cw.com.tw/article/5098665'], ['食尚玩家：南北蚵仔煎', 'https://supertaste.tvbs.com.tw/food/311290']],
  },
  ribs: {
    say: 'yàodùn páigǔ',
    taste: { cn: '藥香、回甘、暖身', en: 'Herbal, slightly sweet, warming' },
    what: { cn: '豬肋排和當歸、熟地、紅棗、枸杞這些中藥材一起慢慢燉。湯看起來黑黑的，喝起來卻帶甜味，肉可以沾豆腐乳醬吃。',
            en: 'Pork ribs simmer slowly with Chinese herbs such as angelica root, red dates and goji berries. The soup looks dark but tastes gently sweet, and the meat is dipped in fermented tofu sauce.' },
    story: { cn: '台灣人冬天習慣「進補」，吃熱熱的藥膳暖身體，這碗湯就是代表。士林夜市有一家老店，藥材要先熬六個小時，把苦味煮掉。',
             en: 'In winter, many people in Taiwan eat warming herbal food, and this soup is a classic. One old shop in Shilin Night Market boils its herbs for six hours to cook the bitterness away.' },
    skills: [
      { cn: '藥材的熱氣散開，嗆得敵人變慢。', en: 'Herbal steam spreads and slows enemies.' },
      { cn: '啃完的骨頭丟出去，還會飛回來。', en: 'Throw the leftover bone, and it flies back.' },
      { cn: '放下一鍋補湯，站在旁邊就會回血。', en: 'Put down a pot of soup and heal beside it.' } ],
    src: [['鏡週刊：十全排骨', 'https://www.mirrormedia.mg/story/20161216bus004']],
  },
  chicken: {
    say: 'jīpái',
    taste: { cn: '酥脆、多汁、椒鹽香', en: 'Crunchy, juicy, peppery' },
    what: { cn: '雞胸肉切開拍平，醃過之後裹粉油炸，起鍋撒上胡椒鹽，想吃辣再加辣粉。很多攤位的雞排比臉還大，拿著紙袋邊走邊吃。',
            en: 'Chicken breast is opened flat, marinated, coated and deep-fried, then dusted with pepper salt and chilli if you like. Many are bigger than your face, and you eat them from a paper bag while you walk.' },
    story: { cn: '雞排大約在 1980 年代的台北出現，「鄭姑媽小吃店」常被認為是最早的一家，不過這也只是推測。後來越做越大片，士林夜市的「豪大大雞排」還開到了國外。',
             en: 'Chicken cutlets appeared in Taipei around the 1980s. A shop called Zheng Gu Ma is often named as the first, though that is a best guess. They kept getting bigger, and Hot-Star from Shilin Night Market now has shops overseas.' },
    skills: [
      { cn: '椒鹽撒成一道波，穿過一整排敵人。', en: 'Pepper salt becomes a wave that cuts through a whole line.' },
      { cn: '金黃酥皮變成盔甲，還跑得更快。', en: 'The golden crust is armour, and you run faster too.' },
      { cn: '香氣噴成光束三秒，打多少就補多少血。', en: 'A three-second beam that heals as much as it hits.' } ],
    src: [['食尚玩家：雞排始祖', 'https://supertaste.tvbs.com.tw/food/346358'], ['Taiwan News: Hot-Star', 'https://www.taiwannews.com.tw/en/news/3641430']],
  },
};
