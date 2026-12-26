# 냥빌 — Godot C# 판 (yangvil-godot-csharp)

털실 바구니에서 태어난 고양이를 키우고, 파티를 꾸려 골목길 모험을 떠나는 육성 수집 RPG.
Unity 프로젝트 YangVil 을 [godot-enhanced](https://github.com/joygram/godot-enhanced) C# (.NET 11) 로 옮긴 판.

[웹에서 플레이](https://yangvil-godot-csharp.deuklab.workers.dev) · [Godot Enhanced](https://github.com/joygram/godot-enhanced) · [GDX 상점 버튼 실습](docs/gdx-tutorial.md)

## Godot Enhanced로 냥빌 실행하기

이 저장소에서 **GDX로 C#이 생성한 화면을 검사하고, 같은 게임을 Mono 웹으로 내보낼 수 있습니다.** Git, Node.js 22 이상, .NET 11 SDK를 준비한 뒤 저장소 루트에서 실행하세요.

```sh
git clone https://github.com/joygram/yangvil-godot-csharp.git
cd yangvil-godot-csharp
npm run setup
npm run godot
npm run build
npm run import
```

게임을 바로 열려면 `npm start`를 실행하세요. [실행기](scripts/godot.mjs)는 기본적으로 GE C# 1.2.0 키트를 `~/.godot-enhanced/`에 설치합니다. [GDX 실행기](scripts/gdx.mjs)는 에디터 1.3.0 ZIP의 SHA-256을 확인한 뒤 공용 `gdx/` 도구만 꺼냅니다. 아래 C# 개선판을 쓸 때도 GDX 실습은 같은 명령으로 진행합니다.

### GDX로 마을의 상점 버튼 검사하기

```sh
npm run gdx -- ui inventory
npm run ui:lesson
npm run ui:verify
```

1. `inventory`에서 [부트 씬](game/scenes/boot.tscn)을 찾으세요. [App.Go](game/scripts/ui/App.cs)가 런타임에 화면을 만들기 때문에 하나의 씬에 여러 화면이 연결됩니다.
2. `ui:lesson`은 화면 5개와 팝업 3개를 열고 측정합니다. 실습에서는 마을의 `ui_menu_shop` 버튼 높이를 측정 사본에서만 104px → 43px로 줄여 최소 44px 검사가 실패하는지 확인한 뒤 원래 높이로 복원합니다.
3. `ui:verify`가 출력한 `GDX review` 폴더에서 `village_shop.png`로 실제 상점 화면을 보고 `report.json`에서 터치 영역과 글자 잘림을 확인하세요. [실습 가이드](docs/gdx-tutorial.md)에 결과 파일별 설명이 있습니다.

### GE 1.7.7 C# 개선판 사용하기

[GE C# 키트 릴리스](https://github.com/joygram/godot-enhanced/releases)에서 `dotnet-web-4.8.0-1.7.7`이 공개된 뒤 다음 순서로 전환할 수 있습니다. 편집기와 웹 템플릿, 프로젝트 SDK를 함께 맞추세요.

1. [game/YangVil.csproj](game/YangVil.csproj)의 첫 줄을 `<Project Sdk="Godot.NET.Sdk/4.8.0-ge.1.7.7">`로 바꿉니다. 대상 프레임워크는 `net11.0`으로 유지합니다.
2. 아래 환경 변수를 설정하고 같은 터미널에서 빌드합니다. `GODOT_BIN`이 설정되어 있으면 직접 지정한 편집기가 우선하며 자동 설치를 건너뜁니다.

```powershell
$env:GODOT_ENHANCED_TAG = "dotnet-web-4.8.0-1.7.7"
npm run godot
dotnet restore game/YangVil.csproj --force
npm run build
npm run import
npm run ui:verify
npm run export:web
```

macOS와 Linux에서는 첫 줄 대신 `export GODOT_ENHANCED_TAG=dotnet-web-4.8.0-1.7.7`을 사용하세요. 새 터미널에서도 같은 태그를 지정해야 합니다. `npm run godot` 출력에 `enhanced-1.7.7`이 있는지 확인하세요. 기존 DLL의 이름을 바꾸면 버전 검사를 통과하지 못하므로 새 SDK로 재빌드합니다.

**어떤 코드가 빨라지나요?** Node2D의 위치만 바꾸면 엔진이 회전과 크기를 다시 계산하지 않습니다. 여러 노드를 같은 방식으로 이동시키는 코드에서는 C#의 `NodeTransformBatch`로 네이티브 호출을 줄일 수 있습니다. 다음은 고양이 여럿을 같은 거리만큼 이동시키는 응용 예제입니다.

```csharp
using Godot;

// 노드 구성이 바뀔 때만 ids와 positions를 준비하고 매 프레임 재사용합니다.
static void MoveGroup(ulong[] ids, Vector2[] positions, Vector2 offset)
{
    NodeTransformBatch.GetPositions(ids, positions);
    for (int i = 0; i < positions.Length; i++)
        positions[i] += offset;
    NodeTransformBatch.SetPositions(ids, positions);
}
```

`ids`에는 살아 있는 Node2D의 `GetInstanceId()` 값을 담고 `positions`는 같은 길이로 만드세요. 메인 스레드에서 호출하고 노드가 사라지면 목록을 갱신합니다. 여러 노드를 표시하거나 숨길 때는 `CanvasItem.SetVisibleBatch(ids, flags)`도 사용할 수 있습니다. [GE C# 사용법과 측정 조건](https://github.com/joygram/godot-enhanced#csharp-ko)

### 웹 빌드 확인하기

`npm run export:web`은 [Web 프리셋](game/export_presets.cfg)으로 `Builds/WebGL/index.html`을 만듭니다. 현재 프리셋은 멀티스레드이므로 localhost 또는 HTTPS에서 `Cross-Origin-Opener-Policy: same-origin`과 `Cross-Origin-Embedder-Policy: require-corp` 응답 헤더를 설정하세요. 외부 배포는 `npm run deploy:web`으로 별도 실행합니다.

## 두 판
- Unity 판: [joygram/YangVil](https://github.com/joygram/YangVil) — Unity 6000.6.8f1
- Unity 판 플레이: https://yangvil.deuklab.workers.dev
- **Godot C# 판 (이 저장소)**: [joygram/yangvil-godot-csharp](https://github.com/joygram/yangvil-godot-csharp) — Godot Enhanced 1.2.0 (Godot 4.8.0, .NET 11)
- Godot C# 판 플레이: https://yangvil-godot-csharp.deuklab.workers.dev

## 핵심 메리트
### 1. Unity 마이그레이션이 쉽다
- 게임 규칙 C# = 그대로 이식 (702줄 중 9줄 교체)
- 그림·표 = 무수정 복사, 화면 배치·연출 수치 동일
- UI = 엔진 API 대응만, 코드량 −25%

### 2. 라이선스 부담이 없다
- 엔진 = Godot (MIT) + godot-enhanced 패치, 런타임 비용·로열티·좌석 요금 없음
- 이 게임 코드 = MIT
- 엔진 소스 전체 공개 → 직접 고치고 배포 가능

### 3. C# 웹 배포가 쉽다
- 원래 Godot 4 = C# 웹 내보내기 불가 → godot-enhanced 로 가능
- `npm run deploy:web` 한 줄: 선택한 C# 키트 확인 → 웹 빌드 → 압축 → Cloudflare 배포
- 내려받기 크기 Unity 대비 −44% (12.2MB vs 21.8MB)
- .NET 11 최신 C#·표준 라이브러리 그대로

## 무엇이 같나
- 게임 = Unity 판과 동일: 인트로 → 마을(마당·부화소·상점·식구) → 모험 지도 → 전투 → 결과 → 마을
- 화면 배치·문구·색·연출 수치 = 그대로
- UI 에셋 = 그대로: 그림 28장, 표 26장 무수정 복사
- 게임 규칙 코드(`game/scripts/core`) = 그대로: 702줄 중 저장 직렬화 9줄만 교체

## 얼마나 손댔나
| 부분 | Unity 판 | Godot C# 판 | 바뀐 것 |
|---|---|---|---|
| 규칙 (Core 4파일) | 702줄 | 704줄 | `Game.cs` 저장 3곳 |
| 화면·연출 (UI) | 2,648줄 | 1,983줄 (−25%) | 엔진 API 만 대응 |
| 표·그림 | 26 + 28 | 26 + 28 | 없음 |

- UI 감소 = Unity 판의 Godot 흉내 층 제거 → Godot 기본 기능 직접 사용
- Node2→`Node2D`, Sprite2→`Sprite2D`, Paint→`_Draw`, Tw→`Tween`
- UiBoost 셰이더→`modulate`, UGUI 레이아웃→Container, TMP→`Label`
- 저장: `JsonUtility` → `System.Text.Json`

## Unity 판 웹 비교 (이전 배포판 실측)

아래 표는 시작 셰이더 최적화 이전 기록입니다. GE 1.7.7의 측정값과 구분해 보세요.

| 항목 (3회 중앙값) | Unity WebGL | C# 표준 템플릿 | C# AOT 템플릿 |
|---|---|---|---|
| 전송 크기 | 21.8MB | **12.2MB (−44%)** | 14.6MB |
| wasm (풀기 전) | 7.6MB | 53.8MB | 66.8MB |
| 첫 화면 | **3.10s** | 4.44s | 4.70s |
| 메모리 (Chrome 합계) | **650MB** | 758MB | 788MB |

- 조건: 같은 PC, headless Chrome(소프트웨어 WebGL), 캐시 없음, 새 프로필
- 첫 화면 = 로딩 덮개가 사라질 때까지, 회차 편차 ±1.5s (네트워크)
- 재현: `node scripts/web/compare.mjs 3`
- AOT 템플릿 = 게임 AOT 출력을 `mono_wasm_aot_dir=` 로 링크 (godot-enhanced `dotnet-web-aot` 검사)
- AOT = 시작 단축 없음, 이점은 실행 중 C# 연산
- 시작이 느린 원인 = 엔진이 쓰지 않는 3D 셰이더를 시작 때 컴파일 (약 1.7s). godot-enhanced `b98af82ca8` 에서 수정, 로컬 측정 첫 화면 2.97s → 1.19s (같은 게임, 내려받기 시간 거의 없음)
- 위 표 = 수정 전 엔진 기준. 수정이 든 엔진 릴리스로 다시 배포한 뒤 갱신
- 플레이: 표준 https://yangvil-godot-csharp.deuklab.workers.dev · AOT https://yangvil-godot-csharp-aot.deuklab.workers.dev

## 구조
- `game/` = Godot 프로젝트 (`project.godot`, `YangVil.csproj`)
- `game/scripts/core/` = 규칙 (엔진 무관 C#)
- `game/scripts/ui/` = 화면·연출
- `game/data/tables/*.tsv` = 정본 표
- `game/assets/` = 그림·폰트
- 저장: `user://yangvil_save.json`

## 에셋 바꾸기
- 코드 수정 없음 → 그림 교체 또는 표(TSV) 한 줄 수정
- 그림: `game/assets/shared/...` 같은 이름·같은 칸 배치로 덮어쓰기
- 새 그림: `game/assets/` 아래 추가 → `sprite.tsv` 에 한 줄
- `sprite.tsv` 칸: `sprite_id path columns rows start count`
- 색: `game/scripts/ui/Kit.cs` 맨 위 색 목록
- 문구: `game/data/tables/text.tsv` 의 `ko` 칸
- 타격감 시간·거리: `game/data/tables/config.tsv` (`*_ms`, `*_px`, `*_pct`)

## 라이선스
- 코드: [MIT](LICENSE)
- 그림·폰트: [Credits.md](Credits.md) 각 출처 라이선스 (Galmuri = OFL)
