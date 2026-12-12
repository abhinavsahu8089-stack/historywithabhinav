import type { AppState, Topic } from '../types';
import { AIBAK_TOPIC } from './chapters/aibak';
import { ILTUTMISH_TOPIC } from './chapters/iltutmish';
import { RAZIA_TOPIC } from './chapters/razia';
import { REVOLT_1857_TOPIC } from './chapters/revolt1857';

export const STORAGE_KEY = 'itihas_manthan_pro_rpg_v3';

export const TOPICS: Topic[] = [
  AIBAK_TOPIC,
  ILTUTMISH_TOPIC,
  RAZIA_TOPIC,
  REVOLT_1857_TOPIC,
];

export const DEFAULT_STATE: AppState = {
  theme: 'dark',
  xp: 150,
  streak: 1,
  lastVisitDate: '',
  solvedCount: 4,
  rpgWins: 0,
  focusSeconds: 20 * 60,
  masteredTopics: [],
  feynmanNotes: {},
  topicProgress: {
    razia: {
      visitedTabs: ['story', 'notes', 'facts', 'rpg', 'figures', 'timeline'],
      solvedQuizKeys: ['level1_0', 'level2_0'],
      solvedPyqIndexes: [0],
      puzzleDone: false,
      trapDone: false,
      bossDone: false,
      wireDone: false,
    },
  },
  srsItems: [
    { id: 's1', bucket: 1, topic: 'कुतुबुद्दीन ऐबक', text: 'अढ़ाई दिन का झोंपड़ा मूलतः चौहान शासक विग्रहराज चतुर्थ द्वारा निर्मित संस्कृत विद्यालय था।' },
    { id: 's2', bucket: 3, topic: 'इल्तुतमिश', text: '1229 ई. में बगदाद के अब्बासी खलीफा अल-मुस्तनसिर बिल्लाह से मान्यता पाने वाला प्रथम सुल्तान इल्तुतमिश था।' },
    { id: 's3', bucket: 7, topic: 'रजिया सुल्तान', text: 'रजिया ने पर्दा प्रथा त्यागकर पुरुषों की तरह कुबा (कोट) और कुलाह (टोपी) पहनकर दरबार लगाया।' },
    { id: 's4', bucket: 21, topic: '1857 की क्रांति', text: '1857 के विद्रोह के बाद सेना के पुनर्गठन हेतु पील आयोग (Peel Commission) गठित हुआ।' },
  ],
  mistakeVault: [
    {
      id: 'mv1',
      source: 'UPPSC Pre PYQ • कुतुबुद्दीन ऐबक',
      question: 'निम्नलिखित में से किसने प्रसिद्ध कुतुब मीनार के निर्माण में योगदान नहीं दिया?',
      options: ['कुतुबुद्दीन ऐबक', 'इल्तुतमिश', 'गियासुद्दीन तुगलक', 'फिरोजशाह तुगलक'],
      correct: 2,
      explanation: 'नींव ऐबक ने रखी, इल्तुतमिश ने 4 मंजिलें पूरी कीं और फिरोजशाह तुगलक ने 5वीं मंजिल बनवाई। गियासुद्दीन तुगलक का इससे संबंध नहीं है।',
    },
    {
      id: 'mv2',
      source: 'UPSC Prelims PYQ • रजिया सुल्तान',
      question: 'रजिया सुल्तान ने किस गैर-तुर्क अमीर को "अमीर-ए-आखूर" (अस्तबल का प्रधान) नियुक्त किया था?',
      options: ['मलिक अल्तूनिया', 'जमालुद्दीन याकूत', 'ऐतगीन', 'बहाउद्दीन तुगरिल'],
      correct: 1,
      explanation: 'अबिसीनियाई हब्शी सरदार जमालुद्दीन याकूत को अमीर-ए-आखूर नियुक्त करने से तुर्कान-ए-चिहलगानी विद्रोही हो गए।',
    },
  ],
  diaryItems: [
    {
      id: 'd1',
      topic: 'कुतुबुद्दीन ऐबक (1206–1210 ई.)',
      level: 'एडवांस लेवल',
      html: 'ऐबक ने तलवार के स्थान पर <span class="hl-upsc">वैवाहिक कूटनीति</span> का सहारा लिया—स्वयं <span class="hl-ruler">ताजुद्दीन यल्दौज़</span> की पुत्री से विवाह किया, बहन का विवाह <span class="hl-ruler">कुबाचा</span> से और पुत्री का विवाह <span class="hl-ruler">इल्तुतमिश</span> से किया।',
    },
  ],
};
