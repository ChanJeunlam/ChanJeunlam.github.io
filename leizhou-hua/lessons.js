// 教学片段是按画面和时间整理的弱标注。只把原片用作听辨参考，不将语境、释义或拼音命中当作单字发音。
const lessonAliases = new Map(
  Object.entries({
    吃饭: "食饭",
    喝水: "食水",
    你好: "汝好",
    我爱你: "我爱汝",
    谢谢: "多谢",
  }),
);
const cueRows = lessonIndex.cues.map(
  ([code, source, start, end, text, gloss], i) => {
    const [bvid, topic] = lessonIndex.sources[source];
    const py = reading(text).filter(Boolean).join(" ");
    const value = norm(py);
    return {
      code,
      i,
      source,
      bvid,
      topic,
      start,
      end,
      text,
      gloss,
      value,
      plain: untoned(value),
    };
  },
);
// 字幕只用于原片检索，不进入字音、练习或私人教学包。
const speechData=[["BV1DW4y1r7CG","最美乡音",1840,2128,"终极的乡愁是乡音",20],["BV1DW4y1r7CG","最美乡音",2585,3111,"那样顽强",30],["BV1DW4y1r7CG","最美乡音",3145,3623,"它将永远流淌在我的血液中",35],["BV1DW4y1r7CG","最美乡音",3916,4196,"雷州话美",40],["BV1DW4y1r7CG","最美乡音",6300,6509,"爷爷的爸叫“公祖”",65],["BV1DW4y1r7CG","最美乡音",7974,8240,"雷州人敬重德高望重之人",80],["BV1DW4y1r7CG","最美乡音",8262,8535,"正如文天祥赞扬雷州人一样",85],["BV1DW4y1r7CG","最美乡音",8912,9450,"对小孩子",90],["BV1DW4y1r7CG","最美乡音",10393,10784,"不管男子女子",105],["BV1DW4y1r7CG","最美乡音",10832,11021,"虽然我已经20岁了",110],["BV1DW4y1r7CG","最美乡音",12227,12637,"雷州话讲“日头下水”",125],["BV1DW4y1r7CG","最美乡音",16428,16970,"要讲形容词的形神俱佳",165],["BV1DW4y1r7CG","最美乡音",17385,17741,"普通话有四个音调",175],["BV1DW4y1r7CG","最美乡音",18332,18717,"用雷州的文读 读是这样的",185],["BV1DW4y1r7CG","最美乡音",18828,19066,"白日依山尽，黄河入海流",190],["BV1DW4y1r7CG","最美乡音",19430,19655,"欲穷千里目，更上一层楼",195],["BV1DW4y1r7CG","最美乡音",20307,21066,"怎一个“美”字了得啊",210],["BV1DW4y1r7CG","最美乡音",21337,21680,"都不能忘记来时的路",215],["BV1DW4y1r7CG","最美乡音",22076,22557,"不会讲雷州话了",225],["BV1DW4y1r7CG","最美乡音",23139,23802,"如果有一天我们忘记了初心",235],["BV1DW4y1r7CG","最美乡音",25008,25658,"能发自心底去喜欢我们的语言",255],["BV1DW4y1r7CG","最美乡音",25696,26464,"就没有高度的文化认同",260],["BV1DW4y1r7CG","最美乡音",27052,27511,"方便地学习雷州话",275],["BV1DW4y1r7CG","最美乡音",28182,28695,"今日传承雷州话之责任不在他人",285],["BV1DW4y1r7CG","最美乡音",28755,29738,"让雷州方言代代相传",295],["BV1DW4y1r7CG","最美乡音",30323,30564,"我们都深深地热爱着它",305],["BV1o7xCe6Ebp","雷州文化味",1411,1853,"说到雷州的味道",15],["BV1o7xCe6Ebp","雷州文化味",2188,2727,"大家猜一猜是什么美食",25],["BV1o7xCe6Ebp","雷州文化味",3382,3728,"不过呢这个人平时",35],["BV1o7xCe6Ebp","雷州文化味",3974,4144,"不久便喜结良缘",40],["BV1o7xCe6Ebp","雷州文化味",6339,6640,"媳妇吃个又一个",65],["BV1o7xCe6Ebp","雷州文化味",6732,7082,"大家猜一猜是什么饼",70],["BV1o7xCe6Ebp","雷州文化味",8224,8576,"赞是赞许",85],["BV1o7xCe6Ebp","雷州文化味",9395,9892,"雷州的白切鸡",95],["BV1o7xCe6Ebp","雷州文化味",10361,10743,"特色美食已经成为",105],["BV1o7xCe6Ebp","雷州文化味",11260,11914,"还能让外地朋友",115],["BV1o7xCe6Ebp","雷州文化味",11971,12580,"除了吃到肚子里的美味",120],["BV1o7xCe6Ebp","雷州文化味",13433,13671,"拜神",135],["BV1o7xCe6Ebp","雷州文化味",14195,14583,"点煤灯又是什么呢",145],["BV1o7xCe6Ebp","雷州文化味",14889,15133,"游神祈祷风调雨顺",150],["BV1o7xCe6Ebp","雷州文化味",15363,15565,"除了过年可以闻到这些香火味",155],["BV1o7xCe6Ebp","雷州文化味",16332,16596,"这不仅仅是一种传统习俗",165],["BV1o7xCe6Ebp","雷州文化味",16620,17120,"更是雷州人民的精神寄托",170],["BV1o7xCe6Ebp","雷州文化味",17353,17600,"香火味也是雷州文化中",175],["BV1o7xCe6Ebp","雷州文化味",17984,18516,"雷州文化的魅力",180],["BV1o7xCe6Ebp","雷州文化味",20700,21149,"看见我说的是雷州话",210],["BV1o7xCe6Ebp","雷州文化味",21788,22071,"雷州人的热情是发自内心的",220],["BV1o7xCe6Ebp","雷州文化味",22953,23149,"无论是雷州的美食味",230],["BV1o7xCe6Ebp","雷州文化味",23817,24016,"我好骄傲我是雷州人",240],["BV1o7xCe6Ebp","雷州文化味",24956,25280,"得到老师跟团队同学的帮助",250],["BV1o7xCe6Ebp","雷州文化味",26022,26621,"浓浓的雷州情",265],["BV1o7xCe6Ebp","雷州文化味",27360,27610,"希望我们不管飞得多高",275],["BV19W4y1B7JV","18岁的选择",1427,1748,"你是想好好玩一次",15],["BV19W4y1B7JV","18岁的选择",1984,2378,"今天",20],["BV19W4y1B7JV","18岁的选择",2918,3325,"我经常能看到巷口处",30],["BV19W4y1B7JV","18岁的选择",3369,3565,"他们坐着无聊地看着天",35],["BV19W4y1B7JV","18岁的选择",6128,6631,"广州与雷州仅有500公里的距离",65],["BV19W4y1B7JV","18岁的选择",6668,7210,"两地的教育环境与教育资源",70],["BV19W4y1B7JV","18岁的选择",7225,7575,"差距却是“十万八千里”",75],["BV19W4y1B7JV","18岁的选择",8998,9159,"2019年，我十八岁了",90],["BV19W4y1B7JV","18岁的选择",9196,10173,"我拒绝了朋友所有的旅游邀请",95],["BV19W4y1B7JV","18岁的选择",13321,13623,"下乡的斗志瞬间被浇灭了一半",135],["BV19W4y1B7JV","18岁的选择",13673,14132,"我们活动是否能顺利开展",140],["BV19W4y1B7JV","18岁的选择",14265,14682,"哎老师啊，我妹昨天没报着名",145],["BV19W4y1B7JV","18岁的选择",16300,16711,"自己进屋搬来了桌子椅子",165],["BV19W4y1B7JV","18岁的选择",16732,17568,"最后义教学生有一百多位",175],["BV19W4y1B7JV","18岁的选择",17849,18157,"把家乡的石狗变成故事",180],["BV19W4y1B7JV","18岁的选择",19315,19588,"最重要的是传递精神和力量",195],["BV19W4y1B7JV","18岁的选择",19804,20436,"当我们看到有的孩子",200],["BV19W4y1B7JV","18岁的选择",20988,21412,"看到家长支持的目光",210],["BV19W4y1B7JV","18岁的选择",21433,21664,"我想，我的选择没有错",215],["BV19W4y1B7JV","18岁的选择",22000,22263,"十八岁，我选择了“三下乡”",220],["BV19W4y1B7JV","18岁的选择",22297,22608,"到助理，最后到组长",225],["BV19W4y1B7JV","18岁的选择",22816,23056,"朋友找我，家人念我",230],["BV19W4y1B7JV","18岁的选择",23932,24135,"但是我无怨无悔",240],["BV19W4y1B7JV","18岁的选择",25120,25527,"哎呀，专门给人做免费工作",255],["BV19W4y1B7JV","18岁的选择",25542,26170,"把知识的种子播向乡村小学",260],["BV19W4y1B7JV","18岁的选择",27424,27712,"有力量",275],["BV19W4y1B7JV","18岁的选择",27958,28327,"十八岁，不是孤单的年龄",280],["BV19W4y1B7JV","18岁的选择",28966,29325,"用自己的知识和能量传递爱",290],["BV19W4y1B7JV","18岁的选择",29388,30176,"谱写雷州青年的力量",300],["BV1fRxCeLEtK","雷剧情",1459,1725,"比如北京的京剧",15],["BV1fRxCeLEtK","雷剧情",2950,3216,"雷剧是广东省四大民歌之一",30],["BV1fRxCeLEtK","雷剧情",4752,5047,"这片村的村民都会赶来“看歌”",50],["BV1fRxCeLEtK","雷剧情",5568,6052,"卖甘蔗",60],["BV1fRxCeLEtK","雷剧情",6624,7028,"我妈妈从小在农村是听着雷歌长大的",70],["BV1fRxCeLEtK","雷剧情",9817,10189,"英姿飒爽的武将",100],["BV1fRxCeLEtK","雷剧情",11980,12365,"听到观众的喝彩声",120],["BV1fRxCeLEtK","雷剧情",12934,13223,"在我心底生根发芽",130],["BV1fRxCeLEtK","雷剧情",13356,13607,"雷剧还像一位启蒙老师",135],["BV1fRxCeLEtK","雷剧情",13878,14122,"在我们雷州流行一句话",140],["BV1fRxCeLEtK","雷剧情",14390,14669,"说明它曲调通俗易懂",145],["BV1fRxCeLEtK","雷剧情",14892,15136,"雷剧彰显“雷”的特点",150],["BV1fRxCeLEtK","雷剧情",15961,16170,"教我公正无私",160],["BV1fRxCeLEtK","雷剧情",16425,16637,"教我们谁说女子不如男",165],["BV1fRxCeLEtK","雷剧情",17897,18135,"人就骂他是“陈世美”",180],["BV1fRxCeLEtK","雷剧情",18496,18746,"这口口相传的雷州歌艺术",185],["BV1fRxCeLEtK","雷剧情",20358,20596,"每天睡眠严重不足",205],["BV1fRxCeLEtK","雷剧情",21795,22023,"鞭炮齐鸣",220],["BV1fRxCeLEtK","雷剧情",22048,22516,"穿红袍的状元郎竟变成了我自己",225],["BV1fRxCeLEtK","雷剧情",25916,26157,"一举成名天下扬",260],["BV1fRxCeLEtK","雷剧情",26329,26522,"我的眼角还留着激动的眼汁",265],["BV1fRxCeLEtK","雷剧情",28483,28884,"雷剧点燃了我的斗志",285],["BV1fRxCeLEtK","雷剧情",28912,29194,"现在我终于圆了大学梦",290],["BV1fRxCeLEtK","雷剧情",29491,29824,"我立志将来回到家乡为教育做贡献",295],["BV1fRxCeLEtK","雷剧情",29884,30164,"我要让雷剧走进我的课堂",300],["BV1fRxCeLEtK","雷剧情",30188,30784,"台词美",305],["BV1fRxCeLEtK","雷剧情",30809,31152,"我要潜移默化地运用“雷剧思政”",310],["BV1fRxCeLEtK","雷剧情",31516,32183,"我更希望雷剧能够守住这一方舞台",320],["BV1fRxCeLEtK","雷剧情",32208,32810,"在传承中不断的坚守创新",325],["BV1fRxCeLEtK","雷剧情",32825,33095,"开出独特的花朵",330],["BV1xKxseTEvK","起跑线",2755,3060,"手里揣着这份沉甸甸的大学录取通知书",30],["BV1xKxseTEvK","起跑线",3305,3703,"欢欢喜喜地冲回屋大声的喊",35],["BV1xKxseTEvK","起跑线",4412,4615,"我能感受到此时此刻",45],["BV1xKxseTEvK","起跑线",5398,5556,"他们两人笑起来时脸上的皱纹",55],["BV1xKxseTEvK","起跑线",6438,6663,"是拿我父母的青春来交换的",65],["BV1xKxseTEvK","起跑线",7968,8167,"我爸脸上沉重的",80],["BV1xKxseTEvK","起跑线",9491,9648,"家底也使空了",95],["BV1xKxseTEvK","起跑线",10899,11076,"我妈就因为脑出血瘫痪在家",110],["BV1xKxseTEvK","起跑线",11363,11578,"这九年来每天高昂的药费、治疗费",115],["BV1xKxseTEvK","起跑线",13904,14148,"我心里感到多么的绝望和无助吗",140],["BV1xKxseTEvK","起跑线",15984,16180,"雷州商会陈华忠先生和几位企业家",160],["BV1xKxseTEvK","起跑线",16969,17226,"我们商会会在资金上给你一些帮助",170],["BV1xKxseTEvK","起跑线",17977,18160,"也就是这个起跑线行动",180],["BV1xKxseTEvK","起跑线",18278,19204,"才把我从绝望的边缘拉回来",185],["BV1xKxseTEvK","起跑线",19817,20109,"广州市雷州文化研究会",200],["BV1xKxseTEvK","起跑线",20128,20615,"贫困学子完成学业",205],["BV1xKxseTEvK","起跑线",21283,21591,"350名雷州贫困学子",215],["BV1xKxseTEvK","起跑线",23260,23556,"我非常感谢起跑线行动给我的帮助",235],["BV1xKxseTEvK","起跑线",23897,24074,"她是一种大爱的精神",240],["BV1xKxseTEvK","起跑线",24201,24570,"她是雷州人回报家乡的一种行动代表",245],["BV1xKxseTEvK","起跑线",24636,25344,"我也会跟着她一起“跑起来”",250],["BV1suxseNEtU","守护龙门",2128,2746,"“执子之手与子偕老”的爱情故事",25],["BV1suxseNEtU","守护龙门",3408,3623,"也是咱雷州人的会客厅",35],["BV1suxseNEtU","守护龙门",5792,6132,"湛江中心人民医院",60],["BV1suxseNEtU","守护龙门",6876,7175,"赶往雷州龙门镇连夜全员核酸",70],["BV1suxseNEtU","守护龙门",7446,7680,"一场龙门疫情保卫战",75],["BV1suxseNEtU","守护龙门",8896,9261,"300几名警察日夜把守28个关卡",90],["BV1suxseNEtU","守护龙门",11472,11738,"咱雷州总是",115],["BV1suxseNEtU","守护龙门",11904,12269,"是他们点燃了咱雷州",120],["BV1suxseNEtU","守护龙门",15769,16042,"一座城市就是靠这些英雄",160],["BV1suxseNEtU","守护龙门",16464,16724,"照亮雷州前行的道路",165],["BV1suxseNEtU","守护龙门",18128,18861,"18个镇",185],["BV1suxseNEtU","守护龙门",18876,19232,"把一批又一批的物资",190],["BV1suxseNEtU","守护龙门",19280,19623,"和400名志愿者同志送到千家万户",195],["BV1suxseNEtU","守护龙门",20310,20551,"才能有了4月18号早上9点钟",205],["BV1suxseNEtU","守护龙门",21462,21735,"一个小时内赶往疫区的“雷人”速度",215],["BV1suxseNEtU","守护龙门",22956,23188,"也要打电话协调工作的勇敢",230],["BV1suxseNEtU","守护龙门",23321,23549,"乡亲们、同学们、嘉宾们",235],["BV1suxseNEtU","守护龙门",23619,24045,"却是咱雷州的心脏和血管",240],["BV1suxseNEtU","守护龙门",24358,24570,"龙门的疫情不仅仅是龙门的事情",245],["BV1suxseNEtU","守护龙门",25395,25693,"更是守护咱老百姓生命健康与安全",255],["BV1suxseNEtU","守护龙门",25779,26167,"团结、勤奋、奉献",260],["BV1suxseNEtU","守护龙门",26534,27130,"咱雷州城市发展的劲头和梦想",270],["BV1mAxseMEcp","重塑元宵节",1811,2004,"千门开锁万灯明",20],["BV1mAxseMEcp","重塑元宵节",2320,2989,"故乡一次次的元宵盛况",25],["BV1mAxseMEcp","重塑元宵节",3011,3636,"还有家家户户喜庆热烈的鞭炮声",35],["BV1mAxseMEcp","重塑元宵节",4598,5136,"最令人印象深刻的就是“游人”啦",50],["BV1mAxseMEcp","重塑元宵节",5731,6551,"有艳丽耀眼的腰鼓队",60],["BV1mAxseMEcp","重塑元宵节",7289,7520,"传统民俗项目",75],["BV1mAxseMEcp","重塑元宵节",8780,9194,"欢喜极了围在家门口",90],["BV1mAxseMEcp","重塑元宵节",9462,10032,"每次就像是看一场盛大的电影一样",95],["BV1mAxseMEcp","重塑元宵节",11817,12157,"改变了我熟悉的一切",120],["BV1mAxseMEcp","重塑元宵节",12268,12592,"街上的行人突然变少去",125],["BV1mAxseMEcp","重塑元宵节",12656,13053,"往年的元宵活动一下子消失无迹",130],["BV1mAxseMEcp","重塑元宵节",13110,13552,"有的只是冰冷的口罩",135],["BV1mAxseMEcp","重塑元宵节",14480,14672,"我们也越来越有共识",145],["BV1mAxseMEcp","重塑元宵节",15481,15968,"如何能够让我们的元宵节",155],["BV1mAxseMEcp","重塑元宵节",15990,16160,"更加地融入这个生活场景",160],["BV1mAxseMEcp","重塑元宵节",16313,16688,"一个新思考新期望",165],["BV1mAxseMEcp","重塑元宵节",16969,17514,"我们都知道",170],["BV1mAxseMEcp","重塑元宵节",17868,18064,"做到线上线下相结合",180],["BV1mAxseMEcp","重塑元宵节",19494,19924,"比如说",195],["BV1mAxseMEcp","重塑元宵节",20457,20695,"然后通过多媒体传播给家家户户",205],["BV1mAxseMEcp","重塑元宵节",20867,21463,"我们做不了什么",210],["BV1mAxseMEcp","重塑元宵节",21785,22061,"人们心与心的距离",220],["BV1mAxseMEcp","重塑元宵节",22112,22778,"和他们聊下天",225],["BV1mAxseMEcp","重塑元宵节",22793,23012,"在家中把酒言欢",230],["BV1mAxseMEcp","重塑元宵节",23072,23965,"咱可以把一盏又一盏的灯笼",235],["BV1mAxseMEcp","重塑元宵节",24944,25687,"愿山河无恙",250],["BV1qZxCeVEhh","感雷州师恩",1129,1565,"传雷州乡情",15],["BV1qZxCeVEhh","感雷州师恩",1817,2048,"感雷州师恩，传雷州师德",20],["BV1qZxCeVEhh","感雷州师恩",2492,2711,"我想到了一条歌子",25],["BV1qZxCeVEhh","感雷州师恩",8428,8810,"记得高一第二学期",85],["BV1qZxCeVEhh","感雷州师恩",8828,9232,"因为那个寒假我没有找到工作",90],["BV1qZxCeVEhh","感雷州师恩",9990,10327,"大家不知",100],["BV1qZxCeVEhh","感雷州师恩",10358,10650,"当年我妈不小心跌手脚腕断去",105],["BV1qZxCeVEhh","感雷州师恩",10976,11325,"没想到没过多久",110],["BV1qZxCeVEhh","感雷州师恩",11385,11658,"当年我们欠了左邻居好多钱",115],["BV1qZxCeVEhh","感雷州师恩",11987,12580,"俗话说得对",120],["BV1qZxCeVEhh","感雷州师恩",12867,13152,"都是欢欢喜喜去上学",130],["BV1qZxCeVEhh","感雷州师恩",13888,14180,"在回校报到的最后一个晚上",140],["BV1qZxCeVEhh","感雷州师恩",16483,16637,"你先回学校报道呐",165],["BV1qZxCeVEhh","感雷州师恩",17772,18250,"我几乎什么都不管就冲回了学校",180],["BV1qZxCeVEhh","感雷州师恩",18348,18650,"我继续了我的求学之路",185],["BV1qZxCeVEhh","感雷州师恩",18700,19140,"也帮了我很多",190],["BV1qZxCeVEhh","感雷州师恩",19347,19524,"我处于崩溃的边缘",195],["BV1qZxCeVEhh","感雷州师恩",19545,20266,"我才可以顺利度过那段艰难的岁月",200],["BV1qZxCeVEhh","感雷州师恩",20448,21034,"他也专门为我制定了数学科提升计划",205],["BV1qZxCeVEhh","感雷州师恩",21049,21632,"也同样帮助着其他好多学生",215],["BV1qZxCeVEhh","感雷州师恩",21734,22413,"每次晚自修",220],["BV1qZxCeVEhh","感雷州师恩",22912,23181,"他还什么时候都开玩笑地",230],["BV1qZxCeVEhh","感雷州师恩",23756,24004,"我也心存感激",240],["BV1qZxCeVEhh","感雷州师恩",25616,26087,"就是在他们的引导下逐步建立起来的",260],["BV1qZxCeVEhh","感雷州师恩",27472,28084,"现在回头想一想",275],["BV1qZxCeVEhh","感雷州师恩",28121,28532,"就绝对没有我的本科梦",285],["BV1qZxCeVEhh","感雷州师恩",28547,29149,"就绝对没有我的",290],["BV1qZxCeVEhh","感雷州师恩",29385,29725,"对我的关心跟栽培",295],["BV1qZxCeVEhh","感雷州师恩",29747,30157,"感谢雷州大地给予我的一切",300],["BV1qZxCeVEhh","感雷州师恩",30499,31431,"如今的我即将成为一名光荣的人民教师",305],["BV1qZxCeVEhh","感雷州师恩",31443,31908,"我将永远传承雷州老师",315],["BV1qZxCeVEhh","感雷州师恩",32028,32820,"同时",325],["BV1qZxCeVEhh","感雷州师恩",33363,33581,"合格建设者跟可靠接班人",335],["BV1inxCezE33","那一刻我的世界春暖花开",476,906,"例如讲",5],["BV1inxCezE33","那一刻我的世界春暖花开",937,1543,"在这些人中",10],["BV1inxCezE33","那一刻我的世界春暖花开",1776,2125,"各位乡亲",20],["BV1inxCezE33","那一刻我的世界春暖花开",2150,2650,"那一刻我的世界春暖花开",25],["BV1inxCezE33","那一刻我的世界春暖花开",3276,3760,"希望妈妈能按时来接我跟我老弟",35],["BV1inxCezE33","那一刻我的世界春暖花开",3808,4122,"那是我小学时经常发生的事情",40],["BV1inxCezE33","那一刻我的世界春暖花开",4828,5050,"但我却开心不起来",50],["BV1inxCezE33","那一刻我的世界春暖花开",5132,5552,"我的心非常难受",55],["BV1inxCezE33","那一刻我的世界春暖花开",6899,7124,"就在我感到又要失望的时候",70],["BV1inxCezE33","那一刻我的世界春暖花开",7152,7818,"我感到我的世界顿时春暖花开",75],["BV1inxCezE33","那一刻我的世界春暖花开",7868,8151,"只见妈妈三步并做两步走过来说",80],["BV1inxCezE33","那一刻我的世界春暖花开",8937,9335,"望着妈妈那瘦小的身躯",90],["BV1inxCezE33","那一刻我的世界春暖花开",9363,9744,"雨水打在她的身上",95],["BV1inxCezE33","那一刻我的世界春暖花开",9763,10116,"一步一步渐行渐远",100],["BV1inxCezE33","那一刻我的世界春暖花开",10364,10576,"其实她也挺不容易的",105],["BV1inxCezE33","那一刻我的世界春暖花开",10720,11188,"回家饭都不能按时吃",110],["BV1inxCezE33","那一刻我的世界春暖花开",11430,11751,"然后并按时打电话回来叫我们吃饭",115],["BV1inxCezE33","那一刻我的世界春暖花开",11766,12055,"他们每次都不舍得买新衣服给自己",120],["BV1inxCezE33","那一刻我的世界春暖花开",13001,13664,"照顾好我的亲人",135],["BV1inxCezE33","那一刻我的世界春暖花开",14348,14506,"我们日日都念你哦",145],["BV1inxCezE33","那一刻我的世界春暖花开",15433,15610,"原来",155],["BV1inxCezE33","那一刻我的世界春暖花开",16886,17146,"爸妈在变老",170],["BV1inxCezE33","那一刻我的世界春暖花开",17206,17626,"我想回雷州发展的决心更加坚定",175],["BV1inxCezE33","那一刻我的世界春暖花开",17747,18240,"为什么那么执着于回雷州",180],["BV1inxCezE33","那一刻我的世界春暖花开",18265,18596,"也可以把他们接到广州啊",185],["BV1inxCezE33","那一刻我的世界春暖花开",18828,19101,"对于爸妈来说",190],["BV1inxCezE33","那一刻我的世界春暖花开",19296,19616,"我也不离开雷州",195],["BV1inxCezE33","那一刻我的世界春暖花开",19904,20154,"我陪他们变老",200],["BV1inxCezE33","那一刻我的世界春暖花开",20432,20829,"没有上海的车水马龙",205],["BV1inxCezE33","那一刻我的世界春暖花开",20864,21085,"但我却对家人爱得热切",210],["BV1inxCezE33","那一刻我的世界春暖花开",21369,21885,"有我爱的人",215],["BV1inxCezE33","那一刻我的世界春暖花开",23008,23552,"包括今天在这里参加演讲",235],["BV1inxCezE33","那一刻我的世界春暖花开",23939,24202,"还有回雷州当一名人民教师",240],["BV1inxCezE33","那一刻我的世界春暖花开",25340,25674,"多陪陪我们的爸妈",255],["BV1inxCezE33","那一刻我的世界春暖花开",26281,26532,"到处都会春暖花开",265],["BV1ofxCekESj","尽全力，只为雷州",1491,1773,"南国一颗冉冉升起的明珠",15],["BV1ofxCekESj","尽全力，只为雷州",2416,2666,"小时候经常和爷爷奶奶生活的我",25],["BV1ofxCekESj","尽全力，只为雷州",2694,3114,"关于家乡的历史人物故事",30],["BV1ofxCekESj","尽全力，只为雷州",3926,4151,"小时候我不是很懂其中的意思",40],["BV1ofxCekESj","尽全力，只为雷州",4688,5002,"慢慢我悟出了故事中的道理",50],["BV1ofxCekESj","尽全力，只为雷州",5315,5719,"告诉我们读书要认真",55],["BV1ofxCekESj","尽全力，只为雷州",5744,6160,"做人就要做公正廉明之人",60],["BV1ofxCekESj","尽全力，只为雷州",6192,6509,"告诉我们",65],["BV1ofxCekESj","尽全力，只为雷州",7955,8372,"他们都是用尽自己毕生心血",80],["BV1ofxCekESj","尽全力，只为雷州",8387,8660,"更为后世的雷州儿女做出了榜样",85],["BV1ofxCekESj","尽全力，只为雷州",8969,9460,"新时代的雷州人已从前辈手中",90],["BV1ofxCekESj","尽全力，只为雷州",9689,10167,"用文字传承了雷州方言文化",100],["BV1ofxCekESj","尽全力，只为雷州",11920,12135,"他们都尽了自己的全力为雷州",120],["BV1ofxCekESj","尽全力，只为雷州",13347,13508,"那么作为普通老百姓的我们",135],["BV1ofxCekESj","尽全力，只为雷州",13993,14384,"俗话说",140],["BV1ofxCekESj","尽全力，只为雷州",14483,14759,"清明时节",145],["BV1ofxCekESj","尽全力，只为雷州",15360,15722,"雷州人民心往一处想",155],["BV1ofxCekESj","尽全力，只为雷州",16899,17088,"日夜守护的公安干警",170],["BV1ofxCekESj","尽全力，只为雷州",17340,17562,"不忘初心的党员干部",175],["BV1ofxCekESj","尽全力，只为雷州",17945,18205,"他们尽了全力去守护雷州",180],["BV1ofxCekESj","尽全力，只为雷州",18780,19072,"我加入了雷州市大学生志愿者联合会",190],["BV1ofxCekESj","尽全力，只为雷州",19280,19623,"带去了宣传防范毒品的意识",195],["BV1ofxCekESj","尽全力，只为雷州",20864,21223,"我认为作为新时代的雷州人",210],["BV1ofxCekESj","尽全力，只为雷州",21241,21572,"为雷州做一些有意义的事情",215],["BV1ofxCekESj","尽全力，只为雷州",22419,22586,"当我坐上离乡的高铁",225],["BV1ofxCekESj","尽全力，只为雷州",22838,23184,"不禁让我想起小时候听过的一句雷歌",230],["BV1ofxCekESj","尽全力，只为雷州",24032,24756,"长大学成状元郎",245],["BV1ofxCekESj","尽全力，只为雷州",26969,27172,"此生无悔入中国",270],["BV1ofxCekESj","尽全力，只为雷州",27891,28272,"尽自己最大的力量",280],["BV1ofxCekESj","尽全力，只为雷州",28291,28621,"而不懈奋斗",285],["BV1zRxCeLE5N","家与乡情",460,682,"今天我想谈的主题是",5],["BV1zRxCeLE5N","家与乡情",716,1268,"就像船只停泊的港湾",10],["BV1zRxCeLE5N","家与乡情",1865,2052,"就是幸福",20],["BV1zRxCeLE5N","家与乡情",2902,3546,"是破烂、落后",30],["BV1zRxCeLE5N","家与乡情",3580,4208,"一到下雨天",40],["BV1zRxCeLE5N","家与乡情",4579,5005,"识活欢喜",50],["BV1zRxCeLE5N","家与乡情",5840,6218,"他真的是在那里能住多久就住多久",60],["BV1zRxCeLE5N","家与乡情",6902,7175,"为什么他会时不时离开城市的宅",70],["BV1zRxCeLE5N","家与乡情",7203,7652,"连厕所还是公共露天厕所",75],["BV1zRxCeLE5N","家与乡情",7894,8058,"城市的宅是家",80],["BV1zRxCeLE5N","家与乡情",8364,8573,"环境是更差的宅是他们的家",85],["BV1zRxCeLE5N","家与乡情",9366,9712,"一个累了就可以回去休息的地方",95],["BV1zRxCeLE5N","家与乡情",9974,10199,"最近几年",100],["BV1zRxCeLE5N","家与乡情",10284,10589,"非常漂亮豪华的房屋",105],["BV1zRxCeLE5N","家与乡情",10816,11207,"他们甚至在家配置了冰箱、洗衣机",110],["BV1zRxCeLE5N","家与乡情",12387,12596,"愿意回来过年、过节",125],["BV1zRxCeLE5N","家与乡情",13392,13703,"我感觉我对爸爸那种恋乡情结",135],["BV1zRxCeLE5N","家与乡情",13718,14279,"有了一个更加深刻的认识",140],["BV1zRxCeLE5N","家与乡情",14339,14583,"其实就是自己情感寄托的地方",145],["BV1zRxCeLE5N","家与乡情",14880,15143,"无论是怎样的家",150],["BV1zRxCeLE5N","家与乡情",15804,16032,"我们雷州人都爱家",160],["BV1zRxCeLE5N","家与乡情",16896,17364,"而且还安置了在湛江",170],["BV1zRxCeLE5N","家与乡情",17427,17783,"在西湖广场我也见到",175],["BV1zRxCeLE5N","家与乡情",17820,18250,"雷州石狗等等的情况介绍",180],["BV1zRxCeLE5N","家与乡情",18915,19450,"可以让更多的年轻人和外地人",190],["BV1zRxCeLE5N","家与乡情",21408,21584,"才能有一种归属感",215],["BV1zRxCeLE5N","家与乡情",23484,23815,"雷州永远欢迎我们",235],["BV1hB4y1S7oa","远去是为了更好的归来",1321,1559,"远去是为了更好的归来",15],["BV1hB4y1S7oa","远去是为了更好的归来",2291,2602,"在这座半岛上产生了雷州文化",25],["BV1hB4y1S7oa","远去是为了更好的归来",2656,3156,"每一代雷州子女的呕心沥血",30],["BV1hB4y1S7oa","远去是为了更好的归来",3622,4100,"有所担当的青年",40],["BV1hB4y1S7oa","远去是为了更好的归来",4284,4743,"是时候落在我们青年人身上了",45],["BV1hB4y1S7oa","远去是为了更好的归来",4796,5194,"需要更多更优秀的雷州人",50],["BV1hB4y1S7oa","远去是为了更好的归来",5430,5687,"那么，现在究竟需要哪些雷州人呢",55],["BV1hB4y1S7oa","远去是为了更好的归来",9862,10314,"对其它同学来讲是一件非常小的事情",100],["BV1hB4y1S7oa","远去是为了更好的归来",10358,10612,"但是对我来讲非常重要",105],["BV1hB4y1S7oa","远去是为了更好的归来",10662,11095,"我数学仅考了66分",110],["BV1hB4y1S7oa","远去是为了更好的归来",11430,11661,"因为我一个小小的疑问",115],["BV1hB4y1S7oa","远去是为了更好的归来",11920,12397,"我觉得老师的做法",120],["BV1hB4y1S7oa","远去是为了更好的归来",12713,13005,"是每一个老师都做得到的",130],["BV1hB4y1S7oa","远去是为了更好的归来",13187,13783,"还选择去帮助他人",135],["BV1hB4y1S7oa","远去是为了更好的归来",13862,14026,"在2004年的时候",140],["BV1hB4y1S7oa","远去是为了更好的归来",14483,14813,"报名读书",145],["BV1hB4y1S7oa","远去是为了更好的归来",14880,15149,"如果老师有钱就好了",150],["BV1hB4y1S7oa","远去是为了更好的归来",16848,17296,"大家讲这个是不是“无私”",170],["BV1hB4y1S7oa","远去是为了更好的归来",17942,18103,"讲是“桃李满天下”也不过分",180],["BV1hB4y1S7oa","远去是为了更好的归来",18396,18666,"我这位老师毕业于湛江岭南师范学院",185],["BV1hB4y1S7oa","远去是为了更好的归来",18876,19072,"她本来有机会在城市上教初中",190],["BV1hB4y1S7oa","远去是为了更好的归来",19331,19543,"但是她想为我们雷州做些什么",195],["BV1hB4y1S7oa","远去是为了更好的归来",21059,21549,"她诠释了作为一位老师的真理",215],["BV1hB4y1S7oa","远去是为了更好的归来",21779,22365,"她叫我们要去外面看下外面的世界",220],["BV1hB4y1S7oa","远去是为了更好的归来",22624,23018,"教育了一代又一代",230],["BV1hB4y1S7oa","远去是为了更好的归来",23417,23911,"建设我们更美好的雷州",235],["BV1hB4y1S7oa","远去是为了更好的归来",24236,24615,"需要保护我们雷州的雷州警察",245],["BV1hB4y1S7oa","远去是为了更好的归来",24633,25325,"需要我们吃得饱吃得胀的雷州农民",250],["BV1hB4y1S7oa","远去是为了更好的归来",26947,27386,"新思想、新文化、新技能",270],["BV1hB4y1S7oa","远去是为了更好的归来",27587,28548,"带回来雷州教给我们的后代",280],["BV1hB4y1S7oa","远去是为了更好的归来",28854,29018,"无论我们行到哪",290],["BV1hB4y1S7oa","远去是为了更好的归来",29456,30039,"既然长辈已经把建设更美好的雷州",295],["BV1hB4y1S7oa","远去是为了更好的归来",30086,30884,"听好长辈的教育努力奋斗",305],["BV1hB4y1S7oa","远去是为了更好的归来",30912,31168,"所以让我们一起努力",310],["BV1Mcxse6EBu","东井模式",892,1303,"雷州市松竹镇东井村",10],["BV1Mcxse6EBu","东井模式",2467,2669,"就像咱有一条雷州歌这样唱",25],["BV1Mcxse6EBu","东井模式",3488,3687,"黄金不比黑金贵",35],["BV1Mcxse6EBu","东井模式",3980,4167,"黑金贵人才久长",40],["BV1Mcxse6EBu","东井模式",4220,4592,"像这条歌它就强调了读书的重要性",45],["BV1Mcxse6EBu","东井模式",5196,5700,"也是一个关于读书成才的故事",55],["BV1Mcxse6EBu","东井模式",5939,6640,"“东井模式”就是东井村的有识之士",60],["BV1Mcxse6EBu","东井模式",6956,7328,"搭建子弟会平台",70],["BV1Mcxse6EBu","东井模式",7481,7821,"这个模式被咱雷州人",75],["BV1Mcxse6EBu","东井模式",8934,9236,"它的男主人来自东井村",90],["BV1Mcxse6EBu","东井模式",9974,10256,"就是在这种简单的条件下",100],["BV1Mcxse6EBu","东井模式",10284,10720,"上城读书住宿这个难题",105],["BV1Mcxse6EBu","东井模式",10742,11108,"竟然同时收留了9名东井学子入住",110],["BV1Mcxse6EBu","东井模式",11955,12448,"这对咱来说是一件",120],["BV1Mcxse6EBu","东井模式",13334,13623,"23年间他领来跟送往",135],["BV1Mcxse6EBu","东井模式",13942,14397,"他的目的只有一个",140],["BV1Mcxse6EBu","东井模式",14448,14823,"东井学子曾经有33人",145],["BV1Mcxse6EBu","东井模式",14876,15213,"大部分人在他的帮助下都考上了大学",150],["BV1Mcxse6EBu","东井模式",17398,17956,"更重要的是他这种无私奉献精神",175],["BV1Mcxse6EBu","东井模式",18883,19104,"所以“东井模式”是什么呢",190],["BV1Mcxse6EBu","东井模式",20438,20877,"先后搭建了",205],["BV1Mcxse6EBu","东井模式",21222,21924,"基础建设",215],["BV1Mcxse6EBu","东井模式",21961,22580,"仅05年到21年",220],["BV1Mcxse6EBu","东井模式",23427,23885,"据不完全统计",235],["BV1Mcxse6EBu","东井模式",23907,24381,"“东井模式”影响力不断扩大",240],["BV1Mcxse6EBu","东井模式",24416,24647,"“东井模式”是什么呢",245],["BV1Mcxse6EBu","东井模式",26332,26618,"村里做戏8点钟开场",265],["BV1Mcxse6EBu","东井模式",26995,27383,"后来通过参加",270],["BV1Mcxse6EBu","东井模式",27401,27754,"在跟村的兄弟姐妹们",275],["BV1Mcxse6EBu","东井模式",27779,28090,"我才知道外面的世界是多么的广大",280],["BV1Mcxse6EBu","东井模式",28969,29399,"通过我的努力",290],["BV1Mcxse6EBu","东井模式",29907,30199,"我深刻地领悟到",300],["BV1Mcxse6EBu","东井模式",30515,31325,"又鼓励咱年轻一代吃水不忘挖井人",310],["BV1Mcxse6EBu","东井模式",31353,31888,"又鼓励咱年轻一代",315],["BV1Mcxse6EBu","东井模式",32908,33581,"让咱更多雷州人接触到“东井模式”",330],["BV1Mcxse6EBu","东井模式",34470,34749,"我要做“东井模式”的传承人",345],["BV1t2x4e2ExG","做雷州学子的引路人",380,570,"今天我演讲的题目是",5],["BV1t2x4e2ExG","做雷州学子的引路人",1497,1757,"因为读书才能改变命运",15],["BV1t2x4e2ExG","做雷州学子的引路人",2412,2583,"我的身边也有这种例子",25],["BV1t2x4e2ExG","做雷州学子的引路人",2988,3152,"那是个真正的农村",30],["BV1t2x4e2ExG","做雷州学子的引路人",3388,3616,"打零工过生活",35],["BV1t2x4e2ExG","做雷州学子的引路人",3971,4384,"除了盐不用自己生产",40],["BV1t2x4e2ExG","做雷州学子的引路人",5340,5543,"改变命运只能靠读书",55],["BV1t2x4e2ExG","做雷州学子的引路人",7907,8144,"每个班人数通常不到30人",80],["BV1t2x4e2ExG","做雷州学子的引路人",8988,9184,"到现在",90],["BV1t2x4e2ExG","做雷州学子的引路人",9913,10164,"我深切感受到雷州教育的困难",100],["BV1t2x4e2ExG","做雷州学子的引路人",10499,10685,"每年毕业超过一千名学生",105],["BV1t2x4e2ExG","做雷州学子的引路人",11174,11543,"我对于未来没有明确的规划",115],["BV1t2x4e2ExG","做雷州学子的引路人",12364,12519,"不理解为什么要读书",125],["BV1t2x4e2ExG","做雷州学子的引路人",12985,13168,"在初二升初三的暑假时",130],["BV1t2x4e2ExG","做雷州学子的引路人",13942,14151,"他得闲的时候也带我去听讲座",140],["BV1t2x4e2ExG","做雷州学子的引路人",14217,14506,"他带我去大学城的广东科技馆",145],["BV1t2x4e2ExG","做雷州学子的引路人",14873,15140,"里面有很多新奇有趣的实验仪器",150],["BV1t2x4e2ExG","做雷州学子的引路人",15187,15508,"这些仪器用有趣的方式展示科学原理",155],["BV1t2x4e2ExG","做雷州学子的引路人",16326,16688,"在快乐地追逐打闹",165],["BV1t2x4e2ExG","做雷州学子的引路人",17376,17642,"我开始比以前更加努力学习",175],["BV1t2x4e2ExG","做雷州学子的引路人",17676,18048,"我想去看一看外面更广阔的世界",180],["BV1t2x4e2ExG","做雷州学子的引路人",18809,19047,"高考又考上广东外语外贸大学",190],["BV1t2x4e2ExG","做雷州学子的引路人",19427,19783,"我感谢我的大哥",195],["BV1t2x4e2ExG","做雷州学子的引路人",20329,20564,"还有甚多的雷州学子",205],["BV1t2x4e2ExG","做雷州学子的引路人",20803,21082,"甚至初中就放弃了学业",210],["BV1t2x4e2ExG","做雷州学子的引路人",21446,21639,"我回到家乡参加“三下乡”活动",215],["BV1t2x4e2ExG","做雷州学子的引路人",22345,22596,"我发现家乡的基础教育情况不容乐观",225],["BV1t2x4e2ExG","做雷州学子的引路人",22969,23322,"有的小学",230],["BV1t2x4e2ExG","做雷州学子的引路人",23360,23530,"但是学生越来越少",235],["BV1t2x4e2ExG","做雷州学子的引路人",23939,24180,"又与城市的学校差距非常大",240],["BV1t2x4e2ExG","做雷州学子的引路人",24956,25197,"乡村振兴的前提是教育振兴",250],["BV1t2x4e2ExG","做雷州学子的引路人",25414,25578,"何谈雷州的发展",255],["BV1t2x4e2ExG","做雷州学子的引路人",25923,26157,"有很多有心人正在为此付出行动",260],["BV1t2x4e2ExG","做雷州学子的引路人",26995,27386,"他们回到家乡",270],["BV1t2x4e2ExG","做雷州学子的引路人",27430,27696,"帮助了一批又一批的莘莘学子",275],["BV1t2x4e2ExG","做雷州学子的引路人",28403,28608,"一个灵魂唤醒另一个灵魂",285],["BV1t2x4e2ExG","做雷州学子的引路人",28915,29104,"发挥乡人互助的精神",290],["BV1t2x4e2ExG","做雷州学子的引路人",29792,30055,"这片土地承载着我太多的感情",300],["BV1t2x4e2ExG","做雷州学子的引路人",30396,30653,"为咱雷州的父老乡亲民生加幸福",305],["BV1YY411K7j1","方言演讲比赛宣传片",953,1322,"雷州方言是雷州文化的重要标志",10],["BV1YY411K7j1","方言演讲比赛宣传片",1385,1770,"雷州人责无旁贷",15],["BV1YY411K7j1","方言演讲比赛宣传片",1968,2132,"让我们共同承担这一历史的重任",20],["BV1YY411K7j1","方言演讲比赛宣传片",2473,2861,"让雷州文化的优良传统发扬光大",25],["BV1YY411K7j1","方言演讲比赛宣传片",3536,3789,"我们在外面总是讲英语",37],["BV1YY411K7j1","方言演讲比赛宣传片",4198,4509,"但是回到家就一定要讲雷州话",42],["BV1YY411K7j1","方言演讲比赛宣传片",4553,4791,"若是无讲雷州话",47],["BV1YY411K7j1","方言演讲比赛宣传片",5664,5952,"这个雷州文化一定",57],["BV1YY411K7j1","方言演讲比赛宣传片",8051,8282,"在美国我也有教外国朋友",82],["BV1YY411K7j1","方言演讲比赛宣传片",13936,14167,"祝雷州越来越好",140],["BV1YY411K7j1","方言演讲比赛宣传片",15062,15578,"我是雷州人",151],["BV1YY411K7j1","方言演讲比赛宣传片",16188,16388,"我爱雷州",162],["BV1YY411K7j1","方言演讲比赛宣传片",23328,23853,"原来方言是个人的文化底色",234],["BV1YY411K7j1","方言演讲比赛宣传片",24217,24548,"传播雷州好故事",244],["BV1YY411K7j1","方言演讲比赛宣传片",24889,25056,"唱响名城古韵",250],["BV1YY411K7j1","方言演讲比赛宣传片",26012,26407,"我将带领团队的学生",261],["BV1YY411K7j1","方言演讲比赛宣传片",26688,27159,"为我们火热的青春诗和歌",271],["BV1p24BegE6U","第十级雷州话",390,557,"因为雷州话好多字",5],["BV1p24BegE6U","第十级雷州话",1024,1540,"但是外地人听着很难理解",15],["BV1p24BegE6U","第十级雷州话",4329,4596,"压缩着来的",45],["BV1p24BegE6U","第十级雷州话",5862,6100,"下次不和你讲了",60],["BV1p24BegE6U","第十级雷州话",8841,9184,"都可以连成个小笑话",90],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",476,874,"用另一种方式与故乡紧紧相连",5],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",969,1428,"余光中先生在他中年的时候",10],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",2707,3082,"喝着每一口水",30],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",3468,3680,"现在，我离别故乡在外求学",35],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",4649,5130,"寻找与故乡新的链接",50],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",5459,5652,"给你14日",55],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",5913,6119,"我又可以读完一本厚厚的小说",60],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",6179,6551,"我可以去一个网红景点深度畅游",65],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",7472,7840,"那14日中",75],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",8499,8836,"到雷州艺术文化",85],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",8867,9226,"再到非物质文化遗产",90],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",9296,9664,"雷州文化的魅力当中",95],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",9900,10148,"有这么一段对话让我印象深刻",100],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",10220,10535,"一群9岁的小朋友们跑来问我",105],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",12230,12525,"也有一群大学生哥哥姐姐来给我讲课",125],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",13452,13789,"突然",135],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",13827,14189,"那等我读大学了",140],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",14307,14612,"老师随时欢迎你们",145],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",15321,16087,"去点燃更多人内心的光",155],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",16156,16954,"看望孤寡老人",165],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",17401,17744,"在用我们的方式与故乡重新相连",175],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",17862,18087,"在为故乡奉献的道路上",180],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",18377,18759,"还有许许多多的雷州人",185],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",19904,20250,"研发一个走向世界的雷州话软件",200],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",20297,20554,"还有雷州文化正能量俱乐部",205],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",21414,21591,"也许有人讲",215],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",21884,22208,"但是我没有很多钱",220],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",22668,23431,"不在于贡献大小",230],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",23961,24532,"又或者和今天一样",240],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",24857,25143,"这些都是我们与故乡的连接啊",250],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",25465,26077,"我们用点滴的行动",255],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",26134,26567,"但一群人的力量是无穷的",265],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",26636,27517,"反哺家乡",270],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",27833,28132,"不做一个只会高谈阔论的理想主义者",280],["BV1wS4y1q7di","用另一种方式与故乡紧紧相连",30048,30535,"和故乡紧紧相连",305]];
const speechTopics=[...new Set(speechData.map(r=>r[1]))];
const publicRows=cueRows.concat(speechData.map(([bvid,topic,start,end,text,frame],j)=>({
  bvid,topic,start,end,text,frame,i:cueRows.length+j,source:lessonIndex.sources.length+speechTopics.indexOf(topic),gloss:"",value:"",plain:"",screen:true
})));
const cueByCode = new Map(cueRows.map((c) => [c.code, c]));
const stamp = (cs) =>
  String(Math.floor(cs / 6000)).padStart(2, "0") +
  ":" +
  String(Math.floor(cs / 100) % 60).padStart(2, "0");
const playIcon =
  '<svg class="playMark" width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.7"/><path d="M10 7.5 17 12l-7 4.5Z" fill="currentColor"/></svg>';
const cueDialog = document.querySelector("#cueDialog");
let lessonText = "",
  lessonSource = -1,
  lessonPage = 0;
const lessonLimit = 18;
function cueQuery(input) {
  return norm(
    canonical(
      input
        .replace(
          /^(?:请问|请朗读|播放)|(?:的读音|怎么说|怎么读|的拼音)[？?]?$/g,
          "",
        )
        .trim(),
    ),
  ).replace(/[，。！？、]/g, "");
}
function matchLessons(input, source = -1, pool = cueRows) {
  const q = cueQuery(input),
    alternate = lessonAliases.get(q),
    groups = [[], [], [], [], []];
  for (const c of pool) {
    if (source !== -1 && c.source !== source) continue;
    if (c.screen && q && (c.topic.includes(q) || cueQuery(c.text).includes(q))) groups[3].push(c);
    else if (!q || q === c.text) groups[0].push(c);
    else if (c.gloss === q || alternate === c.text) groups[1].push(c);
    else if (q === c.value || q === c.plain) groups[2].push(c);
    else if (
      c.text.includes(q) ||
      c.gloss.includes(q) ||
      (alternate && c.text.includes(alternate))
    )
      groups[3].push(c);
    else if (c.value.startsWith(q) || c.plain.startsWith(q)) groups[4].push(c);
  }
  // 含字例句以短句为先，避免长段语音掩盖要听的字。
  if (q) groups[3].sort((a, b) => a.text.length - b.text.length);
  return groups.flat();
}
function cueLinks(text, max = 2, allowPhrase = false) {
  let cues = matchLessons(text);
  if (!cues.length && allowPhrase && text.length > 2)
    cues = matchLessons(text.slice(1));
  if (!cues.length) return "";
  return (
    '<div class="cueLinks"><small>听原课</small>' +
    cues
      .slice(0, max)
      .map((c) => cueButton(c, c.text === text ? c.text : "「" + c.text + "」"))
      .join("") +
    "</div>"
  );
}
function cueButton(c, label, extra = "") {
  return (
    '<button class="cueBtn ' +
    extra +
    '" title="在 B 站原课中听「' +
    c.text +
    "」 · " +
    c.topic +
    " " +
    stamp(c.start) +
    '" onclick="hearLesson(' +
    c.i +
    ')">' +
    playIcon +
    label +
    "</button>"
  );
}
function cueCard(c) {
  return (
    '<button class="cueCard" onclick="hearLesson(' +
    c.i +
    ')"><span>' +
    playIcon +
    "<b>" +
    c.text +
    "</b></span><small>" +
    (c.gloss ? "意为「" + c.gloss + "」 · " : "") +
    (c.screen ? "画面字幕 · " : "") + c.topic +
    "　" +
    stamp(c.start) +
    "</small></button>"
  );
}
function restoreLessons() {
  lessonText = "";
  lessonPage = 0;
  lessonSource = -1;
  render(7);
}
const manageAudio = ["localhost","127.0.0.1"].includes(location.hostname) && location.hash === "#manage";
function lessonHome() {
  body.innerHTML =
    stageHeading("听原声", "从一个词听到一整句话") +
    (manageAudio ? localTools() +
    continuousPanel() +
    privateShelf() + sourcePanel() + moreListening() + '<section id="stage108">'+stageList()+'</section>' : "") +
    contrastPanel() +
    quickClips() +
    '<section class="listenStrip"><div class="row"><h2>武山讲雷州话</h2>'+btn("全部 "+speechData.length+" 条","lessonText=\'\';lessonSource=-2;lessonPage=0;lessonHome()")+'</div><div>'+["终极的乡愁是乡音","雷州的白切鸡","我陪他们变老","愿山河无恙"].map(t=>publicRows.find(c=>c.screen&&c.text===t)).filter(Boolean).map(c=>btn(c.text,"hearLesson("+c.i+")")).join("")+'</div></section>' +
    '<p class="sourceIntro">' +
    publicRows.length + " 条原声定位 · 教学 " + cueRows.length + " 条 · 武山讲雷州话 " + speechData.length +
    ' 条。演讲文字来自画面字幕，可能与雷州话口述有差异。</p><input aria-label="搜原声" type="search" maxlength="100" placeholder="搜爸、食饭、汝好、雷州市或拼音"><div id="lessonTabs"></div><div id="cueResults"></div>';
  if (manageAudio) sourceChoices();
  drawSegments();
  showTracks();
  const s = $("#body input[type=search]");
  s.value = lessonText;
  s.oninput = () => {
    lessonText = s.value;
    lessonPage = 0;
    drawLessons();
  };
  drawLessons();
}
function drawLessons() {
  $("#lessonTabs").innerHTML = ["全部", ...lessonIndex.sources.map((s) => s[1])]
    .map((t, i) =>
      btn(
        t,
        "lessonSource=" + (i - 1) + ";lessonPage=0;drawLessons()",
        lessonSource === i - 1,
      ),
    )
    .join("");
  const firstSpeech = lessonIndex.sources.length;
  $("#lessonTabs").insertAdjacentHTML("beforeend", '<select aria-label="武山讲雷州话原片" style="max-width:100%" onchange="lessonSource=Number(this.value);lessonPage=0;drawLessons()"><option value="-1">全部原片</option><option value="-2" '+(lessonSource===-2?"selected":"")+'>武山讲雷州话 · 全部</option>'+speechTopics.map((t,i)=>'<option value="'+(firstSpeech+i)+'" '+(lessonSource===firstSpeech+i?"selected":"")+'>'+t+'</option>').join("")+'</select>');
  const rows = lessonSource===-2 ? matchLessons(lessonText,-1,publicRows).filter(c=>c.screen) : matchLessons(lessonText, lessonSource, publicRows);
  $("#cueResults").innerHTML =
    "<small>找到 " +
    rows.length +
    ' 个片段</small><div class="cueGrid">' +
    rows
      .slice(lessonPage, lessonPage + lessonLimit)
      .map(cueCard)
      .join("") +
    "</div>" +
    (rows.length
      ? pager(rows.length, lessonPage, lessonLimit, "nextLessonPage")
      : "<section>暂无对应的教学片段。可以试试更短的词，或选「全部」。</section>");
}
function nextLessonPage(offset) {
  lessonPage = offset;
  drawLessons();
  $("#lessonTabs").scrollIntoView({ block: "start" });
}
function cueRowMatches(q) {
  const rows = matchLessons(q);
  if (!rows.length || !cueQuery(q)) return "";
  return (
    '<div class="cueLinks searchCues"><small>听原课</small>' +
    rows
      .slice(0, 3)
      .map((c) => cueButton(c, c.text))
      .join("") +
    (rows.length > 3
      ? btn(
          "全部 " + rows.length + " 条",
          "lessonText=query;lessonPage=0;lessonSource=-1;render(7)",
        )
      : "") +
    "</div>"
  );
}
// 对应字头的按钮只指向含该字的原文。不会把“爸爸”与片中单字“爸”标成同音同调。
const clipByWord = new Map();
// 只按画面原文精确匹配。释义、近音字和句中用例均不能顶替单字原声。
const exactCue = new Map();
for (const c of cueRows) if (!exactCue.has(c.text)) exactCue.set(c.text, c);
function lessonFor(w) {
  if (exactCue.has(w.word)) return exactCue.get(w.word);
  if (!clipByWord.has(w.word))
    clipByWord.set(
      w.word,
      matchLessons(w.word).find(
        (c) =>
          c.text.includes(w.word) ||
          c.gloss === w.word ||
          c.text === lessonAliases.get(w.word),
      ) || null,
    );
  return clipByWord.get(w.word);
}
function reviewedMatch(text) {
  // 仅索引当前设备上主动标为候选的完整逐字稿；永远不当标准音。
  if (!packFiles.size) return null;
  try {
    for (const [key, note] of Object.entries(reviews())) {
      if (note.state !== "雷州话候选" || note.text.trim() !== text) continue;
      const [b, p, start] = key.split("-");
      const i = segmentGroups.findIndex((g) => g[0] === b && g[1] === +p);
      if (i < 0 || !packFiles.has(packName(i))) continue;
      const j = segmentGroups[i][3].findIndex(
        (c) => c[0] === +start && c[1] === note.end_ms,
      );
      if (j >= 0) return "segmentChoice=" + i + ";playCut(" + j + ")";
    }
  } catch {}
  return null;
}
function lessonShortcut(w) {
  const c = lessonFor(w);
  const own = !exactCue.has(w.word) && reviewedMatch(w.word);
  if (own)
    return (
      '<button class="quickListen cueBtn" onclick="' +
      own +
      '">本机候选</button>'
    );
  return c
    ? cueButton(
        c,
        c.text === w.word ? "原声" : c.text.includes(w.word) ? "句中" : "相关",
        "quickListen",
      )
    : "";
}
function hearLesson(i, video = false, sequence = null) {
  clearClip();
  const c = publicRows[i];
  if (!c) return;
  stopVoice();
  const seconds = Math.max(0, Math.floor(c.start / 100 - 0.22));
  const original =
    "https://www.bilibili.com/video/" + c.bvid + "/?t=" + seconds;
  const playerUrl =
    "https://player.bilibili.com/player.html?bvid=" +
    c.bvid +
    "&p=1&t=" +
    seconds +
    "&autoplay=1&muted=0&danmaku=0";
  const stage = $("#cueStage");
  // 更换片段和关闭弹窗时都移除 iframe，防止两个原片同时出声。
  stage.replaceChildren();
  stage.innerHTML =
    (c.screen ? "<small>武山讲雷州话 · 画面字幕 · " : "<small>教学原片　·　") +
    c.topic +
    "</small><h2>" +
    c.text +
    "</h2>" +
    (c.gloss ? "<p>普通话　" + c.gloss + "</p>" : "") +
    '<div id="clipFrame"></div><div class="clipControls"><button class="action" onclick="hearLesson(' +
    i +
    ')">重听</button><a href="' +
    original +
    '" target="_blank" rel="noopener noreferrer">在 B 站打开 ↗</a></div><p>听 ' +
    stamp(c.start) +
    " 至 " + stamp(c.end) + " 的示范。原片会继续播放，关闭即停。若未自动播放，请点视频中的播放键。</p><small>文字按教学画面整理，口音和读法待核。原片包含普通话讲解，非逐字审音。</small>";
  if (!cueDialog.open) cueDialog.showModal();
  cueDialog.scrollTop = 0;
  if (c.screen) {
    stage.querySelector("p:last-of-type").textContent = "原片区间 " + stamp(c.start) + " – " + stamp(Math.ceil(c.end/100)*100) + "，字幕画面在 " + stamp(c.frame*100) + "。原片会继续播放，关闭即停。";
    stage.querySelector("small:last-of-type").textContent = "文字来自视频画面，仅供理解语境，尚未逐字听审。";
  }
  if (!c.screen && localPack && !video) {
    const [pos, n] = localPack.clips[c.code];
    clipURL = URL.createObjectURL(
      localPack.file.slice(pos, pos + n, "audio/wav"),
    );
    const player = document.createElement("audio");
    player.src = clipURL;
    player.controls = true;
    player.preload = "auto";
    $("#clipFrame").replaceChildren(player);
    stage.querySelector("p:last-of-type").textContent =
      "本机原声 · " + stamp(c.start) + " 附近。可拖动、重听或循环。";
    const controls = stage.querySelector(".clipControls");
    controls.insertAdjacentHTML(
      "beforeend",
      btn("循环", "loopClip(this)") +
        btn("看原片", "hearLesson(" + i + ",true)"),
    );
    addPace(player, controls);
    if (sequence) {
      const [n, ...rest] = sequence;
      const done = document.createElement("span");
      done.textContent = sequence.length
        ? "还剩 " + sequence.length + " 段"
        : "最后一段";
      controls.append(done);
      if (n !== undefined)
        player.onended = () => {
          if (player.isConnected && cueDialog.open) hearLesson(n, false, rest);
        };
    }
    player.play().catch(() => {});
    return;
  }
  if (navigator.onLine === false) {
    $("#clipFrame").textContent = "当前离线。联网后点「重听」加载教学原片。";
    return;
  }
  const frame = document.createElement("iframe");
  frame.title = c.topic + " · " + c.text;
  frame.allow = "autoplay; fullscreen";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.allowFullscreen = true;
  frame.src = playerUrl;
  $("#clipFrame").append(frame);
}
cueDialog.addEventListener("close", () => $("#cueStage").replaceChildren());
window.addEventListener("pagehide", () => {
  if (cueDialog.open) cueDialog.close();
  $("#cueStage").replaceChildren();
});
function quickClips() {
  const picks = ["BZ01", "D0202", "D0356", "D1095"].map((k) =>
    cueByCode.get(k),
  );
  return (
    '<section class="listenStrip"><div class="row"><h2>听教学原声</h2><button onclick="restoreLessons()">全部 ' +
    publicRows.length +
    " 段　›</button></div><div>" +
    picks.map((c) => cueButton(c, c.text)).join("") +
    "</div><small>点按加载 B 站教学原片，听真人怎么说。</small></section>"
  );
}

// 词语和句子都来自同一部原课。索引只写时间码，播放仍由原站提供。
const listeningSets = [
  ["便宜", "购物", "D0948", "D0958", "D0976", "D0977"],
  ["扫地", "家务", "D0750", "D0779"],
  ["拖地", "家务", "D0752", "D0780"],
  ["超市", "出行", "D0928", "D0916", "D0957"],
  ["买单", "点餐", "D0942", "D0970"],
  ["下课", "学校", "D0697", "D0723"],
  ["煲汤", "厨房", "D0769", "D0792"],
  ["小明", "称呼", "D0783", "D0129", "D0252", "D0447"],
];
// Retain original cue IDs and distinguish positions; these are listening pairs, not verified tone labels.
for (const c of cueRows) {
  if (
    !/^[\p{Script=Han}]{2,5}$/u.test(c.text) ||
    listeningSets.some((a) => a[0] === c.text)
  )
    continue;
  const longer = cueRows.filter(
    (x) =>
      x.source === c.source &&
      x.text.length > c.text.length &&
      x.text.includes(c.text),
  );
  if (longer.length)
    listeningSets.push([
      c.text,
      c.topic,
      c.code,
      ...longer.slice(0, 4).map((x) => x.code),
    ]);
}
let pairChoice = 0;
let recordedRate = 1;
function addPace(audio, controls) {
  const select = document.createElement("select");
  select.setAttribute("aria-label", "原声速度");
  for (const n of [0.75, 0.9, 1]) select.add(new Option(n + "×", n));
  select.value = String(recordedRate);
  audio.preservesPitch = true;
  audio.playbackRate = recordedRate;
  select.onchange = () => {
    audio.playbackRate = recordedRate = Number(select.value);
  };
  controls.append(select);
}
function playSet(index) {
  const ids = listeningSets[index]
    .slice(2)
    .map((id) => cueByCode.get(id)?.i)
    .filter(Number.isInteger);
  if (localPack && ids.length) hearLesson(ids[0], false, ids.slice(1));
}
function contrastPanel() {
  const [word, topic, ...ids] = listeningSets[pairChoice];
  return (
    '<section class="contrast"><div class="row"><h3>连读对照</h3><small>听同一个词在句子里的变化</small></div><div class="switches">' +
    listeningSets
      .slice(0, 6)
      .map(([w], i) => btn(w, "changePair(" + i + ")", pairChoice === i))
      .join("") +
    '<select aria-label="更多连读对照" onchange="changePair(Number(this.value))">' +
    listeningSets
      .map(
        ([w], i) =>
          '<option value="' +
          i +
          '" ' +
          (i === pairChoice ? "selected" : "") +
          ">" +
          w +
          "</option>",
      )
      .join("") +
    "</select>" +
    "</div>" +
    (localPack
      ? btn("连听本组原声", "playSet(pairChoice)")
      : "") +
    '<div class="compare">' +
    ids
      .map((id, j) => {
        const c = cueByCode.get(id),
          i = c.text.indexOf(word);
        const label = c.text.replace(word, "<mark>" + word + "</mark>");
        return (
          "<div><small>" +
          (j === 0
            ? "单独说"
            : i === 0
              ? "放句首"
              : i + word.length === c.text.length
                ? "放句尾"
                : "放句中") +
          "</small>" +
          cueButton(c, label) +
          "</div>"
        );
      })
      .join("") +
    "</div><small>单独说和句中说法请分别听。字稿待核，重音与语气也会改变音高。</small></section>"
  );
}
function changePair(i) {
  pairChoice = i;
  $(".contrast").outerHTML = contrastPanel();
}
const dailyWords = [
  ["食饭", "吃饭", "D0356"],
  ["汝好", "你好", "D0202"],
  ["雷州市", "雷州半岛上的城市", "D1095"],
  ["爸", "父亲", "BZ01"],
];
let dailyIndex = 0;
function daily() {
  const [name, gloss, id] = dailyWords[dailyIndex],
    w = indexByText.get(name);
  return (
    '<section class="daily"><div class="row"><small>乡音一词</small>' +
    btn("换一个 ↻", "nextDaily()") +
    '</div><div class="bigTerm">' +
    btn(name, "detail(" + w.id + ")") +
    "<em>" +
    w.py +
    '</em></div><div class="row"><p>' +
    gloss +
    "</p>" +
    cueButton(cueByCode.get(id), "听原声") +
    "</div></section>"
  );
}
function nextDaily() {
  dailyIndex = (dailyIndex + 1) % dailyWords.length;
  $(".daily").outerHTML = daily();
}
function featuredClips() {
  const c = cueByCode.get("D0958");
  return (
    '<div class="shelf">' +
    daily() +
    '<section class="dailyLine"><div class="row"><small>一句家常话</small>' +
    btn("去组句 ›", "render(1)") +
    '</div><div class="verse">' +
    rubyLine(c.text, reading(c.text)) +
    '</div><div class="row"><p>买菜很便宜</p>' +
    cueButton(c, "听原句") +
    '</div></section><button class="dailyPoem" onclick="openPoem(0)"><small>诗词选读　／　李白</small><h3>床前明月光，<br>疑是地上霜。</h3><span>读《静夜思》 ›</span></button></div>'
  );
}

// 私人听力包只在本标签页中打开，不上传、不存入公共缓存。
let localPack = null,
  clipURL = "";
function clearClip() {
  const a = cueDialog.querySelector("audio");
  if (a) a.pause();
  if (clipURL) URL.revokeObjectURL(clipURL);
  clipURL = "";
}
cueDialog.addEventListener("close", clearClip);
window.addEventListener("pagehide", clearClip);
function loopClip(b) {
  const a = cueDialog.querySelector("audio");
  a.loop = !a.loop;
  b.classList.toggle("on", a.loop);
  b.textContent = a.loop ? "取消循环" : "循环";
  if (a.loop && a.paused) a.play().catch(() => {});
}
function localTools() {
  return (
    '<div class="packBox"><div><b>离线听原声</b><small id="packStatus">' +
    (localPack
      ? "已打开 809 段 · 点词句先听本机录音"
      : "已有私人 .pack 文件可在此打开，仅本页使用。未打开时播放原视频。") +
    "</small></div>" +
    (localPack
      ? btn("关闭听力包", "localPack=null;lessonHome()")
      : '<label class="action">打开听力包<input hidden type="file" accept=".pack" onchange="loadPack(this)"></label>') +
    "</div>"
  );
}
async function loadPack(input) {
  const f = input.files[0];
  if (!f) return;
  const msg = $("#packStatus");
  try {
    if (f.size > 32 * 1024 * 1024 || f.size < 8) throw Error();
    const buffer = await f.arrayBuffer();
    const hash = Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", buffer)),
      (v) => v.toString(16).padStart(2, "0"),
    ).join("");
    if (
      hash !==
      "043d9411a8c323a87c52e41fb348b990d1cd4b6f6ea1f9b523ea8472b8a6e79d"
    )
      throw Error();
    const len = new DataView(buffer).getUint32(f.size - 8, true);
    const meta = JSON.parse(
      new TextDecoder().decode(buffer.slice(-8 - len, -8)),
    );
    if (JSON.stringify(meta.index) !== JSON.stringify(lessonIndex))
      throw Error();
    localPack = { file: new Blob([buffer]), clips: meta.clips };
    if (page === 7) lessonHome();
  } catch {
    msg.textContent = "听力包损坏或版本不符，请使用本版 809 段听力包。";
    input.value = "";
  }
}
const listeningVideos = [
  ["口语", "数字 · 一千到一万", "BV1tVuLzwEqF"],
  ["口语", "亲属称谓", "BV1jfmLYvEk6"],
  ["故事", "会捡不会学", "BV17s421u7X6"],
  ["诗文", "演讲 · 那一刻，我的世界春暖花开", "BV1inxCezE33"],
  ["口语", "雷城和遂溪的说法", "BV18D8ez3E96"],
  ["口语", "以「我」开头的简单句", "BV1UwgKzrEbF"],
  ["口语", "数字一到十", "BV1mj3EzCExs"],
  ["口语", "日常用语练习", "BV1pyuxzDEgE"],
  ["口语", "菠萝蜜", "BV1qdgpzzE9i"],
  ["诗文", "黄鹤楼送孟浩然之广陵", "BV1QDgczYETP"],
  ["诗文", "如何是好", "BV1qtuezeE6F"],
  ["故事", "南天娘娘与灶王爷", "BV18n4y1R7Uf"],
  ["故事", "尼黎担靴去考状", "BV1rn4y1R7v8"],
  ["故事", "车大炮人无药医", "BV1v4421X73p"],
  ["故事", "去京回来都是牛", "BV1Kw4m1q77h"],
  ["故事", "赶去跟月亮吃月屎", "BV1pt421K7fh"],
  ["故事", "善恶有报", "BV1Wi33zmENQ"],
];
function moreListening() {
  return (
    '<section class="moreListen"><div class="row"><h3>原片选听</h3><small>' +
    listeningVideos.length +
    " 部 · 联网播放，口音待核</small></div>" +
    ["口语", "诗文", "故事"]
      .map(
        (t) =>
          "<details " +
          (t === "口语" ? "open" : "") +
          "><summary>" +
          t +
          "</summary>" +
          listeningVideos
            .map(([k, title], i) =>
              k === t
                ? btn(playIcon + " " + title, "watchOriginal(" + i + ")")
                : "",
            )
            .join("") +
          "</details>",
      )
      .join("") +
    "</section>"
  );
}
function watchOriginal(i) {
  stopVoice();
  clearClip();
  const [kind, title, bvid] = listeningVideos[i];
  $("#cueStage").innerHTML =
    "<small>" +
    kind +
    " · B 站原片</small><h2>" +
    title +
    '</h2><div id="clipFrame">' +
    (navigator.onLine === false
      ? "当前离线，联网后可播放原片。"
      : '<iframe title="' +
        title +
        '" allow="autoplay; fullscreen" src="https://player.bilibili.com/player.html?bvid=' +
        bvid +
        '&p=1&autoplay=1&muted=0&danmaku=0"></iframe>') +
    '</div><div class="clipControls"><a target="_blank" rel="noopener noreferrer" href="https://www.bilibili.com/video/' +
    bvid +
    '/">在 B 站打开 ↗</a></div>';
  cueDialog.showModal();
}

// 文件对象只存在当前页面，不向服务器发送本机路径或媒体。
const myTracks = new Map();
function privateShelf() {
  return (
    '<details class="moreListen" id="privateShelf" ' +
    (myTracks.size ? "open" : "") +
    "><summary>本机音轨 · " +
    myTracks.size +
    ' 部</summary><small>选择私人档案中 audio 文件夹内的 M4A，可多选。仅当前页面可用。</small><input type="file" accept=".m4a,audio/mp4" multiple aria-label="选择本机音轨" onchange="addTracks(this)"><div id="trackList"></div></details>'
  );
}
function addTracks(input) {
  let missed = 0;
  for (const f of input.files) {
    const id = audioTitles.findIndex(([key]) => key + ".m4a" === f.name);
    if (id >= 0 && f.size) myTracks.set(id, f);
    else missed++;
  }
  input.value = "";
  showTracks(missed);
}
function showTracks(missed = 0) {
  const list = $("#trackList");
  if (!list) return;
  $("#privateShelf summary").textContent =
    "本机音轨 · " + myTracks.size + " 部";
  list.replaceChildren();
  if (missed)
    list.textContent = missed + " 个文件无法识别，请保留原 BV 文件名。";
  if (!myTracks.size) return;
  const reset = document.createElement("button");
  reset.textContent = "移除本页音轨";
  reset.onclick = () => {
    myTracks.clear();
    showTracks();
  };
  list.append(reset);
  for (const i of myTracks.keys()) {
    const [, t, a] = audioTitles[i],
      b = document.createElement("button");
    b.style.display = "block";
    b.textContent = "▶ " + a + " · " + t;
    b.onclick = () => playTrack(i);
    list.append(b);
  }
}
function playTrack(i) {
  stopVoice();
  clearClip();
  const [id, title, author] = audioTitles[i],
    stage = $("#cueStage");
  stage.innerHTML =
    '<small></small><h2></h2><div id="clipFrame"><audio controls></audio></div><div class="clipControls"><button onclick="loopClip(this)">循环</button><a target="_blank" rel="noopener noreferrer">在 B 站打开 ↗</a></div>';
  stage.querySelector("small").textContent = "本机音轨 · " + author;
  stage.querySelector("h2").textContent = title;
  stage.querySelector("a").href =
    audioTitles[i][3] || "https://www.bilibili.com/video/" + id + "/";
  stage.querySelector("a").textContent = "打开来源 ↗";
  const a = stage.querySelector("audio");
  clipURL = URL.createObjectURL(myTracks.get(i));
  a.src = clipURL;
  cueDialog.showModal();
  a.play().catch(() => {
    stage.querySelector("small").textContent = "请点击播放，或检查文件格式。";
  });
}
// GENERATED PUBLIC TITLES
const audioTitles = [
  ["BV114411P7JQ", "雷州小伙最霸气", "小轩必胜"],
  [
    "BV115411H72G",
    "【符龙飞】雷州人雷州魂 别怪瓦哥普通话烫嘴及雷州美景及喜欢你",
    "ARRTTT_",
  ],
  ["BV13Wgnz9ERX", "#雷州话教程#雷州方言《蜡笔小新》", "心悦翔帆"],
  ["BV17H4y1L7T9", "雷州半岛华南虎兴亡史", "小林喢西风"],
  [
    "BV17TEizFEAR",
    "雷州：被误解的「南蛮之地」，藏着多少文明密码？",
    "历史研究员_",
  ],
  ["BV17ugEzxEna", "#雷州话教程#雷州方言《数青蛙》", "心悦翔帆"],
  ["BV1834y1E7se", "我是广东的——雷州话版", "高雷公子"],
  [
    "BV18D8ez3E96",
    "#广东湛江#雷州话教程#雷州方言,宝子们，今天更新这5句常用口语。我现当就回。（雷城口音）我现当就回。（湛江、遂溪口音）我好快就回到",
    "心悦翔帆",
  ],
  [
    "BV18n4y1R7Uf",
    "#雷州话睡前故事 001“南天娘娘”与“灶王爷”",
    "大隆雷乡方言故事",
  ],
  ["BV19W4y1B7JV", "雷州大学生方言演讲-18岁的选择", "武山讲雷州话"],
  ["BV1B7411972Y", "湛江电台《红土乡音》雷州话俗语介绍", "再忙都要饮啖水"],
  [
    "BV1BGH167EgP",
    "海陆丰福佬话和湛江雷州话词汇读音差异有多大",
    "海陆小黄刘connie",
  ],
  ["BV1Ba411A7AA", "【I Love Languages】闽语-雷州话", "ILL宝"],
  [
    "BV1BbT1eKEVj",
    "全网首款雷州话学习小程序重磅推出字音查询功能！！！",
    "小林喢西风",
  ],
  [
    "BV1CHgyzGEZC",
    "#雷州话教程 #雷州方言 今天是教大家学习雷州话的第3天，希望感兴趣的朋友点赞关注哦[爱心]",
    "心悦翔帆",
  ],
  ["BV1Cr4y1S7Zp", "不正经雷州话 阿七教学（11~20集）", "伱旳爷爷2025"],
  ["BV1D2WmzfEFc", "闽南语雷州话中的壮语词汇", "北极狐84497797"],
  [
    "BV1DS4y1i7rH",
    "湛江柯松青老师雷州话演唱《我是湛江城月人》，现场真是太好听了！",
    "武山讲雷州话",
  ],
  [
    "BV1E68LzKEey",
    "#广东湛江#雷州话教程#雷州方言,宝子们，今天更新这10句常用口语。",
    "心悦翔帆",
  ],
  ["BV1EwK2zFEmh", "#雷州话教学想学哪句哪句话可以评论区留言哦。", "心悦翔帆"],
  [
    "BV1FF4m157gC",
    "1940年前后雷州半岛行政区划 之 遂溪痛失大量土地（3/3）",
    "小林喢西风",
  ],
  [
    "BV1GU4y1m7Vu",
    "广东方言之湛江话：雷州话，白话，客家话三分天下，又互相影响！普通话则神兵天降！",
    "趣方言",
  ],
  [
    "BV1J14y197PW",
    "央视一哥撒贝宁是湛江人吗？为什么他会说湛江雷州话",
    "热门精选视频",
  ],
  ["BV1JQ4y1q7He", "雷州话教学1", "伱旳爷爷2025"],
  ["BV1K3411k7Gy", "雷州话教学6", "伱旳爷爷2025"],
  ["BV1KZ4y197p1", "不正经雷州话 阿七教学（21~30集）", "伱旳爷爷2025"],
  ["BV1Kw4m1q77h", "《雷州话睡前故事》004去京回来都是牛", "大隆雷乡方言故事"],
  [
    "BV1Mcxse6EBu",
    "友谊杯第三届雷州半岛大学生演讲比赛《我要做“东井模式”的传承人》",
    "武山讲雷州话",
  ],
  ["BV1Nq34zAEgP", "#雷州话教程#雷州方言", "心悦翔帆"],
  ["BV1QDgczYETP", "#雷州话教程#雷州方言《黄鹤楼送孟浩然之广陵》", "心悦翔帆"],
  ["BV1QY411p7HY", "雷州话 日常交际（1~5集）阿七教学", "伱旳爷爷2025"],
  [
    "BV1RW4y1N79V",
    "雷州话歌曲《兄弟兄弟》，雷琼一家亲，大家听听雷州话。",
    "琼音明字",
  ],
  ["BV1SP4y1375N", "不正经雷州话 阿七教学（31~38集）", "伱旳爷爷2025"],
  ["BV1SY411p7Hw", "雷州话 日常交际（6~10集）阿七教学", "伱旳爷爷2025"],
  [
    "BV1T5411s7SC",
    "【雷琼文化】闽方言雷琼区·雷州话微电影合集（广东|雷州半岛及电白、海南|琼北及南部沿海、广西|散布于桂东桂南、海外|南洋等雷琼会馆）",
    "雷琼文化",
  ],
  ["BV1TrNH6pE4u", "快！一起来用雷州话学汉语拼音！", "啊哦徐同学"],
  ["BV1UwgKzrEbF", "#雷州话教程#雷州方言，关于“我开头的简单句子。", "心悦翔帆"],
  ["BV1Wi33zmENQ", "《雷州话民间故事》007善恶有报", "大隆雷乡方言故事"],
  ["BV1X6421T7F2", "闽南语：海南话、潮汕话和雷州话比较", "陆放0038"],
  ["BV1YY411K7j1", "第三届雷州话演讲比赛宣传片", "武山讲雷州话"],
  ["BV1Z6421c73w", "海南话和雷州话这么像！？可以无障碍沟通？？", "简四九呀"],
  [
    "BV1auuQz6Exh",
    "#雷州话教程#雷州方言，拼音仅作参考哦～ 雷州话有八个声调，还分促音、长音，用普通话拼音只能尽量贴近，没法完全对应～ 大家别太较真对",
    "心悦翔帆",
  ],
  ["BV1e2pwzuEad", "雷州话翻译功能测试版正式发布！", "小林喢西风"],
  [
    "BV1eZ8kzBEFD",
    "#广东湛江#雷州话教程#雷州方言宝子们，今天更新的雷话教学内容如下，想去湛江找对象的一定要认真跟读哦~",
    "心悦翔帆",
  ],
  ["BV1ecqqYtE5U", "广东闽语区方言大比拼（潮阳/陆丰/电白/雷州）", "角银-"],
  ["BV1fRxCeLEtK", "大学生雷州话方言演讲《雷剧情》", "武山讲雷州话"],
  [
    "BV1gogxziEB6",
    "#雷州话教程#雷州方言评论区褒贬各半，说不困惑是假的。雷州地域广，“十里不同音，百里不同俗”，雷话使用者需求各异。我们尽力做到最好，",
    "心悦翔帆",
  ],
  [
    "BV1hB4y1S7oa",
    "《远去是为了更好的归来》2022年大学生雷州话方言演讲二等奖",
    "武山讲雷州话",
  ],
  [
    "BV1hLs6eHEg9",
    "想学雷州话的朋友建议你熬夜也要体验完这款雷州话教程小程序，雷州话方言在线教学",
    "武山讲雷州话",
  ],
  ["BV1hM411z7QU", "【电白黎话·水东口音8】湛江雷州话声调对比", "武安君李虑远"],
  ["BV1hP4y1b7Qw", "雷州话教学2", "伱旳爷爷2025"],
  ["BV1hi421X7T3", "雷州半岛古代行政区划变迁（先秦-清朝）", "小林喢西风"],
  [
    "BV1hq8tzdEwd",
    "#雷州话教学#雷州方言生活中超级常用的生活语，带你融入雷州生活我回去了。你回不回？我开车送你回去。你回到家没有？我回到家里了。你快回",
    "心悦翔帆",
  ],
  [
    "BV1iy4y1G7JQ",
    "湛江雷州塑料普通话采访视频（高清完整版）",
    "再忙都要饮啖水",
  ],
  [
    "BV1jWGQeaEZm",
    "雷祖陈文玉既是徐闻人，也是雷州人，还是遂溪人",
    "小林喢西风",
  ],
  ["BV1kiGB6LENV", "《给阿嬷的情书》吾妻淑柔→雷州话版", "小林喢西风"],
  ["BV1mAxseMEcp", "广州大学周大新雷州话演讲《重塑元宵节》", "武山讲雷州话"],
  ["BV1mQ4y1q7bc", "雷州话教学7", "伱旳爷爷2025"],
  ["BV1mj3EzCExs", "#雷州话教程 #雷州方言 数字1-10", "心悦翔帆"],
  ["BV1ny4y1q7TP", "只有雷州的朋友才懂", "突然鏢"],
  ["BV1o4u86BEG5", "小猪佩奇 但是雷州方言 剪辑版", "军迷太梅"],
  [
    "BV1ofxCekESj",
    "雷州话方言演讲比赛视频 《尽全力，只为雷州》",
    "武山讲雷州话",
  ],
  [
    "BV1ox8DzaERG",
    "#广东湛江#雷州话教程#雷州方言#八一建军节，向军人致敬!!!我们今天的安逸，就是因为有您们在替我们负重前行!!!",
    "心悦翔帆",
  ],
  [
    "BV1p24BegE6U",
    "只有湛江人才听得明白的第十级雷州话。 假如湛江雷州话有十级，或者这就是第十级雷州话了吧。#雷州话 #雷州话教学 #湛江 #十级雷州话",
    "武山讲雷州话",
  ],
  ["BV1pH4y1G7bW", "雷州话教程", "hvgnfhvfxg"],
  ["BV1pYdGByE5S", "在湛江生活，你听得懂这些雷州话吗？", "啊哦徐同学"],
  ["BV1ph41187QY", "雷州话教学3", "伱旳爷爷2025"],
  ["BV1pq4y1R7vQ", "雷州话教学4", "伱旳爷爷2025"],
  ["BV1pr421p7DA", "雷州半岛抗日简史", "小林喢西风"],
  ["BV1pt421K7fh", "《雷州话睡前故事》005赶去跟月亮吃月屎", "大隆雷乡方言故事"],
  [
    "BV1pyuxzDEgE",
    "#雷州话教程#雷州方言，雷话教程第18天，日常生活用语。",
    "心悦翔帆",
  ],
  ["BV1qdgpzzE9i", "#雷州话教程#雷州方言《菠萝蜜》", "心悦翔帆"],
  ["BV1qtuezeE6F", "#雷州话教程#雷州方言，朗读文章《如何是好》", "心悦翔帆"],
  [
    "BV1qzxYe1Emb",
    "2024年雷州国庆欢乐周丨浪漫与烟火相望✨艺术与历史同框",
    "小林喢西风",
  ],
  ["BV1rSxCeUEod", "雷州话方言演讲比赛《十八岁的选择》", "武山讲雷州话"],
  ["BV1rn4y1R7v8", "（雷州话睡前故事）002尼黎担靴去考状", "大隆雷乡方言故事"],
  ["BV1sF411V7tB", "雷州话版", "bili_82863873407"],
  [
    "BV1suxseNEtU",
    "疫情无情人有情，大学生雷州话方言演讲《守护龙门》",
    "武山讲雷州话",
  ],
  [
    "BV1t2x4e2ExG",
    "因为读书才能改变命运《做雷州学子的引路人》",
    "武山讲雷州话",
  ],
  [
    "BV1te411N7RE",
    "【广播电视】广东湛江雷州市电视台《雷州新闻》片段（2010s）",
    "TV搬运工-BaWan",
  ],
  ["BV1tg411P79p", "雷州话 日常交际（11~13集）阿七教学", "伱旳爷爷2025"],
  ["BV1uFgBzPEiP", "#雷州话教程#雷州方言第23", "心悦翔帆"],
  ["BV1v4421X73p", "《雷州话睡前故事》003车大炮人无药医", "大隆雷乡方言故事"],
  ["BV1v9uyz4Eck", "#雷州话 #雷州话教程 生活常用数字教学。", "心悦翔帆"],
  [
    "BV1vD4y1S7rv",
    "两广方言：湛江雷州这边渔民说的话我真是一句没听懂，求家人翻译",
    "两广方言",
  ],
  [
    "BV1wS4y1q7di",
    "雷州话演讲比赛亚军-用另一种方式与故乡紧紧相连",
    "武山讲雷州话",
  ],
  ["BV1xKxseTEvK", "大学生雷州话方言演讲《起跑线，跑向未来》", "武山讲雷州话"],
  [
    "BV1xz421Q7vS",
    "1940年前后雷州半岛行政区划 之 海康获得西湖水库（2/3）",
    "小林喢西风",
  ],
  [
    "BV1yY8MzoEYw",
    "#雷州话教程#雷州方言，零食——小麻花外婆给了我一大袋变质的零食我问妈妈是过期了吗妈妈红了眼睛说不是是我们回来晚了",
    "心悦翔帆",
  ],
  [
    "BV1yv4y157ad",
    "探访这座广东西部的雷州市，这可能是被抹黑最惨的城市",
    "林风君大",
  ],
  ["BV1zRxCeLE5N", "第三届雷州话方言演讲比赛视频《家》", "武山讲雷州话"],
  [
    "BV1zZ42187o6",
    "1940年前后雷州半岛行政区划 之 徐闻置换龙门英利（1/3）",
    "小林喢西风",
  ],
  ["BV11q34zwEMA", "#雷州话教程#雷州方言", "心悦翔帆"],
  ["BV13f4y137mq", "雷州话教学5", "伱旳爷爷2025"],
  [
    "BV15ZGgzqEBR",
    "#雷州话教程#雷州方言，宝子们，继续第9个视频的内容，数字71到100的雷州话教学。我们团队已经做好了雷话系统课程5000句常用句，",
    "心悦翔帆",
  ],
  ["BV15r421F77z", "还比不比 雷州方言", "阳光活力之星"],
  ["BV16d4y1S7XE", "中国文化奇葩之雷州歌", "高雷公子"],
  ["BV16t4y1D7Zh", "雷州话与普通话[徐同学帮爸妈出教程吧]", "啊哦徐同学"],
  ["BV1725t61EsZ", "馋了，这个水果雷州话怎么说？", "啊哦徐同学"],
  [
    "BV18wRXBPEAn",
    "明天周末休息啦！湛江赤坎这些景点，雷州话咋说呀",
    "啊哦徐同学",
  ],
  ["BV1Ca4y1x7Dc", "雷州话", "腼腆少年001"],
  [
    "BV1HZ32zJEfF",
    "#雷州话教程#雷州方言感谢大家对雷州话学习课程的关注和喜爱，后续我会继续坚持更新教程，也希望大家能多多点赞、转发，让更多人感受到雷州",
    "心悦翔帆",
  ],
  [
    "BV1HdMZzzEh8",
    "#雷州话教程 #雷州方言 #雷州话 今天学整万数字的雷州话表达～ 这些和生活息息相关的数字，学好了不管是算账还是聊天都超实用！念几遍",
    "心悦翔帆",
  ],
  ["BV1NsEt6vEuR", "今天分享如何用雷州话描述一张大脸的各个位置", "啊哦徐同学"],
  ["BV1PQ4y1o7yC", "说一说雷州话", "啊哦徐同学"],
  [
    "BV1QJ3izvEaC",
    "#雷州话教程#雷州方言，语言学习没有捷径，多听几遍、多跟读几次，保准能轻松拿捏！别犹豫，快跟着视频练起来，期待大家的进步，一起加油冲",
    "心悦翔帆",
  ],
  ["BV1QVGw6sECw", "小猪佩奇用雷州话翻译", "情长不逊岁月"],
  [
    "BV1R5ADzdEfw",
    "【雷琼文化】2026广东卫视湾区春晚广东雷剧《伦文叙传奇》（广东|雷州半岛及电白、海南|琼北及南部沿海、广西|散布于桂东桂南、海外|",
    "雷琼文化",
  ],
  ["BV1Xk4y1B7hV", "徐同学帮爸妈出(雷州话与普通话)双语教程吧", "啊哦徐同学"],
  [
    "BV1emG4zEE8L",
    "#雷州话教程#雷州方言，昨天刚教了大家去菜市场买菜，今天自然要接着学买肉啦。这部分内容会比较多，也比较难，建议大家边看边暂停，看看字",
    "心悦翔帆",
  ],
  ["BV1fQ5u6bEwc", "用雷州话报告一下您今晚晚餐吃什么好吗？～", "啊哦徐同学"],
  [
    "BV1gA411E75y",
    "美女老师全程纯雷州话主持晚会，掌声不断，外地的朋友能听懂几句",
    "湛江纵横哥",
  ],
  ["BV1gb4y1f7cP", "雷州话版饮茶先啦", "处处逛"],
  [
    "BV1i6uKzQENV",
    "#雷州话教程#雷州方言，想解锁雷州话里“整百数”的独特密码吗？从100到1000，视频里手把手教你念准每一个数，学会就能和本地人顺畅",
    "心悦翔帆",
  ],
  ["BV1iY4y1976T", "【雷州话】红菜头和白菜头~", "啊哦徐同学"],
  ["BV1j5411u7vr", "玩一玩雷州话", "啊哦徐同学"],
  ["BV1mMgQzNERc", "#雷州话教程#雷州方言", "心悦翔帆"],
  [
    "BV1nV39zYEYL",
    "#雷州话教程#雷州方言宝子们！宠粉第二弹来啦～上次教了雷州话1-10，今天加码教11-30！学会这波直接拿捏基础数数！[机智]",
    "心悦翔帆",
  ],
  ["BV1o3nv65EJh", "海南和海北，方言很相似。 #海南话 #雷州话", "海南辉"],
  ["BV1paLF6LER4", "我的昨天(>_<)雷州话分享", "啊哦徐同学"],
  [
    "BV1piGJzCEpj",
    "#雷州话教程#雷州方言，应宝子们的要求，今天专门出了一期雷州话《买菜》教程～ 希望宝子们看完能学会怎么在菜市场用雷州话沟通，把学到的",
    "心悦翔帆",
  ],
  [
    "BV1tVuLzwEqF",
    "#雷州话教程#雷州方言，今天来教大家雷州话里从1000到10000的整千数字怎么说～跟着视频里的发音多念几遍，很快就能掌握啦～",
    "心悦翔帆",
  ],
  ["BV1uM411X7Km", "早期香港人学雷州话", "阳光活力之星"],
  [
    "BV1ue4y1o7zM",
    "【雷琼文化】闽方言雷琼区·雷州话歌曲《老同学》（广东|雷州半岛及电白、海南|琼北及南部沿海、广西|散布于桂东桂南、海外|南洋等雷琼会",
    "雷琼文化",
  ],
  [
    "BV1vbrCBmENd",
    "【雷琼文化】闽方言雷琼区·雷州话歌曲《雷州力量》（广东|雷州半岛及电白、海南|琼北及南部沿海、广西|散布于桂东桂南、海外|南洋等雷琼",
    "雷琼文化",
  ],
  ["BV1xb4y177Ss", "雷州话你会听吗", "阳光活力之星"],
  [
    "BV1xe4y1g764",
    "中国最难懂广东方言，粤语客家话声声悦耳，潮汕雷州话压根听不懂",
    "爆笑枸杞君",
  ],
  ["BV1yb4y1f7mQ", "讲一讲雷州话", "啊哦徐同学"],
  ["BV1yf4y1a7db", "唠一唠雷州话", "啊哦徐同学"],
  ["BV1zZ4y157Qe", "雷州话疫情防控宣传", "再忙都要饮啖水"],
  [
    "B08-CCTV-CANAL-EP2",
    "《国家记忆》雷州青年运河：开河济渠",
    "央视网/中央广播电视总台",
    "https://tv.cctv.com/2025/01/03/VIDEXnNlkPs0nnx84W9CSlhO250103.shtml",
  ],
  [
    "B08-CCTV-CANAL-EP3",
    "《国家记忆》雷州青年运河：建库开河换新天·见证",
    "央视网/中央广播电视总台",
    "https://tv.cctv.com/2025/04/20/VIDEUvh7EYGeJLxHpotwb0OB250420.shtml",
  ],
  [
    "B08-BILI-PHONEMICA-29DIALECTS",
    "乡音苑29种汉语方言原样本（含湛江闽语片段）",
    "Bilibili",
    "https://www.bilibili.com/video/BV1F9ktYfEPc/",
  ],
  [
    "B08-BILI-WESTGUANGDONG-DIALECTS",
    "粤西四市方言合集（含雷州片闽语）",
    "Bilibili",
    "https://www.bilibili.com/video/BV194411N7sF/",
  ],
];

// 连续原声和旧教学听力包的索引彼此独立。标题与听审稿只通过 textContent/value 显示。
const firstDialogue = segmentGroups.length;
segmentGroups.push(...dialogueGroups);
const packFiles = new Map();
function packName(i) {
  return i < firstDialogue ? "连续包" : "对白包";
}
let segmentChoice = 0;
const reviewKey = "leiyu-segment-review-v1";
function continuousPanel() {
  const total = segmentGroups.reduce((n, g) => n + g[3].length, 0);
  return (
    '<details class="continuous"><summary>连续原声 · ' +
    total +
    ' 段</summary><p>连续包 2,422 段 · 对白包 1,451 段。自动分段，可能含其他语言或配乐。点时间看原片，打开相应的包后可逐段循环。</p><label class="action">打开连续包 / 对白包<input type="file" multiple hidden onchange="loadContinuous(this)"></label> <span id="continuousStatus" role="status"></span><input type="text" id="showFilter" placeholder="搜节目、主题或 BV 号" aria-label="筛选节目" oninput="drawSegments(true)"><select aria-label="选择连续原声节目" onchange="segmentChoice=+this.value;drawSegments()" id="segmentShow"></select><small id="topicHint"></small><div id="cutGrid"></div><button onclick="exportReviews()">导出本机听审稿</button></details>'
  );
}
// 教学画面中可辨认的词表，只检索节目，不分配未经核实的逐字时间。
const topicWords = {
  BV1725t61EsZ: "水果 荔枝 龙眼 菠萝 凤梨 葡萄 香蕉 木瓜 橙 芒果 石榴",
  BV1fQ5u6bEwc:
    "晚餐 吃饭 煎鱼 苦瓜炒牛肉 丝瓜炒蛋 生蚝 鱼 羊 牛 猪 鸡 鸭 鹅 炒粉 汤面 番茄",
  BV1paLF6LER4:
    "昨天 拉肚子 牛肉火锅 下大雨 提前 美国 洗手间 同学 交流 停车场 装修 考试 湛江科技大学 看海 小区",
  BV1NsEt6vEuR: "鼻子 嘴巴 眉毛 头发 耳朵 脸颊 下巴 脖子",
  BV1piGJzCEpj: "买菜 价格 便宜 结账",
  BV1emG4zEE8L: "卖肉 五花肉 讲价",
};
function drawSegments(filter = false) {
  const box = $("#segmentShow");
  if (!box) return;
  const q = $("#showFilter").value.trim().toLowerCase();
  box.replaceChildren();
  segmentGroups.forEach(([b, p, title, list], i) => {
    const name =
      packName(i) +
      " · " +
      list.length +
      " 段 · " +
      (p > 1 ? "第" + p + "集 · " : "") +
      title;
    if ((name + b + (topicWords[b] || "")).toLowerCase().includes(q))
      box.add(new Option(name, i));
  });
  if (!box.options.length) {
    $("#topicHint").textContent = "";
    $("#cutGrid").textContent = "没有匹配的节目";
    $("#continuousStatus").textContent = "";
    return;
  }
  if (filter || ![...box.options].some((o) => +o.value === segmentChoice))
    segmentChoice = +box.options[0].value;
  box.value = String(segmentChoice);
  const continuousFile = packFiles.get(packName(segmentChoice));

  const grid = $("#cutGrid");
  grid.replaceChildren();
  $("#continuousStatus").textContent = continuousFile
    ? "已打开 · 本机播放 · " + packName(segmentChoice)
    : "联网看原片 · 需" + packName(segmentChoice);
  const hints = topicWords[segmentGroups[segmentChoice][0]];
  const clue = $("#topicHint");
  clue.textContent = hints ? "画面词目 · " + hints + "（节目级，待听审）" : "";
  segmentGroups[segmentChoice][3].forEach(([a, z], i) => {
    const b = document.createElement("button");
    b.textContent =
      "▶ " + stamp(a / 10) + " · " + ((z - a) / 1000).toFixed(1) + "秒";
    b.onclick = () => playCut(i);
    grid.append(b);
  });
}
async function loadContinuous(input) {
  const files = Array.from(input.files);
  input.value = "";
  const opened = [];
  for (const f of files) {
    const tag = await f.slice(-64).text();
    const start =
      tag === segmentTag ? 0 : tag === dialogueTag ? firstDialogue : -1;
    const last =
      segmentGroups[
        start === 0 ? firstDialogue - 1 : segmentGroups.length - 1
      ][3].at(-1);
    if (
      start < 0 ||
      f.size !== last[2] + last[3] + 64 ||
      (await f.slice(0, 8).text()) !== "LEIYUC01"
    ) {
      alert("无法识别 " + f.name + "，教学包请用上方的打开听力包。");
      continue;
    }
    packFiles.set(packName(start), f);
    opened.push(start);
  }
  if (opened.length && !packFiles.has(packName(segmentChoice))) {
    segmentChoice = opened[0];
    $("#showFilter").value = "";
  }
  drawSegments();
}
function reviews() {
  return JSON.parse(localStorage.getItem(reviewKey) || "{}");
}
function exportReviews() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(reviews(), null, 2)], {
      type: "application/json",
    }),
  );
  a.download = "leiyu-reviews.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function playCut(i, video = false) {
  const continuousFile = packFiles.get(packName(segmentChoice));
  stopVoice();
  clearClip();
  const [bv, p, title, list] = segmentGroups[segmentChoice],
    [a, z, pos, len] = list[i],
    t = Math.floor(a / 1000);
  const stage = $("#cueStage"),
    key = [bv, p, a].join("-");
  stage.innerHTML =
    '<small></small><h2></h2><div id="clipFrame"></div><div class="clipControls"></div><details class="continuous"><summary>听审笔记 · 仅本机</summary><textarea aria-label="逐字实录" placeholder="逐字实录，听不清的地方标 ?"></textarea><textarea aria-label="实际读音" placeholder="实际读音、连读和口音"></textarea><select aria-label="初审判断"><option>待核</option><option>雷州话候选</option><option>排除 · 混语或杂音</option></select><small role="status"></small></details>';
  stage.querySelector("small").textContent =
    "第 " +
    (i + 1) +
    " / " +
    list.length +
    " 段 · " +
    stamp(a / 10) +
    " · 自动分段";
  stage.querySelector("h2").textContent = title;
  const frame = $("#clipFrame"),
    controls = stage.querySelector(".clipControls");
  function action(text, fn) {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = fn;
    controls.append(b);
    return b;
  }
  if (i) action("上一段", () => playCut(i - 1));
  if (continuousFile && !video) {
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.src = clipURL = URL.createObjectURL(
      continuousFile.slice(pos, pos + len, "audio/wav"),
    );
    frame.append(audio);
    addPace(audio, controls);
    action("循环", function () {
      loopClip(this);
    });
    action("看原片", () => playCut(i, true));
    audio.play().catch(() => {});
  } else {
    if (continuousFile) action("本机听", () => playCut(i));
    if (!navigator.onLine) frame.textContent = "请联网或先打开相应听力包。";
    else {
      const f = document.createElement("iframe");
      f.title = title;
      f.allow = "autoplay; fullscreen";
      f.src =
        "https://player.bilibili.com/player.html?bvid=" +
        bv +
        "&p=" +
        p +
        "&t=" +
        t +
        "&autoplay=1&muted=0&danmaku=0";
      frame.append(f);
    }
  }
  if (i + 1 < list.length) action("下一段", () => playCut(i + 1));
  const link = document.createElement("a");
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "原片 ↗";
  link.href = "https://www.bilibili.com/video/" + bv + "/?p=" + p + "&t=" + t;
  controls.append(link);
  const [text, sound, state] = stage.querySelectorAll("textarea,select"),
    msg = stage.querySelector("[role=status]");
  try {
    const saved = reviews()[key];
    if (saved) {
      text.value = saved.text;
      sound.value = saved.sound;
      state.value = saved.state;
    }
  } catch {
    msg.textContent = "无法读取本机笔记";
  }
  for (const el of [text, sound, state])
    el.oninput = () => {
      try {
        const all = reviews();
        all[key] = {
          text: text.value,
          sound: sound.value,
          state: state.value,
          start_ms: a,
          end_ms: z,
          training: "hold",
        };
        localStorage.setItem(reviewKey, JSON.stringify(all));
        msg.textContent = "已存本机，记得导出备份";
      } catch {
        msg.textContent = "本机保存失败，请复制笔记";
      }
    };
  if (!cueDialog.open) cueDialog.showModal();
}

// Only timecodes and original URLs are public. Each part has its own clock.
function sourcePanel(){
 if (!window.voicePicks) return "";
 return '<section class="stage108 voice109"><h3>原声出处 · 按时间听</h3><small>教学、故事和演讲均可回到原片。自动切片可能含普通话、配乐或配音，原片会从附近继续播放。</small><select aria-label="原声分类" id="vCategory" onchange="sourceChoices()"></select><select aria-label="选择原片" id="vFilm" onchange="sourceTime()"></select><div id="vTimes"></div></section>';
}
let filmIndex=[];
function sourceChoices(){
 const cat=$("#vCategory");
 if(!cat)return;
 if(!cat.options.length){
  const lessons=lessonIndex.sources.map(([b,t],i)=>[b,1,t,lessonIndex.cues.filter(c=>c[1]===i).map(c=>[c[2]*10,c[3]*10,c[4]]),"教学原课"]);
  filmIndex=[...voicePicks,...lessons,...segmentGroups.map(([b,p,t,c],i)=>[b,p,t,c,i<firstDialogue?"连续口语":"对白选听"]),...stageClips.map(([b,c],i)=>[b,1,"雷剧合集 "+(i+1),c,"戏台"])];
  for(const group of new Set(filmIndex.map(g=>g[4])))cat.add(new Option(group,group));
 }
 const pick=$("#vFilm");
 pick.replaceChildren();
 filmIndex.forEach(([b,p,title,c,g],i)=>{
  if(g===cat.value)pick.add(new Option(title+" · 第"+p+"集 · "+c.length+"段",i));
 });
 sourceTime();
}
function sourceTime(offset=0){
 const [b,p,t,clips,g]=filmIndex[+$("#vFilm").value];
 const url="https://www.bilibili.com/video/"+b+"/?p="+p;
 const out=$("#vTimes");
 out.replaceChildren();
 const link=(s,u)=>{const a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener noreferrer";a.textContent=s;out.append(a)};
 link("原片 ↗ "+t,url);
 const line=document.createElement("p");
 line.textContent=(offset+1)+"–"+Math.min(offset+6,clips.length)+" / "+clips.length+" 段";
 out.append(line);
 for(const [a,z,text] of clips.slice(offset,offset+6)){
  link((g==="教学原课"?text+"　":"")+stamp(a/10)+"–"+stamp(z/10),url+"&t="+Math.floor(a/1000));
 }
 const row=document.createElement("div");
 for(const d of [-6,6]){
  if(offset+d<0||offset+d>=clips.length)continue;
  const button=document.createElement("button");
  button.textContent=d>0?"下一组":"上一组";button.onclick=()=>sourceTime(offset+d);row.append(button);
 }
 out.append(row);
}
