# Test-Room — Pokémon Survivors → Godot 포팅 실험실

원본: https://github.com/pedrobarretto/pokemon-survivors
목표: 원본의 15분 생존 루프를 Godot 4.7.2에서 재현한 뒤 Witchlings' Mayhem 시스템으로 점진적으로 교체한다.

## 현재 상태 — 첫 번째 실행 가능한 전투 기반 (전체 이식 완료 아님)
- 이 브랜치에 있던 과거 VFX 실험실 자료는 다시 추가하지 않았다.
- **원본 수치/로직을 직접 이식:** 15분 8단계 스폰 테이블, 15개 이벤트의 시간·종류·수량, 일반 웨이브의 적 수 상한 및 생성률, HP/공격력 시간 스케일, 엘리트 비율·배율, 러너·고정 링·횡단 스웜, 원본 일반 난이도의 tension 계산 및 압박 배율, 15분 최종보스 등장.
- **Godot 이식 구조로 자체 구현:** 배열 기반 적 군중, 월드 좌표, 셀 격자 공간 탐색, 적 간 분리, 공격 발사체·피해·경험치, 자동 조준, 업그레이드 3중 선택, UI, 적 탄환 및 보스 탄막.
- **임시 대체:** 전투 유닛은 원본 포켓몬이 아닌 자체 기하학 도형이며, 기술·몬스터·보스 상세 패턴/스탯은 재현되지 않았다. 원본 UI/그래픽/사운드는 이식하지 않았다.
- **아직 이식하지 않음:** 196개 기술·진화·특수능력·고유 포켓몬·도감·원본 보스의 모든 패턴·복잡한 상태이상·메타 성장·온라인/협동/아레나 등. 정확한 1:1 포팅, 성능 또는 15분 무결성 테스트는 아직 검증되지 않았다.
- 주의: 원본의 이식된 숫자 외에는 **게임성/밸런스가 원본과 동일하지 않다**.

## 실행
1. Godot 4.7.2에서 `project.godot`을 연다.
2. `F5` 또는 Main Scene 실행.
3. `WASD`/방향키 이동, 가까운 적 자동 공격.
4. 적이 드롭한 파란 보석으로 레벨업, 3개 카드 중 하나 선택.
5. `TAB`: 테스트용 4배 시뮬레이션 속도, `ESC`: 일시정지, 사망/승리 후 `R`: 재시작.
6. 원본 15분 스케줄에 따라 2:30, 5:00, 7:00, 9:30, 12:00, 15:00 보스 등장. 마지막 보스를 처치하면 승리.

## 규칙 검사 (Godot 설치 시)
```sh
godot --headless --path . --script res://tests/rules_smoke.gd
godot --headless --path . --quit-after 120
```
주: 현재 자동화 실행 로그는 없으며, 위 명령 실행에 성공했다는 의미가 아니다.

## 주요 코드 대응
| Godot | 원본 |
| --- | --- |
| `scripts/waves.gd` | `src/data/waves.ts`, `src/game/roster.ts`, `src/game/horde.ts` |
| `scripts/tension.gd` | `src/game/tension.ts`, `src/game/tensionSystem.ts` |
| `scripts/game.gd` | `src/game/spawner.ts`, `src/game/enemies.ts`, `src/game/attacks.ts`, `src/game/game.ts` 등의 핵심 아이디어 |

## 법적 범위
- 원본 **코드**: MIT (원본 라이선스 및 저작권 표기: `THIRD_PARTY_LICENSES.md`)
- 원본의 `public/assets`, Pokémon 명칭·캐릭터·기타 지식재산권은 MIT 적용 대상이 아니다.
- 본 포트에는 원본 캐릭터 이미지·오디오를 포함하지 않는다.
- 본 프로젝트는 Nintendo/Game Freak/Creatures/The Pokémon Company와 무관하다.
