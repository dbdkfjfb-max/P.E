import { Scenario, QuizQuestion } from '../types';

export const SCENARIOS: Scenario[] = [
  // 1. Soccer - 2v1 Wall Pass (Give & Go)
  {
    id: 'sc_2v1_wall',
    sport: 'soccer',
    title: '축구 - 2대1 벽패스 (Wall Pass / Give & Go)',
    subTitle: '최종 수비수 1명을 2인의 유기적 원터치 패스로 돌파하기',
    description: '볼을 잡은 중앙 공격수(P1)가 수비수(D1)를 자신 쪽으로 끌어당긴 후 측면 공격수(P2)에게 짧게 패스하고, P1은 수비 뒤쪽 공간으로 빠르게 침투하여 1:1 슈팅 찬스를 만듭니다.',
    difficulty: '하',
    courtType: 'soccer-half',
    initialOffense: [
      { id: 'P1', name: 'P1 볼 드리블러', pos: { x: 50, y: 72 }, roleName: '중앙 공격수' },
      { id: 'P2', name: 'P2 벽패서 (벽 역할)', pos: { x: 72, y: 52 }, roleName: '측면 포워드' },
    ],
    initialDefense: [
      { id: 'D1', name: 'D1 센터백 수비수', pos: { x: 50, y: 48 }, roleName: '최종 수비' },
    ],
    defenderPresets: [
      {
        id: 'step_out',
        name: '압박형 전진 수비',
        description: 'D1 수비수가 P1의 드리블을 저지하기 위해 전진할 때, 수비 뒤쪽에 거대한 빈 공간이 발생합니다.',
        positions: { D1: { x: 50, y: 58 } },
        reactionType: 'press',
      },
      {
        id: 'back_off',
        name: '지연형 물러서는 수비',
        description: 'D1 수비수가 물러서면 P2가 직접 중거리 슈팅을 때리거나 더 가깝게 접근하여 벽패스를 주고받습니다.',
        positions: { D1: { x: 50, y: 35 } },
        reactionType: 'zone',
      },
    ],
    recommendedSteps: [
      { playerId: 'P1', from: { x: 50, y: 72 }, to: { x: 50, y: 55 }, action: 'dribble', durationSec: 1.0 },
      { playerId: 'P1', from: { x: 50, y: 55 }, to: { x: 72, y: 52 }, action: 'pass', passToPlayerId: 'P2', durationSec: 0.8 },
      { playerId: 'P1', from: { x: 50, y: 55 }, to: { x: 50, y: 25 }, action: 'move', durationSec: 1.2 },
      { playerId: 'P2', from: { x: 72, y: 52 }, to: { x: 50, y: 25 }, action: 'pass', passToPlayerId: 'P1', durationSec: 0.8 },
      { playerId: 'P1', from: { x: 50, y: 25 }, to: { x: 50, y: 10 }, action: 'shoot', durationSec: 0.6 },
    ],
    successConditions: {
      maxDefensivePressure: 15,
      requiredPassCount: 2,
      targetZone: { xMin: 35, xMax: 65, yMin: 5, yMax: 30 },
    },
    educationalConcept: {
      title: '벽패스 (Wall Pass / 2대1 수비 허물기)',
      category: '수비 유인 & 공간 창출',
      description: '동료를 마치 벽(Wall)처럼 활용해 공을 한 번에 원터치로 튕겨내어 상대 수비수의 시선과 발을 묶고 뒷공간을 파괴하는 축구의 가장 대표적인 공격 전술입니다.',
      keyTakeaway: '수비수를 P1 쪽으로 먼저 끌어들인 뒤 패스 타이밍을 가져가는 것이 핵심입니다.',
      peCurriculumRef: '초/중/고 체육 - 축구 수비 허물기 및 공간 침투',
    },
    hint: 'P1을 수비수 D1 가까이 전진시킨 후 P2에게 패스하고, P1은 수비 뒤쪽 페널티 박스로 침투시키세요!',
  },

  // 2. Soccer - Triangle Passing & Support Angle
  {
    id: 'sc_triangle_pass',
    sport: 'soccer',
    title: '축구 - 삼각 패스 연계 & 수비 우위 형성',
    subTitle: '3명의 패싱 삼각형(Triangle)으로 상대 압박 탈출하기',
    description: '공을 가진 공격수 주변에 3각 패스 각도(Passing Option)를 지속해서 만들어 수비수 2명의 압박을 허물고 반대편 공간으로 공을 전환하여 슈팅 기회를 만듭니다.',
    difficulty: '중',
    courtType: 'soccer-half',
    initialOffense: [
      { id: 'P1', name: 'P1 중앙 미드필더', pos: { x: 50, y: 75 }, roleName: '볼 배급' },
      { id: 'P2', name: 'P2 좌측 윙어', pos: { x: 25, y: 55 }, roleName: '측면 삼각 지원' },
      { id: 'P3', name: 'P3 우측 포워드', pos: { x: 75, y: 55 }, roleName: '반대 전환 침투' },
    ],
    initialDefense: [
      { id: 'D1', name: 'D1 1차 압박 수비', pos: { x: 45, y: 65 }, roleName: '볼 압박' },
      { id: 'D2', name: 'D2 2차 커버 수비', pos: { x: 60, y: 48 }, roleName: '중앙 차단' },
    ],
    defenderPresets: [
      {
        id: 'heavy_press',
        name: '강한 좌측 전방 압박',
        description: 'D1과 D2 수비수가 P1과 P2 쪽으로 쏠려 압박할 때, 우측 P3 진영에 완벽한 반대 전환 공간이 열립니다.',
        positions: { D1: { x: 38, y: 65 }, D2: { x: 45, y: 52 } },
        reactionType: 'press',
      },
    ],
    recommendedSteps: [
      { playerId: 'P1', from: { x: 50, y: 75 }, to: { x: 25, y: 55 }, action: 'pass', passToPlayerId: 'P2', durationSec: 1.0 },
      { playerId: 'P1', from: { x: 50, y: 75 }, to: { x: 50, y: 45 }, action: 'move', durationSec: 1.2 },
      { playerId: 'P2', from: { x: 25, y: 55 }, to: { x: 50, y: 45 }, action: 'pass', passToPlayerId: 'P1', durationSec: 0.9 },
      { playerId: 'P1', from: { x: 50, y: 45 }, to: { x: 75, y: 30 }, action: 'pass', passToPlayerId: 'P3', durationSec: 1.0 },
      { playerId: 'P3', from: { x: 75, y: 55 }, to: { x: 50, y: 15 }, action: 'dribble', durationSec: 1.0 },
      { playerId: 'P3', from: { x: 50, y: 15 }, to: { x: 50, y: 8 }, action: 'shoot', durationSec: 0.5 },
    ],
    successConditions: {
      maxDefensivePressure: 20,
      requiredPassCount: 3,
      targetZone: { xMin: 35, xMax: 65, yMin: 5, yMax: 25 },
    },
    educationalConcept: {
      title: '삼각 패스 연계 (Triangle Support)',
      category: '수치적 우위 & 빌드업',
      description: '공을 소유한 동료를 중심으로 양옆에 최소 2개의 패스 선택지(Triangle)를 유지하여 상대 수비의 압박을 무력화하고 빠르게 반대 공간으로 전환하는 전략입니다.',
      keyTakeaway: '공을 받기 직전부터 삼각 각도를 형성해주는 오프더볼 지원 움직임이 핵심입니다.',
      peCurriculumRef: '중/고등학교 체육 - 축구 집단 연계 공격 전략',
    },
    hint: 'P1에서 P2로 리턴 패스를 주고받은 후 중앙 P1을 거쳐 반대쪽 넓은 빈 공간의 P3에게 전환 패스를 연결하세요!',
  },

  // 3. Soccer - Overlapping & Cutback
  {
    id: 'sc_overlap_cutback',
    sport: 'soccer',
    title: '축구 - 측면 오버래핑 & 컷백 크로스',
    subTitle: '풀백의 오버래핑 침투 후 골대 앞 컷백 패스',
    description: '윙어(P2)가 공을 소유하는 동안 사이드 풀백(P1)이 P2의 바깥쪽으로 오버래핑(Overlapping)하여 깊숙한 측면 공간을 확보하고, 골대 앞 반대 방향으로 잘라주는 컷백(Cutback) 패스로 슈팅 찬스를 만듭니다.',
    difficulty: '상',
    courtType: 'soccer-half',
    initialOffense: [
      { id: 'P1', name: 'P1 풀백 (윙백)', pos: { x: 20, y: 75 }, roleName: '오버래핑 플레이어' },
      { id: 'P2', name: 'P2 윙어', pos: { x: 30, y: 55 }, roleName: '볼 커넥터' },
      { id: 'P3', name: 'P3 스트라이커', pos: { x: 60, y: 35 }, roleName: '골잡이 (피니셔)' },
    ],
    initialDefense: [
      { id: 'D1', name: 'D1 측면 수비', pos: { x: 30, y: 48 }, roleName: '윙어 견제' },
      { id: 'D2', name: 'D2 센터백', pos: { x: 55, y: 30 }, roleName: '중앙 수비' },
    ],
    defenderPresets: [
      {
        id: 'center_compact',
        name: '중앙 밀집 수비',
        description: '수비진이 골대 앞 중앙으로 좁혀 수비할 때 측면 오버래핑 공간이 완벽히 비어있게 됩니다.',
        positions: { D1: { x: 38, y: 45 }, D2: { x: 55, y: 28 } },
        reactionType: 'zone',
      },
    ],
    recommendedSteps: [
      { playerId: 'P1', from: { x: 20, y: 75 }, to: { x: 15, y: 30 }, action: 'move', durationSec: 1.8 },
      { playerId: 'P2', from: { x: 30, y: 55 }, to: { x: 15, y: 30 }, action: 'pass', passToPlayerId: 'P1', durationSec: 1.0 },
      { playerId: 'P3', from: { x: 60, y: 35 }, to: { x: 50, y: 22 }, action: 'move', durationSec: 1.2 },
      { playerId: 'P1', from: { x: 15, y: 30 }, to: { x: 50, y: 22 }, action: 'pass', passToPlayerId: 'P3', durationSec: 1.0 },
      { playerId: 'P3', from: { x: 50, y: 22 }, to: { x: 50, y: 8 }, action: 'shoot', durationSec: 0.6 },
    ],
    successConditions: {
      maxDefensivePressure: 20,
      requiredPassCount: 2,
      targetZone: { xMin: 40, xMax: 60, yMin: 5, yMax: 25 },
    },
    educationalConcept: {
      title: '오버래핑 & 컷백 (Overlapping & Cutback)',
      category: '수비 수치 우위 & 측면 파괴',
      description: '동료의 뒤쪽 공간으로 크게 돌아서 뛰어넘어가는 오버래핑과, 엔드라인 부근에서 골대 반대 방향 중앙으로 낮고 빠르게 꺾어 차주는 컷백 패스의 연계 전술입니다.',
      keyTakeaway: '수비진이 골대를 바라보고 뒷걸음질 칠 때 컷백 패스는 수비 시야의 사각지대를 공격합니다.',
      peCurriculumRef: '고등학교 체육 - 축구 공간 창출 및 집단 공격 전술',
    },
    hint: 'P1을 측면 라인을 따라 골라인 부근까지 오버래핑시키고, P3는 페널티 아크 부근으로 잘라 들어오게 설정하세요!',
  },

  // 4. Soccer - Cut-in & Through Pass
  {
    id: 'sc_through_cutin',
    sport: 'soccer',
    title: '축구 - 공간 창출 컷인 & 킬 스루패스',
    subTitle: '오프더볼 대각선 컷인으로 수비 오프사이드 라인 무너뜨리기',
    description: '중앙 미드필더(P1)가 공을 잡고 시선을 끄는 동안, 측면 윙어(P2)가 대각선으로 페널티 박스 안쪽으로 컷인(Cut-in) 침투하고, 수비수(D1)의 키를 넘기는 스루패스로 득점합니다.',
    difficulty: '중',
    courtType: 'soccer-half',
    initialOffense: [
      { id: 'P1', name: 'P1 중앙 플레이메이커', pos: { x: 50, y: 70 }, roleName: '스루패서' },
      { id: 'P2', name: 'P2 대각선 컷인 윙어', pos: { x: 80, y: 55 }, roleName: '침투 포워드' },
      { id: 'P3', name: 'P3 타겟 스트라이커', pos: { x: 30, y: 40 }, roleName: '수비 유인 미끼' },
    ],
    initialDefense: [
      { id: 'D1', name: 'D1 오프사이드 라인 센터백', pos: { x: 45, y: 42 }, roleName: '최종 대형' },
      { id: 'D2', name: 'D2 측면 마크', pos: { x: 70, y: 48 }, roleName: '윙어 견제' },
    ],
    defenderPresets: [
      {
        id: 'offside_trap',
        name: '오프사이드 트랩 전진 수비',
        description: 'D1과 D2 수비 라인이 높게 형성될 때 P2의 기습적인 대각선 컷인 스루패스는 골키퍼와의 1:1 찬스를 보장합니다.',
        positions: { D1: { x: 45, y: 50 }, D2: { x: 68, y: 52 } },
        reactionType: 'press',
      },
    ],
    recommendedSteps: [
      { playerId: 'P1', from: { x: 50, y: 70 }, to: { x: 50, y: 60 }, action: 'dribble', durationSec: 1.0 },
      { playerId: 'P2', from: { x: 80, y: 55 }, to: { x: 50, y: 25 }, action: 'move', durationSec: 1.4 },
      { playerId: 'P1', from: { x: 50, y: 60 }, to: { x: 50, y: 25 }, action: 'pass', passToPlayerId: 'P2', durationSec: 1.0 },
      { playerId: 'P2', from: { x: 50, y: 25 }, to: { x: 50, y: 10 }, action: 'shoot', durationSec: 0.6 },
    ],
    successConditions: {
      maxDefensivePressure: 15,
      requiredPassCount: 1,
      targetZone: { xMin: 35, xMax: 65, yMin: 5, yMax: 30 },
    },
    educationalConcept: {
      title: '대각선 컷인 & 스루패스 (Through Pass)',
      category: '오프더볼 공간 침투',
      description: '상대 수비수의 시선이 볼 소유자에게 고정된 틈을 타 터치라인 근처의 공격수가 중앙 빈 공간으로 대각선 꺾어 들어가며 수비 뒷공간 패스를 받는 명품 득점 공식입니다.',
      keyTakeaway: '패서의 공간 패스 타이밍과 침투 공격수의 오프사이드 방지 스타트 타이밍의 조화입니다.',
      peCurriculumRef: '중/고등학교 체육 - 축구 수비 라인 파괴 및 스루패스',
    },
    hint: 'P2 윙어를 수비 뒷공간 페널티 박스 중앙(y:25)으로 대각선 이동 경로를 지정하고, P1의 직진 스루패스를 연결하세요!',
  },

  // 5. Soccer - High Pressing & Cover Defense
  {
    id: 'sc_high_press_cover',
    sport: 'soccer',
    title: '축구 - 수비 전략: 1차 압박 & 2차 커버링',
    subTitle: '상대 볼 소유자 지연 및 협력 수비로 공 탈취하기',
    description: '공을 가진 상대 플레이어에게 1차 수비수(D1)가 길목을 막아 압박(Challenge)하고, 2차 수비수(D2)가 배후 공간을 커버(Cover)하여 상대 패스 실수를 유도합니다.',
    difficulty: '중',
    courtType: 'soccer-half',
    initialOffense: [
      { id: 'P1', name: 'P1 상대 미드필더', pos: { x: 50, y: 70 }, roleName: '상대 볼 핸들러' },
      { id: 'P2', name: 'P2 상대 윙어', pos: { x: 80, y: 50 }, roleName: '상대 패스 옵션' },
    ],
    initialDefense: [
      { id: 'D1', name: 'D1 1차 압박 수비수', pos: { x: 50, y: 55 }, roleName: '직접 압박' },
      { id: 'D2', name: 'D2 2차 커버 수비수', pos: { x: 65, y: 40 }, roleName: '뒷공간 커버' },
    ],
    defenderPresets: [
      {
        id: 'compact_press',
        name: '골대 중심 간격 유지',
        description: 'D1이 진행 방향을 외곽으로 유도하고, D2가 중앙 패스 길목을 완벽히 도려서 공을 탈취합니다.',
        positions: { D1: { x: 50, y: 58 }, D2: { x: 62, y: 45 } },
        reactionType: 'press',
      },
    ],
    recommendedSteps: [
      { playerId: 'D1', from: { x: 50, y: 55 }, to: { x: 50, y: 65 }, action: 'move', durationSec: 1.0 },
      { playerId: 'D2', from: { x: 65, y: 40 }, to: { x: 55, y: 50 }, action: 'move', durationSec: 1.0 },
      { playerId: 'P1', from: { x: 50, y: 70 }, to: { x: 55, y: 50 }, action: 'pass', passToPlayerId: 'D2', durationSec: 0.8 },
    ],
    successConditions: {
      maxDefensivePressure: 10,
      requiredPassCount: 1,
      targetZone: { xMin: 40, xMax: 60, yMin: 40, yMax: 60 },
    },
    educationalConcept: {
      title: '수비 전략: 압박과 커버 (Press & Cover)',
      category: '조직적 수비 & 압박',
      description: '수비는 혼자 하는 것이 아닙니다. 1차 수비수가 공을 가진 선수의 속도를 줄이고(Delay), 2차 수비수가 뒷공간이나 패스 경로를 보완(Cover)하여 안정적으로 공권을 회수합니다.',
      keyTakeaway: '골대 쪽 중앙 지역으로 길목을 열어주지 않고 외곽으로 지연시키는 정교한 수비 각도가 핵심입니다.',
      peCurriculumRef: '중/고등학교 체육 - 축구 수비 조직 및 협력 방어 전략',
    },
    hint: 'D1 수비수로 P1의 정면을 막고, D2 수비수를 P1과 P2 사이 길목에 배치하여 차단하세요!',
  },

  // 6. Futsal 4v4 Rotations & Post Play
  {
    id: 'sc_futsal_diamond',
    sport: 'soccer',
    title: '풋살 4대4 - 다이아몬드 로테이션 & 피봇 포스트 플레이',
    subTitle: '狹小한 풋살 구장에서 피봇(Pivot)을 활용한 3자 연계 득점',
    description: '픽스(P1)가 아라(P2)에게 공을 전달하고, 최전방 피봇(P3)이 상대 수비를 등지고 볼을 지켜낸 후 차고 들어오는 아라에게 3자 패스로 연결해 마무리합니다.',
    difficulty: '상',
    courtType: 'soccer-half',
    initialOffense: [
      { id: 'P1', name: 'P1 픽스 (후방 앵커)', pos: { x: 50, y: 80 }, roleName: '후방 조율' },
      { id: 'P2', name: 'P2 사이드 아라', pos: { x: 25, y: 60 }, roleName: '측면 전달' },
      { id: 'P3', name: 'P3 전방 피봇', pos: { x: 50, y: 35 }, roleName: '포스트업 피봇' },
    ],
    initialDefense: [
      { id: 'D1', name: 'D1 픽스 수비', pos: { x: 50, y: 30 }, roleName: '피봇 밀착 수비' },
      { id: 'D2', name: 'D2 아라 수비', pos: { x: 30, y: 52 }, roleName: '측면 방어' },
    ],
    defenderPresets: [
      {
        id: 'futsal_tight',
        name: '풋살 맨투맨 밀착 수비',
        description: '상대 수비가 밀착할 때 최전방 피봇 P3의 등지기(Post-up) 능력과 리턴 패스 타이밍이 득점을 결정짓습니다.',
        positions: { D1: { x: 50, y: 28 }, D2: { x: 28, y: 50 } },
        reactionType: 'man-to-man',
      },
    ],
    recommendedSteps: [
      { playerId: 'P1', from: { x: 50, y: 80 }, to: { x: 25, y: 60 }, action: 'pass', passToPlayerId: 'P2', durationSec: 0.8 },
      { playerId: 'P2', from: { x: 25, y: 60 }, to: { x: 50, y: 35 }, action: 'pass', passToPlayerId: 'P3', durationSec: 0.8 },
      { playerId: 'P2', from: { x: 25, y: 60 }, to: { x: 50, y: 20 }, action: 'move', durationSec: 1.2 },
      { playerId: 'P3', from: { x: 50, y: 35 }, to: { x: 50, y: 20 }, action: 'pass', passToPlayerId: 'P2', durationSec: 0.8 },
      { playerId: 'P2', from: { x: 50, y: 20 }, to: { x: 50, y: 10 }, action: 'shoot', durationSec: 0.5 },
    ],
    successConditions: {
      maxDefensivePressure: 20,
      requiredPassCount: 3,
      targetZone: { xMin: 35, xMax: 65, yMin: 5, yMax: 25 },
    },
    educationalConcept: {
      title: '풋살 다이아몬드 & 피봇 연계 (Futsal Rotations)',
      category: '좁은 공간 컨트롤 & 빠른 판단',
      description: '좁은 풋살 코트에서 최전방 피봇(Pivot)이 수비를 등지고 공을 소유하는 동안, 사이드 아라(Ala)가 재빠르게 중앙 공간으로 파고들어 리턴 패스를 슈팅으로 연결하는 전술입니다.',
      keyTakeaway: '풋살의 핵심은 공을 받는 선수의 원터치 리턴 능력과 2초 이내 빠른 전술 판단입니다.',
      peCurriculumRef: '초/중/고 체육 - 풋살 및 축구형 게임 공격 전략',
    },
    hint: 'P1 -> P2 -> P3(피봇) 순서로 공을 투입하고, P2를 골대 앞 중앙으로 침투시켜 피봇 P3의 리턴 패스를 이어받으세요!',
  },

  // 7. Basketball 3v3 - Pick & Roll
  {
    id: 'bb_pnr_screen',
    sport: 'basketball',
    title: '3대3 농구 - 픽 앤 롤 (Pick & Roll)',
    subTitle: '스크린을 활용하여 림 근처 빈 공간 침투하기',
    description: '공을 가지고 있는 가드(P1)를 위해 피벗(P2)이 수비수(D1)에게 스크린을 서주고, 스크린 후 림 방향으로 빠르게 롤(Roll)하여 패스를 받아 득점합니다.',
    difficulty: '중',
    courtType: 'basketball-half',
    initialOffense: [
      { id: 'P1', name: '1번 가드(볼키퍼)', pos: { x: 50, y: 75 }, roleName: '볼 핸들러' },
      { id: 'P2', name: '2번 빅맨(스크리너)', pos: { x: 30, y: 60 }, roleName: '스크리너 & 롤맨' },
      { id: 'P3', name: '3번 슈터(코너)', pos: { x: 80, y: 65 }, roleName: '외곽 지원' },
    ],
    initialDefense: [
      { id: 'D1', name: 'D1 수비수(가드 전담)', pos: { x: 50, y: 68 }, roleName: '밀착 수비' },
      { id: 'D2', name: 'D2 수비수(빅맨 전담)', pos: { x: 32, y: 52 }, roleName: '골밑 수비' },
      { id: 'D3', name: 'D3 수비수(코너 견제)', pos: { x: 75, y: 60 }, roleName: '헬프 수비' },
    ],
    defenderPresets: [
      {
        id: 'under_screen',
        name: '언더 스크린 수비 (기본)',
        description: 'D1 수비수가 스크린 뒤쪽으로 우회하여 따라갑니다. 스크린 후 림으로 뛰어드는 P2에게 패스 기회가 생깁니다.',
        positions: { D1: { x: 48, y: 65 }, D2: { x: 35, y: 50 }, D3: { x: 70, y: 55 } },
        reactionType: 'man-to-man',
      },
    ],
    recommendedSteps: [
      { playerId: 'P2', from: { x: 30, y: 60 }, to: { x: 47, y: 68 }, action: 'screen', durationSec: 1.5 },
      { playerId: 'P1', from: { x: 50, y: 75 }, to: { x: 35, y: 62 }, action: 'dribble', durationSec: 1.5 },
      { playerId: 'P2', from: { x: 47, y: 68 }, to: { x: 50, y: 30 }, action: 'move', durationSec: 1.5 },
      { playerId: 'P1', from: { x: 35, y: 62 }, to: { x: 50, y: 30 }, action: 'pass', passToPlayerId: 'P2', durationSec: 1.0 },
      { playerId: 'P2', from: { x: 50, y: 30 }, to: { x: 50, y: 15 }, action: 'shoot', durationSec: 1.0 },
    ],
    successConditions: {
      maxDefensivePressure: 25,
      requiredPassCount: 1,
      targetZone: { xMin: 35, xMax: 65, yMin: 10, yMax: 40 },
    },
    educationalConcept: {
      title: '스크린 앤 롤 (Screen & Roll)',
      category: '공간 창출 & 협동 전술',
      description: '공을 가진 동료를 막는 수비수의 이동 경로를 몸으로 가로막아(Screen) 공간을 만들어주고, 스크린 후 림 방향으로 뛰어들어(Roll) 득점을 노리는 대표적인 2인 협동 전술입니다.',
      keyTakeaway: '스크린의 핵심은 정확한 타이밍과 스크린 후 빈 공간으로의 기민한 움직임입니다.',
      peCurriculumRef: '중/고등학교 체육 - 3대3 농구 경쟁 영역',
    },
    hint: 'P2를 P1 수비수 옆으로 이동시켜 스크린을 설정하고, P1이 돌파하는 동안 P2가 골밑으로 들어가는 동선을 짜보세요!',
  },

  // 8. Volleyball Quick Attack vs Double Block
  {
    id: 'vb_quick_attack',
    sport: 'volleyball',
    title: '배구 - 속공(Quick Attack) & 블로킹 따돌리기',
    subTitle: '세터의 정밀 토스와 센터의 A속공 타이밍',
    description: '리베로의 서브 리시브 후 세터(P2)가 상대 블로커(D1, D2)의 반응이 나오기 전에 센터 속공수(P1)에게 빠르게 낮고 짧은 A속공 토스를 올려 강타를 성공시킵니다.',
    difficulty: '중',
    courtType: 'volleyball-half',
    initialOffense: [
      { id: 'P1', name: 'P1 센터 (속공수)', pos: { x: 50, y: 65 }, roleName: 'A속공 타자' },
      { id: 'P2', name: 'P2 세터', pos: { x: 60, y: 40 }, roleName: '토스 조율' },
      { id: 'P3', name: 'P3 레프트 공격수', pos: { x: 20, y: 55 }, roleName: '시간차 위장' },
    ],
    initialDefense: [
      { id: 'D1', name: 'D1 센터 블로커', pos: { x: 50, y: 20 }, roleName: '중앙 블로킹' },
      { id: 'D2', name: 'D2 라이트 블로커', pos: { x: 70, y: 20 }, roleName: '측면 블로킹' },
    ],
    defenderPresets: [
      {
        id: 'read_block',
        name: '리드 블로킹 수비',
        description: '상대 블로커가 세터의 손끝을 보고 뒤늦게 뛰기 때문에 정밀한 A속공 타이밍에 블로킹 벽이 완성되지 못합니다.',
        positions: { D1: { x: 50, y: 18 }, D2: { x: 70, y: 18 } },
        reactionType: 'zone',
      },
    ],
    recommendedSteps: [
      { playerId: 'P1', from: { x: 50, y: 65 }, to: { x: 52, y: 30 }, action: 'move', durationSec: 1.0 },
      { playerId: 'P2', from: { x: 60, y: 40 }, to: { x: 52, y: 28 }, action: 'pass', passToPlayerId: 'P1', durationSec: 0.8 },
      { playerId: 'P1', from: { x: 52, y: 28 }, to: { x: 50, y: 10 }, action: 'shoot', durationSec: 0.5 },
    ],
    successConditions: {
      maxDefensivePressure: 15,
      requiredPassCount: 1,
      targetZone: { xMin: 30, xMax: 70, yMin: 5, yMax: 20 },
    },
    educationalConcept: {
      title: 'A속공 (A-Quick Attack)',
      category: '타이밍 & 스피드 경쟁',
      description: '세터 전방 1m 이내에서 공이 세터의 손을 떠남과 동시에 속공수가 점프하여 블로킹 벽이 만들어지기 전에 상대 코트에 찍어내리는 전술입니다.',
      keyTakeaway: '세터와 속공수 간의 신뢰와 엄격한 러닝 점프 타이밍 매칭이 핵심입니다.',
      peCurriculumRef: '중/고등학교 체육 - 배구 공격 조합 전술',
    },
    hint: 'P1 속공수를 네트 근처(y:30)로 스피디하게 침투시키고, P2 세터의 리턴 패스를 연결해 스파이크를 시도하세요!',
  },

  // 9. Handball Pivot Pass & 6m Jump Shot
  {
    id: 'hb_pivot_break',
    sport: 'handball',
    title: '핸드볼 - 피벗 플레이어 공간 창출 & 6m 점프슛',
    subTitle: '6m 수비 라인을 허무는 피벗의 스크린과 패스 연계',
    description: '센터백(P1)이 상대 6-0 수비진을 공략하기 위해 드리블로 수비를 모은 뒤, 수비수 사이에 자리 잡은 피벗(P2)에게 정확히 패스하여 6m 라인 점프슛을 성공시킵니다.',
    difficulty: '중',
    courtType: 'handball-half',
    initialOffense: [
      { id: 'P1', name: 'P1 센터백 (플레이메이커)', pos: { x: 50, y: 70 }, roleName: '패서 & 시선 끌기' },
      { id: 'P2', name: 'P2 피벗 (포스트)', pos: { x: 45, y: 35 }, roleName: '수비 등지기 & 슛' },
      { id: 'P3', name: 'P3 레프트백', pos: { x: 25, y: 65 }, roleName: '위장 슈팅' },
    ],
    initialDefense: [
      { id: 'D1', name: 'D1 6m 중앙 수비', pos: { x: 40, y: 28 }, roleName: '라인 방어' },
      { id: 'D2', name: 'D2 6m 중앙 수비', pos: { x: 60, y: 28 }, roleName: '라인 방어' },
    ],
    defenderPresets: [
      {
        id: '6_0_zone',
        name: '6-0 밀집 수비',
        description: '수비진이 6m 구역 선상에 밀집해 있을 때 피벗 P2가 몸으로 공간을 만들며 돌아서서 점프슛 찬스를 잡습니다.',
        positions: { D1: { x: 42, y: 27 }, D2: { x: 58, y: 27 } },
        reactionType: 'zone',
      },
    ],
    recommendedSteps: [
      { playerId: 'P1', from: { x: 50, y: 70 }, to: { x: 50, y: 48 }, action: 'dribble', durationSec: 1.2 },
      { playerId: 'P1', from: { x: 50, y: 48 }, to: { x: 45, y: 35 }, action: 'pass', passToPlayerId: 'P2', durationSec: 0.8 },
      { playerId: 'P2', from: { x: 45, y: 35 }, to: { x: 50, y: 15 }, action: 'shoot', durationSec: 0.8 },
    ],
    successConditions: {
      maxDefensivePressure: 20,
      requiredPassCount: 1,
      targetZone: { xMin: 35, xMax: 65, yMin: 10, yMax: 25 },
    },
    educationalConcept: {
      title: '피벗 플레이 (Pivot Play)',
      category: '몸싸움 & 블라인드 공간 침투',
      description: '상대 6m 수비 라인 한가운데 등지고 서서 수비수의 이동을 가로막고 패스를 받아 순식간에 회전 점프슛으로 연결하는 핸드볼의 핵심 공격 전술입니다.',
      keyTakeaway: '피벗의 위치 선정(Positioning)과 패스하는 선수의 정확한 바운드/체스트 패스가 승패를 가릅니다.',
      peCurriculumRef: '중/고등학교 체육 - 핸드볼 세트 오펜스 전술',
    },
    hint: 'P1을 9m 라인 근처로 진입시켜 수비를 유도하고, 6m 라인 근처의 P2 피벗에게 바운스 패스를 건네보세요!',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    sport: 'soccer',
    question: '축구 경기 중 2대1 상황에서 사용되는 "벽패스(Wall Pass / Give & Go)"의 가장 중요한 목적은 무엇인가요?',
    diagramConcept: '수비수를 끌어당긴 뒤 원터치 리턴 패스로 수비 뒷공간 침투',
    options: [
      '경기 시간을 끌어 승리를 확정하기 위해',
      '상대 수비수를 자신 쪽으로 유인한 뒤 원터치 패스로 수비 뒷공간을 허물기 위해',
      '골키퍼에게 안전하게 백패스를 전달하기 위해',
      '헤딩으로 볼을 멀리 차내기 위해',
    ],
    correctIndex: 1,
    explanation: '벽패스는 동료를 벽처럼 활용하여 수비수의 시선과 발을 묶은 뒤, 순간적인 공간 침투와 리턴 패스로 1:1 찬스를 만드는 강력한 축구형 게임 전술입니다.',
    curriculumTopic: '축구형 게임 - 수비 허물기 & 2대1 공간 파괴',
  },
  {
    id: 'q2',
    sport: 'soccer',
    question: '축구에서 공을 갖지 않은 공격수가 수비수의 시선 사각지대로 침투하는 "오프 더 볼(Off-the-ball) 움직임"으로 가장 올바른 것은?',
    diagramConcept: '패스 경로를 미리 확보하고 대각선으로 침투하기',
    options: [
      '공이 내 발에 올 때까지 내 위치에 가만히 선 채 기다린다.',
      '상대 수비수가 오프사이드 트랩을 쓸 때까지 수비수 바로 뒤에 서 있는다.',
      '공을 잡은 동료에게 패스 각도(Triangle)를 제공하며 빈 공간으로 대각선 컷인한다.',
      '경기장 터치라인 밖으로 나가 쉰다.',
    ],
    correctIndex: 2,
    explanation: '축구형 게임에서 오프 더 볼 움직임은 패스를 쉽게 받을 수 있는 3각 각도를 형성하고, 수비 뒷공간으로 빈 공간을 창출하는 핵심 요소입니다.',
    curriculumTopic: '축구형 게임 - 오프 더 볼 공간 창출',
  },
  {
    id: 'q3',
    sport: 'soccer',
    question: '축구 측면 공격 상황에서 풀백이나 윙어가 동료의 바깥쪽 공간으로 크게 돌아서 뛰어넘는 전술을 무엇이라고 하나요?',
    options: [
      '오버래핑 (Overlapping)',
      '스크린 (Screen)',
      '포스트업 (Post-up)',
      '슬라이딩 태클 (Sliding Tackle)',
    ],
    correctIndex: 0,
    explanation: '오버래핑(Overlapping)은 측면 수비수나 윙어가 공을 소유한 동료의 바깥쪽 공간으로 폭발적으로 오버랩하여 수비 수치 우위를 점하는 전술입니다.',
    curriculumTopic: '축구형 게임 - 측면 공격 & 오버래핑',
  },
  {
    id: 'q4',
    sport: 'soccer',
    question: '축구 수비 전략 중 1차 수비수(Challenge)가 볼 소유자의 접근을 지연시키는 동안 2차 수비수가 배후를 지원하는 전술은?',
    options: [
      '무조건 슬라이딩 태클',
      '압박과 커버 (Press & Cover)',
      '모두 골대 안에 서 있기',
      '상대 공격수에게 손 흔들기',
    ],
    correctIndex: 1,
    explanation: '수비 전략의 기본인 "Press & Cover"는 1차 수비수가 상대를 외곽으로 유도하고, 2차 수비수가 배후 커버를 선점해 협력 수비로 공을 빼앗는 원리입니다.',
    curriculumTopic: '축구형 게임 - 수비 전략 & 협력 커버',
  },
  {
    id: 'q5',
    sport: 'basketball',
    question: '3대3 농구에서 스크린 앤 롤(Pick & Roll) 전술을 사용할 때, 스크리너(Screener)의 올바른 다음 움직임은 무엇인가요?',
    diagramConcept: '스크린 설정 후 림 방향으로의 빠른 롤(Roll) 침투',
    options: [
      '스크린을 건 뒤 그 자리에 가만히 멈춰 서 있는다.',
      '스크린을 건 후 빠르게 림(골대) 방향 빈 공간으로 뛰어 들어간다 (Roll).',
      '상대 팀 수비수를 손으로 밀쳐낸다.',
      '자기 팀 코트 진영으로 달려 돌아간다.',
    ],
    correctIndex: 1,
    explanation: '스크린 앤 롤에서 스크리너는 볼 핸들러의 수비 경로를 막아준 뒤, 빠르게 림 방향으로 롤(Roll)하여 패스를 받고 쉬운 득점 찬스를 창출해야 합니다.',
    curriculumTopic: '3대3 농구 - 스크린 공간 창출',
  },
];
