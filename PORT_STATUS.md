# Pokémon Survivors → Godot: 원본 충실도 감사표

**2026-11-23 / Test-Room / 진행 중 (전체 이식 아님)**

## 작업 계약
1. 원본 코드를 기본 사양으로 간주한다. 바뀐 동작을 원본이라고 보고하지 않는다.
2. 아직 못 옮긴 시스템은 명시적으로 미이식으로 남긴다.
3. 임시 몬스터·임시 기술·임시 보스 패턴은 포팅 진척률에 포함하지 않는다.
4. 대응하는 TypeScript 함수, 입력/상태/출력/예외를 비교할 수 있도록 기록한다.
5. 현재는 **Godot 실제 실행·검증 미실시**. 코드 작성과 원본 비교는 테스트 통과의 증거가 아니다.

원본 저장소: https://github.com/pedrobarretto/pokemon-survivors
원본 라이선스: MIT (코드만, 포켓몬 명칭·이미지·기타 제3자 에셋에는 적용되지 않음)

## 소스 함수별 대응

| 원본 파일/함수 | Godot 포트 | 상태 | 남은 차이/미검증 |
|---|---|---|---|
| `engine/rng.ts` mulberry32 / range / chance / weightedPick | `scripts/port/rng.gd` | 알고리즘 이식 | JS 숫자/문자열·Godot 64비트 차이, 실제 수열 검사 미실시 |
| `engine/dmath.ts` round / sin / cos / atan / exp / log / pow | `scripts/port/dmath.gd` | 수식 이식 | 이식 후 부동소수점 비트 수준 동등성 미검증 |
| `data/waves.ts` STAGES | `scripts/port/waves.gd` | 8개 구간·수치 이식 | 종족 실제 풀·난이도별 출현 체계는 별도 |
| `data/waves.ts` EVENTS | `scripts/port/waves.gd` | **16개** 시각·순서·수량·10% 게스트 이식 | 실제 보스·고정 종족 아이덴티티/패턴 미이식 |
| `data/waves.ts` scaling/latePressure | `scripts/port/waves.gd` | 수식 이식 | 런타임 적용 범위 미완 |
| `game/tension.ts` createTension/reachAfter/harmAfter/tensionAfter/tensionCeiling/tensionMods | `scripts/port/tension.gd` | 수식·세 난이도 계수 이식 | 실제 월드 카메라 중심·멀티플레이/날씨와의 연결 미완 |
| `game/horde.ts` eliteSpawn/makeElite/makeRunner/leadTime/weighSpawn/hordeGrit | `scripts/port/horde.gd` | 수식 이식 | 원본 적 기초 능력치·모든 연쇄 효과 미이식 |
| `game/renewal.ts` isRenewable/oldestRenewable | `scripts/port/renewal.gd` | 규칙 이식 | 원본 airborne/shiny/coop와의 전체 호출 경로 미완 |
| `game/separation.ts` separate | `scripts/port/separation.gd` | 격자·중량 분리 수식 이식 | 파서·대량 군중 실측 검증 없음 |
| `game/roster.ts` drawRoster/pickSpawn | `scripts/port/roster.gd` | 추첨 알고리즘 이식 | **원본의 실제 종족 풀 미이식**. 현재 테스트 화면은 20개 임시 종 |
| `game/spawner.ts` spawnRing/spawnSwarm/offscreen | `scripts/port/spawner_geometry.gd` | 방향·반경·속도·위치 수식 이식 | 스폰 후 단위 행동/렌더링은 별도 |
| `game/spitters.ts` SPIT_FLAVORS/SPITTERS/fanOffset/volleySize | `scripts/port/spitters.gd` | 데이터·순수 수식 이식 | 텔레그래프·장판·총알 등의 실제 상태 머신 미이식 |
| `game/leveling.ts` xpFor/gainXp/rarity roll | `scripts/port/leveling_core.gd` | XP·희귀도 계산 이식 | **offerPool/rollOffers/applyOffer/move forks 미이식** |
| `game/pickups.ts` dropXp/updatePickups | `scripts/game.gd` 일부 연결 | XP 260개 캡·당김 규칙 연결 | 다른 드롭·팀원 공유·화면 점유 이벤트 미이식 |

## 기존 임시 게임 — 반드시 구분

`scripts/game.gd`는 아직 **비교·이식 진행 상황을 확인하기 위한 임시 실행 화면**이다.

- 이전의 임의 19종 몬스터는 `scripts/port/placeholder_bridge.gd`에 격리됨.
- 임의 기술 10종과 기본 발사체, 임의 레벨업 카드, 공통 보스 탄막 **원본 이식 아님**.
- UI·맵·캐릭터 아트 원본 이식 아님.
- `game.gd`는 원본 구조의 모든 대체물이 아니다. 새 포트 모듈을 호출하는 부분은 위 표대로지만, 아직 원본 전체와 동등하다고 할 수 없다.

## 남아 있는 중요한 작업 (제외한 것이 아니라 **미완료**)

- **원본 종족**: `data/roster.ts`, `roster.generated.json`, `data/enemies.ts`, `game/traits.ts`, `traitSystem.ts`, 종별 행동·스폰·속성.
- **전투**: `game/attacks.ts`, `combat.ts`, `moves.ts`, `spawn.ts`, 기술별 궤적·충돌·명중 간격·넉백·상태이상·진화.
- **성장**: `leveling.ts`의 offerPool/rollOffers/offer rarity/forks/evolution, 기술·아이템·특수능력 실제 데이터와 조합.
- **보스**: `data/bosses.ts`, `game/bossFight.ts`, `bosses.ts`의 패턴·조준 전조·전환·분노·퇴장·보상·최종전.
- **월드/렌더**: 지형/바이옴/날씨, 실제 그리기 흐름, 시각 피드백, 오디오.
- **그 외 원본 전체 범위**: 보존·수집·메타 성장·아이템·특수 이벤트·추가 모드·온라인 등 (요청 범위에서 임의 제외하지 않음).
- **법적 문제**: 포켓몬 고유 명칭·이미지·소리·외부 자료를 MIT 코드와 혼동하여 재배포하지 않음.

## 요구하는 이후의 확인 방법 (미실시)
```sh
godot --headless --path . --script res://tests/source_contracts.gd
godot --headless --path . --quit-after 120
```
이 명령은 안내만 작성했으며, **실행·성공 확인을 하지 않았다**.

## 중요한 결론
기존 포트를 게임 전체와 동등하게 취급했던 오류를 되풀이하지 않는다.
문서의 '알고리즘 이식'은 오직 출처와 계산식을 옮겼다는 의미이며, **원본과의 완전 동등성이나 정상 작동을 증명하지 않는다**.
