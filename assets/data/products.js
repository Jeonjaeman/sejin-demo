/* 세진에스앤피 데모 공용 제품 데이터. 고객 기획안(구글 사이트)의 메뉴·제품명·한 줄 설명을 그대로 옮긴 것.
   전 데모가 이 파일 하나를 읽는다: <script src="../assets/data/products.js"></script> → window.SEJIN
   img 는 ../assets/gen/<img>.webp (투명 배경 누끼, 약 1200px). 관리자에서 제품을 추가·삭제하는 구조를 보여 주려는 것이므로
   목록·상세 화면은 반드시 이 데이터로 그린다(HTML에 제품을 손으로 박지 않는다). */
window.SEJIN = {
  company: {
    ko: "세진에스앤피(주)", en: "SEJIN S&P",
    slogan: "산업 현장의 안전을 위한 전문 폭발방지 솔루션",
    sub: "기술 전문성과 현장 경험을 바탕으로 사람과 설비, 산업의 안전을 지킵니다.",
    address: "서울시 금천구 가산디지털2로 143, 가산어반워크 II 918호",
    tel: "02-842-1395", fax: "02-842-1397", email: "safety@thesejin.co.kr"
  },
  categories: [
    { id: "fireye", ko: "FIREYE", en: "Flame Scanner & Burner Control", desc: "산업용 버너의 안전하고 효율적인 운전을 위한 글로벌 화염 제어 솔루션",
      groups: [
        { ko: "Flame Scanner", desc: "버너의 화염 유무를 감지하고 연소 상태를 모니터링하는 장치" },
        { ko: "Igniter & Pilot Burner", desc: "산업용 버너의 안정적인 점화를 위한 장치" },
        { ko: "NXM2G", desc: "버너 및 보일러의 연소 효율을 관리하는 제어 장치" },
        { ko: "Burner Pro", desc: "버너의 운전과 화염 상태를 감시하고 안전하게 제어하는 장치" }
      ] },
    { id: "prevention", ko: "폭발예방솔루션", en: "Explosion Prevention", desc: "점화원(스파크) 등 위험요인을 조기에 감지하여 화재·폭발 발생을 사전에 예방하는 솔루션",
      groups: [
        { ko: "스파크감지소화시스템", desc: "덕트 내 스파크를 감지하고 즉시 소화하는 솔루션" },
        { ko: "점화원 및 폭발 위험 관리 시스템", desc: "점화원 제거 및 폭발 분위기 억제를 통한 위험 사전 차단" },
        { ko: "설비 모니터링 시스템", desc: "주요 설비의 이상 상태를 실시간으로 감지하고, 화재·폭발 위험을 조기에 대응" },
        { ko: "방폭 안전장비", desc: "폭발 위험 환경에서도 안전하게 사용할 수 있는 방폭 특화 장비" },
        { ko: "자동소화장치", desc: "화재 발생 시 열을 감지하여 소화약제를 자동으로 방출하는 장치" }
      ] },
    { id: "protection", ko: "폭발방지솔루션", en: "Explosion Protection", desc: "설비 내부 폭발의 확산을 억제하고 피해를 최소화하는 안전 솔루션",
      groups: [
        { ko: "폭발 방산 시스템", desc: "폭압을 신속히 배출하여 설비와 인명을 보호" },
        { ko: "폭발 차단 시스템", desc: "폭발의 확산을 차단하여 배관 및 설비로의 전이를 방지" },
        { ko: "폭발 억제 시스템", desc: "폭발 발생 초기단계에서 화염과 압력을 신속히 억제" },
        { ko: "폭발 방향전환 시스템", desc: "폭발 시 공기 흐름을 안전한 방향으로 전환하여 피해를 최소화" },
        { ko: "배터리 안전장비", desc: "배터리의 안전한 보관 및 사고 확산 방지" }
      ] },
    { id: "airflow", ko: "AIR FLOW", en: "Airflow Measurement", desc: "공조 및 산업 설비의 풍량을 정확하게 측정하고 모니터링하는 계측 솔루션",
      groups: [ { ko: "풍량 센서", desc: "덕트 내 풍량과 풍속을 측정하는 센서" }, { ko: "풍량 트랜스미터", desc: "풍량을 계측하고 신호로 전송하는 장치" } ] },
    { id: "consulting", ko: "안전컨설팅", en: "Safety Consulting", desc: "분체 시료 테스트를 통한 폭발 특성 분석과 화재·폭발 전문가의 안전진단 및 위험성평가 컨설팅", groups: [] }
  ],
  products: [
    /* FIREYE 8 */
    { id: "insight", cat: "fireye", group: 0, ko: "InSight", en: "Flame Scanner", desc: "UV·IR 기반의 고신뢰성 화염 감지", img: "p_scanner" },
    { id: "insight2", cat: "fireye", group: 0, ko: "InSight II", en: "Flame Scanner", desc: "고도화된 화염 감지 및 분석", img: "p_scanner2" },
    { id: "phoenix", cat: "fireye", group: 0, ko: "Phoenix", en: "Flame Scanner", desc: "자체 진단 기능을 갖춘 화염 감지", img: "p_phoenix" },
    { id: "simplicity", cat: "fireye", group: 0, ko: "Simplicity", en: "Flame Scanner", desc: "간결한 구조의 화염 감지 및 제어", img: "p_simplicity" },
    { id: "surefire", cat: "fireye", group: 1, ko: "SureFire Igniters", en: "High Energy Igniter", desc: "안정적이고 신뢰성 높은 점화 장치", img: "p_igniter" },
    { id: "surefire2", cat: "fireye", group: 1, ko: "SureFire II Pilots", en: "Pilot Burner", desc: "다양한 버너에 적용 가능한 파일럿 버너", img: "p_pilot" },
    { id: "nxm2g", cat: "fireye", group: 2, ko: "NXM2G", en: "Combustion Efficiency Controller", desc: "연소 효율 향상 및 에너지 절감 제어", img: "p_controller" },
    { id: "burnerpro", cat: "fireye", group: 3, ko: "BurnerPro", en: "Burner Safety Controller", desc: "버너 안전 제어 및 화염 감시", img: "p_burnerpro" },
    /* 폭발예방 10 */
    { id: "spark", cat: "prevention", group: 0, ko: "스파크 감지 소화 시스템", en: "Spark Detection System", desc: "덕트 내 스파크를 감지하고 즉시 소화", img: "p_spark" },
    { id: "earthing", cat: "prevention", group: 1, ko: "접지 모니터링 시스템", en: "Earthing Monitoring System", desc: "설비의 접지 상태 실시간 감시", img: "p_earthing" },
    { id: "abortgate", cat: "prevention", group: 1, ko: "어볼트 게이트", en: "Abort Gate", desc: "위험 요소를 외부로 배출해 확산 방지", img: "p_abortgate" },
    { id: "inerting", cat: "prevention", group: 1, ko: "화재 가스 감지 소화 시스템", en: "Inerting System", desc: "불활성 가스로 폭발 분위기 억제", img: "p_inerting" },
    { id: "bucket", cat: "prevention", group: 2, ko: "버켓 엘리베이터 모니터링 시스템", en: "Bucket Elevator Monitoring System", desc: "버켓 엘리베이터 위험 구간 실시간 감시", img: "p_bucket" },
    { id: "tempdetect", cat: "prevention", group: 2, ko: "자연발화 감지 시스템", en: "Temperature Detection System", desc: "저장설비 온도 감지로 자연발화 예방", img: "p_tempdetect" },
    { id: "dustmonitor", cat: "prevention", group: 2, ko: "분진감지기", en: "Dust Monitor", desc: "공정 내 분진 농도 실시간 측정", img: "p_dustmonitor" },
    { id: "exphone", cat: "prevention", group: 3, ko: "방폭 전화기", en: "Explosion Proof Telephone", desc: "폭발 위험 지역용 방폭 통신장비", img: "p_exphone" },
    { id: "exvacuum", cat: "prevention", group: 3, ko: "방폭 청소기", en: "Explosion-proof Vacuum Cleaner", desc: "ATEX 인증 방폭형 산업용 청소기", img: "p_exvacuum" },
    { id: "autofire", cat: "prevention", group: 4, ko: "자동소화장치", en: "Automatic Fire Suppression System", desc: "화재 열 감지 시 자동으로 소화약제 방출", img: "p_autofire" },
    /* 폭발방지 9 */
    { id: "vent", cat: "protection", group: 0, ko: "폭압방산구", en: "Explosion Vent Panel", desc: "폭압과 화염을 외부로 배출", img: "p_vent" },
    { id: "flameless", cat: "protection", group: 0, ko: "폭발소염벤트", en: "Flameless Vent", desc: "폭압 배출 및 화염 소염", img: "p_flameless" },
    { id: "essvent", cat: "protection", group: 0, ko: "ESS 컨테이너 폭발벤트", en: "ESS Container Explosion Vent", desc: "컨테이너 내부 폭발 압력과 화염을 외부로 방출", img: "p_essvent" },
    { id: "isovalve", cat: "protection", group: 1, ko: "폭발차단밸브", en: "Explosion Isolation Valve", desc: "배관을 통한 폭발 전이 차단", img: "p_isovalve", featured: true },
    { id: "rotary", cat: "protection", group: 1, ko: "방폭 로터리 밸브", en: "Explosion Proof Rotary Valve", desc: "분체 이송용 방폭 로터리 밸브", img: "p_rotary" },
    { id: "airlock", cat: "protection", group: 1, ko: "에어락 밸브", en: "Airlock Valve", desc: "압력 차를 유지하며 분체 이송", img: "p_airlock" },
    { id: "suppress", cat: "protection", group: 2, ko: "폭발억제장비", en: "Explosion Suppression System", desc: "폭발 초기 소화약제 분사", img: "p_suppress" },
    { id: "diverter", cat: "protection", group: 3, ko: "폭발 우회장치", en: "Explosion Diverter", desc: "폭발 발생 시 공기 흐름을 외부로 우회", img: "p_diverter" },
    { id: "battbox", cat: "protection", group: 4, ko: "배터리 방폭박스", en: "Battery Safety Box", desc: "배터리 안전 보관 및 폭주 반응 시 외부로부터 격리하여 2차 피해 예방", img: "p_battbox" },
    /* AIR FLOW 4 */
    { id: "hvacsensor", cat: "airflow", group: 0, ko: "공조용 풍량센서", en: "HVAC Airflow Sensor", desc: "공조(HVAC) 시스템의 풍량과 풍속을 정밀하게 측정하는 센서", img: "p_airprobe" },
    { id: "indsensor", cat: "airflow", group: 0, ko: "산업용 풍량센서", en: "Industrial Airflow Sensor", desc: "산업 설비의 덕트 내 풍량과 풍속을 측정하는 내구형 센서", img: "p_indsensor" },
    { id: "hvactx", cat: "airflow", group: 1, ko: "공조용 풍량 트랜스미터", en: "HVAC Airflow Transmitter", desc: "공조 시스템의 풍량을 계측·전송하는 트랜스미터", img: "p_transmitter" },
    { id: "indtx", cat: "airflow", group: 1, ko: "산업용 풍량 트랜스미터", en: "Industrial Airflow Transmitter", desc: "산업 현장의 풍량을 측정하고 신호로 전송하는 트랜스미터", img: "p_indtx" }
  ],
  /* 상세페이지 예시 1건: 고객 기획안의 "폭발차단밸브" 완성 예시를 그대로 옮김 */
  detail: {
    id: "isovalve",
    lead: "폭발 발생 시 배관을 통한 폭발 전파를 차단하여 연쇄 폭발로 인한 인명 및 설비 피해를 최소화하는 장치입니다.",
    certs: ["ATEX", "CE", "NFPA"],
    certNote: "상세 기술자료 및 카탈로그는 자료 요청을 통해 제공됩니다.",
    overviewTitle: "설비 간 폭발 전파 및 연쇄 폭발 방지",
    overview: [
      "분진을 취급하는 산업 현장에서는 집진기, 생산설비 등이 배관을 통해 연결되어 있어 한 설비에서 발생한 폭발이 다른 설비로 확산될 위험이 있습니다.",
      "폭발차단밸브는 이러한 폭발 전파 경로를 차단하여 연쇄 폭발로 인한 추가 피해를 최소화합니다.",
      "분진 특성과 배관 구조, 공정 환경에 따라 적합한 제품 선정이 필요합니다."
    ],
    overviewImg: "s_valve",
    specs: [
      ["적용 분진", "유기성 및 금속 분진 (St3, Kst 최대 440 bar·m/s)"],
      ["설치 방식", "수평 설치"],
      ["사이즈(배관구경)", "Ø71 ~ Ø1,000 mm (2.8\" ~ 39.4\", DIN 24154)"],
      ["재질", "탄소강(Carbon Steel) 또는 스테인리스강(Stainless Steel)"],
      ["사용 조건", "덕트 내 최대 분진 농도 < 0.50 oz/ft³ (500 g/m³), 최대 허용 압력 Pred 2 barg (29 psig)"],
      ["인증 및 규격", "ATEX (Ex D, EN 16447:2014), CE, NFPA 69"]
    ],
    specNote: "세부 사항 및 설치 조건은 기술 상담을 통해 확인하실 수 있습니다.",
    applications: [ { ko: "집진설비", img: "s_collector" }, { ko: "이송 배관", img: "s_duct" }, { ko: "사이클론", img: "s_plant" }, { ko: "저장설비", img: "s_system" } ]
  },
  /* 안전컨설팅: 상세보기 없는 항목 목록 */
  consulting: {
    tests: [
      { ko: "분체 화재폭발 시험", en: "Combustible Dust Testing", items: "입도분석, Pmax, Kst, MEC, MIE, MIT, LOC" },
      { ko: "가스·증기·액체 시험", en: "Gas, Vapour & Liquid Testing", items: "인화점, 폭발한계, 자연발화온도" },
      { ko: "정전기 위험성 시험", en: "Electrostatic Testing", items: "체적저항률, 표면저항률, 액체 전도도, 전하 완화시간" },
      { ko: "화학반응 위험성 시험", en: "Chemical Reaction Hazards Testing", items: "반응열, 발열반응, 열폭주 위험성" },
      { ko: "열적 안정성 시험", en: "Thermal Stability Testing", items: "열분해, 자연발열, 열적 안정성 평가" },
      { ko: "위험물 운송 및 분류 시험", en: "Transportation & Classification Testing", items: "UN 기준 위험물 운송 분류 및 물질 위험성 평가" }
    ],
    services: [
      { ko: "분진위험성평가 (DHA)", desc: "공정 내 분진의 화재·폭발 위험요소 분석 및 평가" },
      { ko: "폭발위험장소 설정 (도면 작성 포함)", desc: "폭발위험구역 분류 및 도면 작성" },
      { ko: "HAZOP Study", desc: "공정의 위험요소 도출 및 운전성 분석을 통한 위험 저감 대책 수립" },
      { ko: "안전설계", desc: "공정 및 설비에 대한 현장 맞춤형 안전대책 및 설계안 제시" },
      { ko: "설비 방호장치 시험 연구", desc: "방호장치의 성능 검증 및 적용 적합성 연구" }
    ]
  },
  /* 기획안에 적힌 거래처 이름(로고 이미지는 쓰지 않고 글자로만 표기) */
  partners: ["LG에너지솔루션", "LG화학", "SK온", "삼성", "포스코퓨처엠"],
  strengths: [ { ko: "설계/엔지니어링", en: "Engineering" }, { ko: "인증 검증", en: "Certification" }, { ko: "현장 적용 경험", en: "Field Experience" } ],
  cta: { title: "우리 사업장에도 적용할 수 있을까요?", desc: "현장 환경에 적합한 제품 선정부터 기술 검토, 견적까지 세진에스앤피가 함께합니다.", points: ["현장 맞춤 기술 상담", "제품 제안 및 견적 제공", "설치 및 기술 지원"], button: "기술 상담 및 견적문의" }
};
