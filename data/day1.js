// Day 1 完整题库：01 安、02 白、03 被 + 附录1 虚词 01 之 + 附录2 文化常识 01 任职、授官、升迁
// 100% 忠实于《万唯语文文言文实词(中考)-2023版》及《参考答案》

export const WORDS_DATA = [
  {
    id: 1,
    code: '01',
    char: '安',
    pinyin: 'ān',
    freq: 17,
    day: 1,
    glyphImage: './assets/glyphs/01_an.webp',
    etymology: {
      type: '会意字',
      formula: '甲骨文 = 宀（房子）+ 女（女子）',
      originDesc: '甲骨文、金文、篆文均是女子坐在房子下，表示静如处女之意。',
      originalMeaning: '形容词，平静，稳定。',
      // 交互式词义引申树（还原原书关系拓扑）
      tree: {
        root: {
          id: 'n1',
          badge: '① 本义',
          pos: '形容词',
          meaning: '平静，稳定',
          modernExample: '坐立难安',
        },
        branches: [
          {
            id: 'n2',
            relation: '词性引申',
            badge: '② 引申',
            pos: '动词',
            meaning: '安放，安置',
            modernExample: '安顿 / 安排',
            children: [
              {
                id: 'n3',
                relation: '词性引申',
                badge: '③ 引申',
                pos: '代词',
                meaning: '哪里，怎么',
                modernExample: '安知非福',
              },
            ],
          },
          {
            id: 'n4',
            relation: '词性引申',
            badge: '④ 引申',
            pos: '动词',
            meaning: '使安定，使稳定',
            modernExample: '安民',
          },
          {
            id: 'n5',
            relation: '词性引申',
            badge: '⑤ 引申',
            pos: '副词',
            meaning: '静静地，悄悄地',
            modernExample: '安眠 / 安歇',
          },
        ],
      },
    },
    senses: [
      {
        index: '①',
        pos: '代',
        pinyin: 'ān',
        title: '疑问代词',
        items: [
          {
            label: 'A',
            meaning: '表示反问，相当于“哪里”“怎么”',
            highFreq: true,
            examples: [
              { text: '[安]能辨我是雄雌', source: '七下《木兰诗》' },
            ],
          },
          {
            label: 'B',
            meaning: '哪里，哪儿',
            highFreq: false,
            examples: [
              { text: '多歧路，今[安]在', source: '九上《行路难（其一）》' },
            ],
          },
        ],
      },
      {
        index: '②',
        pos: '形',
        pinyin: 'ān',
        title: '安稳，稳定',
        items: [
          {
            label: '引申 A',
            meaning: '安定，平静',
            highFreq: false,
            examples: [
              { text: '[安]居而天下熄', source: '八上《富贵不能淫》' },
            ],
          },
          {
            label: '引申 B',
            meaning: '使安定（指安身）',
            highFreq: false,
            examples: [
              { text: '衣食所[安]', source: '九下《曹刿论战》' },
            ],
          },
          {
            label: '引申 C',
            meaning: '安全',
            highFreq: false,
            examples: [
              { text: '凭君传语报平[安]', source: '七下《逢入京使》' },
            ],
          },
        ],
      },
      {
        index: '③',
        pos: '形',
        pinyin: 'ān',
        title: '安乐，安逸',
        items: [
          {
            label: '',
            meaning: '安乐，安逸',
            highFreq: false,
            examples: [
              { text: '然后知生于忧患而死于[安]乐也', source: '八上《生于忧患，死于安乐》' },
            ],
          },
        ],
      },
      {
        index: '④',
        pos: '动',
        pinyin: 'ān',
        title: '安放，安置',
        supplement: true,
        items: [
          {
            label: '',
            meaning: '安放，安置',
            examples: [
              { text: '[安]营扎寨', source: '八下《在长江源头各拉丹冬》', isIdiom: true },
            ],
          },
        ],
      },
      {
        index: '⑤',
        pos: '动',
        pinyin: 'ān',
        title: '安于，习惯于',
        supplement: true,
        items: [
          {
            label: '',
            meaning: '安于，习惯于',
            examples: [
              { text: '[安]于现状', source: '常用成语', isIdiom: true },
            ],
          },
        ],
      },
    ],
    modernPractice: [
      { id: 'an-m1', phrase: '心[安]理得', answer: '安定，平静', accept: ['安定', '平静', '安稳', '安定，平静', '安定,平静'] },
      { id: 'an-m2', phrase: '[安]分守己', answer: '安于', accept: ['安于', '习惯于', '安于，习惯于', '安守'] },
      { id: 'an-m3', phrase: '[安]危', answer: '安全', accept: ['安全', '平安'] },
    ],
    storyPractice: {
      title: '小故事大练兵',
      // 用 {{0}} 标记填空位
      segments: [
        '战国间，诸侯欲觅[安]（',
        { blank: 0, answer: '安全', accept: ['安全', '平安'] },
        '）闲之地，得旦夕[安]（',
        { blank: 1, answer: '安逸', accept: ['安逸', '安乐', '安稳', '平静'] },
        '）寝。时有寇盗相侵，而能[安]（',
        { blank: 2, answer: '安稳', accept: ['安稳', '稳定', '安定'] },
        '）如泰山，所求衣食所[安]（',
        { blank: 3, answer: '安身', accept: ['安身', '使安定', '安定'] },
        '），于是去险要之远地[安]（',
        { blank: 4, answer: '安置', accept: ['安置', '安放', '安顿'] },
        '）军，败矣。逝者如斯，而今[安]（',
        { blank: 5, answer: '哪里，哪儿', accept: ['哪里', '哪儿', '哪里，哪儿', '哪里,哪儿'] },
        '）在哉？',
      ],
      wordBank: ['安全', '安逸', '安稳', '安身', '安置', '哪里，哪儿'],
      translation: '战国时期，诸侯想要寻找安全清闲的地方，能够早晚安逸地睡觉。当时常有强盗入侵，却能安稳如泰山，追求的是衣食这类用来安身的东西，于是离开险要之地到遥远的地方安置军队，结果失败了。时光像流水一样消逝，如今（他们）在哪里呢？',
    },
    passages: [
      {
        id: 'an-p1',
        category: '人物类',
        source: '选自《元史·刘容传》，有删减',
        text: '刘容曰：“剥民以自利，吾心何[安]。”',
        notes: [],
        questions: [
          {
            id: 'an-p1-q1',
            type: 'fill',
            prompt: '甲骨文的“安”有静如处女之意，根据字源推测法，“吾心何[安]”中“安”应理解为：',
            methodTag: '字源推测法',
            hint: '回想“安”的甲骨文构形（女子静坐屋下），本义为平静、稳定、安稳。',
            answer: '安稳',
            accept: ['安稳', '安定', '平静', '心安', '稳定'],
            analysis: '“剥削百姓来谋取私利，我的心怎么能够安稳呢？”结合字源本义，此处意为“安稳（安定、平静）”。',
          },
        ],
        translation: '刘容说：“剥削百姓以追求个人的利益，我的心怎么能够**安稳**呢。”',
      },
      {
        id: 'an-p2',
        category: '人物类',
        source: '选自《汉书·苏武传》，有删减',
        text: '单于使陵①至海上，为武置酒设乐，因谓武曰：“单于闻陵与子卿素厚，故使陵来说足下。终不得归汉，空自苦亡②人之地，信义[安]所见乎？”',
        notes: [
          { mark: '①', term: '陵', desc: '指李陵。' },
          { mark: '②', term: '亡', desc: '通“无”，没有。' },
        ],
        questions: [
          {
            id: 'an-p2-q1',
            type: 'choice',
            prompt: '下列加点的“安”与“信义[安]所见乎”中“安”表意相同的是',
            options: [
              { key: 'A', text: '汝[安]知鱼乐' },
              { key: 'B', text: '然后知生于忧患而死于[安]乐也' },
              { key: 'C', text: '衣食所[安]' },
              { key: 'D', text: '尔[安]敢轻吾射' },
            ],
            methodTag: '成语推断法',
            hint: '可联想成语“皮之不存，毛将安附”（安：哪里），代入句中看“信义在哪里显现呢”。',
            answer: 'A',
            analysis: 'A 项中的“安”与“信义安所见乎”中的“安”均为“哪里”的意思；B 项中的“安”为“安乐，安逸”；C 项中的“安”为“使安定（安身）”；D 项中的“安”为“怎么”。',
          },
        ],
        translation: '单于派遣李陵去北海，为苏武安排了酒宴和歌舞。（李陵）趁机对苏武说：“单于听说我与你交情向来深厚，所以派我来劝你。（你）终究是不能回汉朝了，白白地在没有人的地方受苦，（你对汉朝的）信义在**哪里**显现呢？”',
      },
      {
        id: 'an-p3',
        category: '读书类',
        source: '选自《聪训斋语》，有删减',
        text: '自八岁至二十岁，中间岁月无多，[安]可荒弃或读不急之书？',
        notes: [],
        questions: [
          {
            id: 'an-p3-q1',
            type: 'fill',
            prompt: '解释加点字：[安]可荒弃或读不急之书',
            methodTag: '句子结构推断法',
            hint: '疑问句，疑问代词“安”作主语/状语表反问，上文说“中间岁月无多”，所以此处意为“怎么能荒废时间呢”。',
            answer: '怎么',
            accept: ['怎么', '哪里', '怎么，哪里', '怎么能'],
            analysis: '结合语境“从八岁到二十岁，中间时间不多”，此处反问“怎么能荒废或读无关紧要的书呢”，“安”译为“怎么”。',
          },
        ],
        translation: '从八岁到二十岁，这中间时间没有多少，**怎么**能荒废（时间）或者读无关紧要的书呢？',
      },
    ],
  },
  {
    id: 2,
    code: '02',
    char: '白',
    pinyin: 'bái',
    freq: 43,
    day: 1,
    glyphImage: './assets/glyphs/02_bai.webp',
    etymology: {
      type: '象形字',
      formula: '甲骨文像白米粒形，中间一横像胚芽',
      originDesc: '甲骨文、金文像一粒洁白的米粒，中间的一横代表米粒上的胚芽。',
      originalMeaning: '名词，白米粒。（本义已消失）',
      tree: {
        root: {
          id: 'b1',
          badge: '① 本义',
          pos: '名词',
          meaning: '白米粒（本义消失）',
          modernExample: '—',
        },
        branches: [
          {
            id: 'b2',
            relation: '相类引申',
            badge: '② 引申',
            pos: '形容词',
            meaning: '白颜色',
            modernExample: '雪白',
            children: [
              {
                id: 'b5',
                relation: '比喻引申',
                badge: '⑤ 引申',
                pos: '形容词',
                meaning: '清楚，明白',
                modernExample: '一清二白',
                children: [
                  {
                    id: 'b6',
                    relation: '词性引申',
                    badge: '⑥ 引申',
                    pos: '动词',
                    meaning: '表白，陈述',
                    modernExample: '辩白',
                    children: [
                      {
                        id: 'b7',
                        relation: '缩小引申',
                        badge: '⑦ 引申',
                        pos: '动词',
                        meaning: '道破，戳穿',
                        modernExample: '说白',
                      },
                    ],
                  },
                ],
              },
              {
                id: 'b3',
                relation: '借代引申',
                badge: '③ 引申',
                pos: '形容词',
                meaning: '空空的，没有外加其他东西的',
                modernExample: '空白',
                children: [
                  {
                    id: 'b4',
                    relation: '词性引申',
                    badge: '④ 引申',
                    pos: '副词',
                    meaning: '徒然，白白地',
                    modernExample: '白搭',
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    senses: [
      {
        index: '①',
        pos: '形',
        pinyin: 'bái',
        title: '白颜色',
        items: [
          {
            label: '本项',
            meaning: '白颜色',
            highFreq: false,
            examples: [
              { text: '[白]雪纷纷何所似', source: '七上《咏雪》' },
              { text: '苍颜[白]发', source: '九上《醉翁亭记》' },
              { text: '[白]虹贯日', source: '九下《唐雎不辱使命》' },
              { text: '[白]头搔更短', source: '八上《春望》' },
            ],
          },
          {
            label: '引申 A',
            meaning: '白净，洁白',
            highFreq: false,
            examples: [
              { text: '上下一[白]', source: '九上《湖心亭看雪》' },
            ],
          },
          {
            label: '引申 B',
            meaning: '纯真，廉洁贞清',
            highFreq: false,
            examples: [
              { text: '要留清[白]在人间', source: '《石灰吟》' },
            ],
          },
        ],
      },
      {
        index: '②',
        pos: '形',
        pinyin: 'bái',
        title: '亮，明亮',
        items: [
          {
            label: '本项',
            meaning: '亮，明亮',
            examples: [
              { text: '浩荡离愁[白]日斜', source: '七下《己亥杂诗（其五）》' },
            ],
          },
          {
            label: '引申 A',
            meaning: '清楚，明白',
            examples: [
              { text: '真相大[白] / 不[白]之冤', source: '常用成语', isIdiom: true },
            ],
          },
          {
            label: '引申 B',
            meaning: '辩白，洗刷清楚',
            examples: [],
          },
        ],
      },
      {
        index: '③',
        pos: '名',
        pinyin: 'bái',
        title: '古人罚酒时用的酒杯',
        items: [
          {
            label: '',
            meaning: '古人罚酒时用的酒杯',
            examples: [
              { text: '余强饮三大[白]而别', source: '九上《湖心亭看雪》' },
            ],
          },
        ],
      },
      {
        index: '④',
        pos: '动',
        pinyin: 'bái',
        title: '表白，陈述',
        items: [
          {
            label: '引申义',
            meaning: '禀告，报告',
            highFreq: true,
            examples: [
              { text: '哀求邻媪往[白]母', source: '《聊斋志异》', isRealExam: true },
            ],
          },
        ],
      },
      {
        index: '⑤',
        pos: '副',
        pinyin: 'bái',
        title: '徒然，白白地',
        supplement: true,
        items: [
          {
            label: '',
            meaning: '徒然，白白地',
            examples: [
              { text: '[白]费力气', source: '常用词语' },
            ],
          },
        ],
      },
    ],
    modernPractice: [
      { id: 'bai-m1', phrase: '东方将[白]', answer: '亮，明亮', accept: ['亮', '明亮', '亮，明亮', '亮,明亮', '天亮'] },
      { id: 'bai-m2', phrase: '[白]驹过隙', answer: '白颜色', accept: ['白颜色', '白色', '白的'] },
      { id: 'bai-m3', phrase: '漂[白]', answer: '白净，洁白', accept: ['白净', '洁白', '白净，洁白', '变白'] },
      { id: 'bai-m4', phrase: '独[白]', answer: '陈述', accept: ['陈述', '表白', '表白，陈述', '说话'] },
    ],
    storyPractice: null, // 原书 02 白无小故事大练兵栏目
    passages: [
      {
        id: 'bai-p1',
        category: '人物类',
        source: '选自《清稗类钞》，有删减',
        text: '农夫奏曰：“满朝皆忠臣。”上问何以知之。农夫奏称：“吾见演剧时，净角所扮之奸臣，如曹操、秦桧，皆面涂[白]粉如雪，今诸大臣无作此状者，故知其皆忠臣也。”上大噱①。',
        notes: [
          { mark: '①', term: '噱（jué）', desc: '笑。' },
        ],
        questions: [
          {
            id: 'bai-p1-q1',
            type: 'fill',
            prompt: '解释加点字：皆面涂[白]粉如雪',
            methodTag: '联系词语法',
            hint: '联系词语“白发苍苍”，结合后文“如雪”，可迅速确定词义。',
            answer: '白颜色',
            accept: ['白颜色', '白色', '白的'],
            analysis: '“如雪”提示颜色，句意为“脸上都涂着像雪一样的白颜色的粉末”。',
          },
        ],
        translation: '农夫回奏皇上说：“满朝都是忠臣。”皇上问他凭什么知道的。农夫回奏皇上说：“我看演戏时，那些净角扮演的奸臣，如曹操、秦桧，脸上都涂着像雪一样的**白颜色**的粉末，现在各位大臣没有这种打扮的，所以知道他们都是忠臣。”皇上大笑。',
      },
      {
        id: 'bai-p2',
        category: '人物类',
        source: '选自《后汉书》，有删减',
        text: '范式字巨卿，山阳金乡人也。少游太学，与汝南张劭为友。劭字元伯。二人并告归乡里。式谓元伯曰：“后二年当还，将过拜尊亲，见孺子焉。”乃共克期日。后期方至，元伯具以[白]母，请设馔以候之。至其日，巨卿果到，升堂拜饮，尽欢而别。',
        notes: [],
        questions: [
          {
            id: 'bai-p2-q1',
            type: 'fill',
            prompt: '解释加点字：元伯具以[白]母',
            methodTag: '语境推断法',
            hint: '联系“后期方至”（约定的日期快到了）和“请设馔以候之”（请母亲准备酒食等候），推断元伯对母亲做了什么。',
            answer: '禀告，报告',
            accept: ['禀告', '报告', '告诉', '禀告，报告', '禀告,报告', '陈述'],
            analysis: '下对上（儿子对母亲）详细说明情况，“白”在这里是高频考点义项“禀告，报告”。',
          },
        ],
        translation: '范式字巨卿，是山阳金乡人。（他）年少时到太学游学，同汝南人张劭结成朋友。张劭字元伯。二人一道告辞回家乡。范式对元伯说：“两年后我将回来，将去拜访您的父母，看看您的孩子。”于是（两人）一起约定了日期。后来快到约定的日子，元伯将事情详细地**禀告**母亲，请母亲准备饮食等候范式。到约定的那天，巨卿果然来到，（二人）登上厅堂互拜对饮，喝得十分畅快后才相互告别。',
      },
      {
        id: 'bai-p3',
        category: '人物类',
        source: '选自《吕氏春秋·士节》，有删减',
        text: '北郭子召其友而告之曰：“说晏子之义，而尝乞所以养母焉。吾闻之曰：‘养及亲者，身伉①其难。’今晏子见疑，吾将以身死[白]之。”著衣冠，令其友操剑奉②笥③而从，造于君庭，求复者④曰：“晏子，天下之贤者也，去则齐国必侵⑤矣。必见国之侵也，不若先死。请以头托[白]晏子也。”',
        notes: [
          { mark: '①', term: '伉（kàng）', desc: '当，承当。' },
          { mark: '②', term: '奉', desc: '恭敬地捧着。' },
          { mark: '③', term: '笥（sì）', desc: '盛东西的方形竹器。' },
          { mark: '④', term: '复者', desc: '负责通禀的官吏。复，告诉、上报。' },
          { mark: '⑤', term: '侵', desc: '这里是被动用法，指被侵犯。' },
        ],
        questions: [
          {
            id: 'bai-p3-q1',
            type: 'choice',
            prompt: '（1）下面对“吾将以身死[白]之”中“白”的解释正确的一项是',
            options: [
              { key: 'A', text: '洁白' },
              { key: 'B', text: '清楚' },
              { key: 'C', text: '辩白' },
              { key: 'D', text: '表白' },
            ],
            methodTag: '查阅字典法',
            hint: '选项均为《古代汉语词典》义项。上文说“今晏子见疑”（晏子被猜忌），他用死来替晏子做什么？',
            answer: 'C',
            analysis: '“吾将以身死白之”的意思是：我将用自己的死为他辩白冤屈。“白”是“辩白”的意思，故选 C。',
          },
          {
            id: 'bai-p3-q2',
            type: 'fill',
            prompt: '（2）解释加点字：请以头托[白]晏子也',
            methodTag: '成语推断法',
            hint: '联想成语“不白之冤”（白：洗刷清楚、弄明白）。',
            answer: '洗刷清楚',
            accept: ['洗刷清楚', '辩白', '弄清楚', '洗清', '辩白，洗刷清楚'],
            analysis: '“我愿把头托付给您来为晏子洗刷清楚冤屈”，“白”译为“洗刷清楚”。',
          },
        ],
        translation: '北郭子召来他的朋友并告诉他说：“（我）悦服晏子的道义，曾向他求得粮食来奉养母亲。我听到他说：‘奉养过自己父母的人，自己要承当他的危难。’如今晏子被猜忌，我将用自己的死为他**辩白**冤屈。”（北郭子）穿戴好衣冠，让他的朋友拿着宝剑恭敬地捧着盛东西的方形竹器跟随在后，走到国君朝廷门前，请求负责通禀的官吏说：“晏子是名闻天下的贤人，失去他，那么齐国必定被侵犯。（与其）看到国家必定被侵犯，不如（我）先死。我愿把头托付给您来为晏子**洗刷清楚**冤屈。”',
      },
    ],
  },
  {
    id: 3,
    code: '03',
    char: '被',
    pinyin: 'pī；bèi',
    freq: 5,
    day: 1,
    glyphImage: './assets/glyphs/03_bei.webp',
    etymology: {
      type: '会意兼形声字',
      formula: '篆文 = 衤（衣，穿着保暖物）+ 皮（兽革）',
      originDesc: '篆文从衣从皮，表示穿着保暖的兽皮。',
      originalMeaning: '名词，睡觉时盖在身上用来保暖的东西（小被子）。',
      tree: {
        root: {
          id: 'be1',
          badge: '① 本义',
          pos: '名词',
          meaning: '睡觉时盖在身上用来保暖的东西（小被子）',
          modernExample: '被服 / 棉被',
        },
        branches: [
          {
            id: 'be2',
            relation: '词性引申',
            badge: '② 引申',
            pos: '动词',
            meaning: '披散，散开',
            modernExample: '被发缨冠',
            children: [
              {
                id: 'be3',
                relation: '比喻引申',
                badge: '③ 引申',
                pos: '动词',
                meaning: '蒙受，遭受',
                modernExample: '被难',
                children: [
                  {
                    id: 'be4',
                    relation: '词性引申',
                    badge: '④ 引申',
                    pos: '介词',
                    meaning: '表被动',
                    modernExample: '被告',
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    senses: [
      {
        index: '①',
        pos: '动',
        pinyin: 'pī',
        title: '披在身上或穿在身上（同“披”，穿着）',
        items: [
          {
            label: '',
            meaning: '披在身上或穿在身上（同“披”，穿着）',
            highFreq: true,
            examples: [
              { text: '军士吏[被]甲', source: '八上《周亚夫军细柳》' },
              { text: '将军身[被]坚执锐', source: '九下《陈涉世家》' },
            ],
          },
        ],
      },
      {
        index: '②',
        pos: '名',
        pinyin: 'bèi',
        title: '被子，睡觉时盖在身上的东西',
        items: [
          {
            label: '引申 A',
            meaning: '表，表面',
            examples: [],
          },
          {
            label: '引申 B',
            meaning: '覆盖',
            examples: [
              { text: '植[被]', source: '常用词语' },
            ],
          },
        ],
      },
      {
        index: '③',
        pos: '介',
        pinyin: 'bèi',
        title: '表被动',
        items: [
          {
            label: '',
            meaning: '表被动',
            examples: [
              { text: '无限风光尽[被]占', source: '《蜂》' },
            ],
          },
        ],
      },
      {
        index: '④',
        pos: '动',
        pinyin: 'bèi',
        title: '蒙受，遭受',
        items: [
          {
            label: '',
            meaning: '蒙受，遭受',
            highFreq: true,
            examples: [
              { text: '锡之父老士庶[被]泽蒙庥者', source: '《履园丛话》', isRealExam: true },
            ],
          },
        ],
      },
      {
        index: '⑤',
        pos: '动',
        pinyin: 'pī',
        title: '披散，散开',
        supplement: true,
        items: [
          {
            label: '',
            meaning: '披散，散开',
            examples: [
              { text: '[被]发跣足', source: '常用成语', isIdiom: true },
            ],
          },
        ],
      },
    ],
    modernPractice: [
      { id: 'bei-m1', phrase: '蒙恩[被]德', answer: '蒙受', accept: ['蒙受', '遭受', '蒙受，遭受'] },
      { id: 'bei-m2', phrase: '[被]甲枕戈', answer: '同“披”，穿着', accept: ['穿着', '披', '同“披”，穿着', '披着', '穿'] },
      { id: 'bei-m3', phrase: '一朝[被]蛇咬，十年怕井绳', answer: '表被动', accept: ['表被动', '被动', '遭受'] },
    ],
    storyPractice: {
      title: '小故事大练兵',
      notes: [{ mark: '①', term: '氅（chǎng）', desc: '用鸟羽制成的外衣。' }],
      segments: [
        '屈原忠而[被]（',
        { blank: 0, answer: '表被动', accept: ['表被动', '被动', '遭受'] },
        '）谤，既黜，其思恍且幽。[被]（',
        { blank: 1, answer: '披散，散开', accept: ['披散', '散开', '披散，散开', '披散,散开'] },
        '）发[被]（',
        { blank: 2, answer: '同“披”，穿着', accept: ['穿着', '同“披”，穿着', '披', '穿', '披着'] },
        '）氅①行吟泽畔。虽大雪[被]（',
        { blank: 3, answer: '覆盖', accept: ['覆盖', '盖着'] },
        '）衣，身[被]（',
        { blank: 4, answer: '遭受', accept: ['遭受', '蒙受', '蒙受，遭受'] },
        '）十余创，尤不为苦也。',
      ],
      wordBank: ['表被动', '披散，散开', '同“披”，穿着', '覆盖', '遭受'],
      translation: '屈原忠诚却被诽谤，被罢免官职以后，他的思绪恍惚而深沉。（他）披散着头发、穿着羽毛外衣在湖泽岸边边走边吟诵。即使大雪覆盖了衣服，身上遭受了十多处创伤，也仍然不觉得苦。',
    },
    passages: [
      {
        id: 'bei-p1',
        category: '人物类',
        source: '选自《渑水燕谈录》，有删减',
        text: '狄武襄公青，初以散直①为延州指使。是时西边用兵，公以才勇知略，频立战功。常[被]发面铜具，驰突贼围，敌人畏慑，无敢当者。',
        notes: [
          { mark: '①', term: '散直', desc: '侍从官。' },
        ],
        questions: [
          {
            id: 'bei-p1-q1',
            type: 'fill',
            prompt: '解释加点字：常[被]发面铜具',
            methodTag: '联系词语法',
            hint: '联系成语“被发跣足”，后接“发”（头发），可知此处读 pī。',
            answer: '披散',
            accept: ['披散', '散开', '披散，散开', '披'],
            analysis: '“常被发面铜具”指（他）经常披散头发，戴着铜面具。“被”同“披”，译为“披散”。',
          },
        ],
        translation: '武襄公狄青，当初凭借侍从官（的身份）担任延州指挥使。当时西部边境正在打仗，武襄公因智勇双全且有谋略，屡次建立战功。（他）经常**披散**头发，戴着铜面具，飞奔着冲入敌阵，敌人畏惧，没有谁敢抵挡他。',
      },
      {
        id: 'bei-p2',
        category: '人物类',
        source: '选自《明史·列传卷三十》，有删减',
        text: '陈性善，名复初，以字行，山阴人。洪武三十年进士。胪唱①过御前，帝②见其容止凝重，属目久之，曰：“君子也。”授行人司副，迁翰林检讨。燕师起，改副都御史，监诸军。灵壁战败，与彭与明、刘伯完等皆[被]执。已，悉纵还。',
        notes: [
          { mark: '①', term: '胪唱', desc: '皇帝召见新科进士时，依次唱名传呼，称“胪唱”。' },
          { mark: '②', term: '帝', desc: '明太祖朱元璋。' },
        ],
        questions: [
          {
            id: 'bei-p2-q1',
            type: 'fill',
            prompt: '解释加点字：与彭与明、刘伯完等皆[被]执',
            methodTag: '语境推断法',
            hint: '结合“燕师起”“灵壁战败”和“执”（抓捕）推断“被”的意思。',
            answer: '表被动',
            accept: ['表被动', '被动', '被'],
            analysis: '灵壁一战战败，陈性善与彭与明、刘伯完等均被逮捕，“被”在此处作介词，表被动。',
          },
        ],
        translation: '陈性善，名复初，用字行世，（是）山阴人。洪武三十年（考中）进士。（陈性善作为新科进士）被唱名传呼至御前，明太祖见他容貌凝重、举止（端庄），注视良久之后，说：“是位君子。”就授予他行人司副（的职务），后升迁至翰林检讨。燕王起兵后，（陈性善）改任副都御史，监督诸军。灵壁（一战）战败，陈性善与彭与明、刘伯完等均**被**逮捕。不久，全被放回。',
      },
      {
        id: 'bei-p3',
        category: '故事类',
        source: '选自《晏子春秋》，有删减',
        text: '景公之时，雨雪①三日而不霁。公[被]狐白之裘，坐堂侧陛②。晏子入见，立有间。公曰：“怪哉！雨雪三日而天不寒。”晏子对曰：“天不寒乎？”公笑。晏子曰：“婴③闻古之贤君，饱而知人之饥，温而知人之寒，逸而知人之劳。今君不知也。”公曰：“善！寡人闻命④矣。”乃令出裘发粟以与饥寒者。',
        notes: [
          { mark: '①', term: '雨（yù）雪', desc: '下雪。雨，落，降，用作动词。' },
          { mark: '②', term: '陛', desc: '宫殿的台阶。' },
          { mark: '③', term: '婴', desc: '晏子名晏婴。' },
          { mark: '④', term: '闻命', desc: '受到教诲。' },
        ],
        questions: [
          {
            id: 'bei-p3-q1',
            type: 'choice',
            prompt: '下列句中的“被”与例句“公[被]狐白之裘”中的“被”意思不同的一项是',
            options: [
              { key: 'A', text: '军士吏[被]甲' },
              { key: 'B', text: '将军身[被]坚执锐' },
              { key: 'C', text: '同舍生皆[被]绮绣' },
              { key: 'D', text: '[被]白发，欺人奈何' },
            ],
            methodTag: '课内迁移法',
            hint: '选项均为课内句子。例句中“狐白之裘”是皮衣，看哪一项后面接的不是衣物/铠甲。',
            answer: 'D',
            analysis: '例句中的“被”同“披”，译为“穿着”。A、B、C 三项中的“被”均同“披”，译为“穿着”；D 项中的“被”同“披”，译为“披散”。故选 D。',
          },
        ],
        translation: '齐景公在位时，雪下了好几天却不转晴。景公**穿着**用狐狸白毛做的皮衣，坐在宫殿侧面的台阶上。晏子进宫谒见，站了一会儿。景公说：“奇怪了！雪下了好几天可天气却不寒冷。”晏子回答说：“天气不冷吗？”景公笑了。晏子说：“我听说古代贤德的国君，自己吃饱并且知道百姓的饥饿，自己穿暖并且知道百姓的寒冷，自己安逸并且知道百姓的劳苦。现在您不知道。”景公说：“说得好！我受到教诲了。”于是下令拿出大衣和粮食发给饥寒交加的人。',
      },
    ],
  },
];

// 附录 1：中考常考文言文虚词 01 之
export const FUNCTION_WORD_ZHI = {
  code: '01',
  char: '之',
  pinyin: 'zhī',
  tip: '“之”的用法及意义在统编七下第 17 课《爱莲说》中比较典型，建议复习时重点识记。',
  classicExamples: [
    { text: '水陆草木[之]花 / 花[之]隐逸者也', usage: '助词，相当于“的”' },
    { text: '菊[之]爱 / 莲[之]爱 / 牡丹[之]爱', usage: '宾语前置的标志，不译' },
    { text: '予独爱莲[之]出淤泥而不染', usage: '助词，用于主语和谓语之间，取消句子的独立性' },
  ],
  mnemonic: '“之”字可代人事物，用作动词“去，往，到”；用作助词可不译，定名之间译为“的”。',
  buckets: [
    { id: 1, title: '第三人称代词', desc: '他（她、它），他（她、它）们' },
    { id: 2, title: '指示代词', desc: '这，这件事，这样（的），那样' },
    { id: 3, title: '结构助词“的”', desc: '助词，相当于“的”' },
    { id: 4, title: '宾语前置标志', desc: '宾语前置的标志，不译（教材课下注释）' },
    { id: 5, title: '取消句子独立性', desc: '助词，用于主语和谓语之间，取消句子独立性，不译' },
    { id: 6, title: '音节助词', desc: '助词，在句中只起调节音节的作用，无实义' },
    { id: 7, title: '定语后置标志', desc: '定语后置的标志，不译（教材课下注释）' },
    { id: 8, title: '动词“往/到”', desc: '动词，往，到……去' },
  ],
  // 20 句教材原句及其严格对应答案（出自参考答案 p.61）
  sentences: [
    { id: 1, num: '①', grade: '七年级', text: '学而时习[之]', source: '《〈论语〉十二章》', bucketId: 6 },
    { id: 2, num: '②', grade: '七年级', text: '何陋[之]有', source: '《陋室铭》', bucketId: 4 },
    { id: 3, num: '③', grade: '七年级', text: '无丝竹[之]乱耳', source: '《陋室铭》', bucketId: 5 },
    { id: 4, num: '④', grade: '七年级', text: '唐人尚未盛为[之]', source: '《活板》', bucketId: 2 },
    { id: 5, num: '⑤', grade: '八年级', text: '春冬[之]时', source: '《三峡》', bucketId: 3 },
    { id: 6, num: '⑥', grade: '八年级', text: '丈夫[之]冠也', source: '《富贵不能淫》', bucketId: 5 },
    { id: 7, num: '⑦', grade: '八年级', text: '曾不能损魁父[之]丘', source: '《愚公移山》', bucketId: 2 },
    { id: 8, num: '⑧', grade: '八年级', text: '已而[之]细柳军', source: '《周亚夫军细柳》', bucketId: 8 },
    { id: 9, num: '⑨', grade: '八年级', text: '处处志[之]', source: '《桃花源记》', bucketId: 6 },
    { id: 10, num: '⑩', grade: '八年级', text: '闻[之]，欣然规往', source: '《桃花源记》', bucketId: 2 },
    { id: 11, num: '⑪', grade: '八年级', text: '其此[之]谓乎', source: '《虽有嘉肴》', bucketId: 4 },
    { id: 12, num: '⑫', grade: '八年级', text: '马[之]千里者', source: '《马说》', bucketId: 7 },
    { id: 13, num: '⑬', grade: '九年级', text: '属予作文以记[之]', source: '《岳阳楼记》', bucketId: 2 },
    { id: 14, num: '⑭', grade: '九年级', text: '居庙堂[之]高则忧其民', source: '《岳阳楼记》', bucketId: 7 },
    { id: 15, num: '⑮', grade: '九年级', text: '醉翁[之]意不在酒', source: '《醉翁亭记》', bucketId: 3 },
    { id: 16, num: '⑯', grade: '九年级', text: '从乡[之]先达执经叩问', source: '《送东阳马生序》', bucketId: 3 },
    { id: 17, num: '⑰', grade: '九年级', text: '则心不若余[之]专耳', source: '《送东阳马生序》', bucketId: 2 },
    { id: 18, num: '⑱', grade: '九年级', text: '公将鼓[之]', source: '《曹刿论战》', bucketId: 6 },
    { id: 19, num: '⑲', grade: '九年级', text: '徐公来，孰视[之]', source: '《邹忌讽齐王纳谏》', bucketId: 1 },
    { id: 20, num: '⑳', grade: '九年级', text: '此悉贞良死节[之]臣', source: '《出师表》', bucketId: 3 },
  ],
};

// 附录 2：中考文言文常见文化常识 01 任职、授官、升迁
export const CULTURE_TOPIC_01 = {
  code: '01',
  title: '任职、授官、升迁',
  intro: '按中考出现频率由高到低排序。读懂课外人物传记时，这 10 个官职变动高频字几乎每篇必见。',
  items: [
    {
      id: 'c1',
      term: '任',
      pinyin: 'rèn',
      tag: '任职 / 委任',
      meaning: '① 担当，担任；② 委任，任用。',
      examples: [
        { text: '送杜少府之[任]蜀州', source: '《送杜少府之任蜀州》' },
        { text: '公[任]江西浮梁令时', source: '《听雨轩笔记》' },
        { text: '受[任]于败军之际', source: '《出师表》' },
      ],
    },
    {
      id: 'c2',
      term: '授',
      pinyin: 'shòu',
      tag: '授官',
      meaning: '委任，任命。',
      examples: [
        { text: '[授]赣州路会昌州判官', source: '《元史·列传第七十九》' },
      ],
    },
    {
      id: 'c3',
      term: '除',
      pinyin: 'chú',
      tag: '高频易错 · 授官',
      meaning: '任命，授职。（注意：不是“开除”，指“除旧职授新职”！）',
      examples: [
        { text: '又[除]魏州刺史', source: '《旧唐书·卷一八五》' },
        { text: '一日选东宫官，忽自中批[除]晏殊', source: '《梦溪笔谈》' },
      ],
    },
    {
      id: 'c4',
      term: '拜',
      pinyin: 'bài',
      tag: '授官',
      meaning: '授予官职。',
      examples: [
        { text: '即日[拜]右拾遗', source: '《旧唐书·柳公权传》' },
      ],
    },
    {
      id: 'c5',
      term: '征',
      pinyin: 'zhēng',
      tag: '征召',
      meaning: '召，征召（多指皇帝亲自征聘）。',
      examples: [
        { text: '[征]轨入朝', source: '《隋书·赵轨传》' },
      ],
    },
    {
      id: 'c6',
      term: '擢',
      pinyin: 'zhuó',
      tag: '升迁',
      meaning: '选拔，提拔。',
      examples: [
        { text: '帝亲[擢]万里为侍读', source: '《宋史·杨万里传》' },
      ],
    },
    {
      id: 'c7',
      term: '迁',
      pinyin: 'qiān',
      tag: '调动 / 升迁',
      meaning: '调动官职，多指升职。（贬官通常叫“左迁”）',
      examples: [
        { text: '即[迁]本部尚书', source: '《明史·于谦传》' },
      ],
    },
    {
      id: 'c8',
      term: '拔',
      pinyin: 'bá',
      tag: '升迁',
      meaning: '提拔。',
      examples: [
        { text: '是以先帝简[拔]以遗陛下', source: '《出师表》' },
        { text: '帝亲[拔]为第一', source: '《宋史·文天祥传》' },
      ],
    },
    {
      id: 'c9',
      term: '陟',
      pinyin: 'zhì',
      tag: '升迁',
      meaning: '提拔、晋升。（与“黜”相对）',
      examples: [
        { text: '[陟]罚臧否', source: '《出师表》' },
      ],
    },
    {
      id: 'c10',
      term: '封',
      pinyin: 'fēng',
      tag: '封赏',
      meaning: '帝王授予功臣或子孙以土地、爵位或名号，授给官职。',
      examples: [
        { text: '未有[封]侯之赏', source: '《鸿门宴》' },
        { text: '乃悉[封]唯徐卢为列侯', source: '《史记·绛侯周勃世家》' },
      ],
    },
  ],
};
