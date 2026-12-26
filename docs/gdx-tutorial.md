# 냥빌에서 배우는 GDX UI

[English quick start](#english) · [GE 사용 설명서](https://github.com/joygram/godot-enhanced/blob/main/doc/gdx-ui.md) · [프로젝트로 돌아가기](../README.md)

마을에서 상점 버튼을 찾고, 팝업이 열렸는지 확인한 뒤 터치 영역 오류를 재현합니다. Unity에서 옮겨 온 C# 게임에 이미 있는 컨트롤을 측정합니다. 실습 중에는 일반 게임의 세이브 파일을 읽거나 쓰지 않습니다.

<img src="gdx-shop.png" width="270" alt="냥빌에서 실제로 상점을 연 모습. 동전과 간식 잔액 아래 구매 두 개와 닫기 버튼이 보인다.">

## 1. 처음 한 번 준비하기

그래픽 세션이 있는 PC에서 Git, Node.js 22 이상, .NET 11 SDK를 준비하세요. Windows에서는 tar, Linux와 macOS에서는 unzip을 사용합니다. 첫 실행에 GitHub 릴리스와 NuGet에 접근할 수 있어야 합니다.

```sh
git clone https://github.com/joygram/yangvil-godot-csharp.git
cd yangvil-godot-csharp
npm run setup
npm run build
npm run import
npm run ui:lesson
```

게임은 [Godot Enhanced C# 1.7.7](https://github.com/joygram/godot-enhanced/releases/tag/dotnet-web-4.8.0-1.7.7)의 Godot 4.8.0 .NET 에디터로 실행됩니다. [GDX 1.7.7](https://github.com/joygram/godot-enhanced/releases/tag/editor-4.8.0-1.7.7)은 별도로 받습니다. [실행기](../scripts/gdx.mjs)는 공통 스크립트가 든 Windows 배포 ZIP의 SHA-256을 확인하고 `gdx/`만 추출합니다. 다른 운영체제에서도 이 ZIP 속 실행 파일을 실행하지 않습니다.

## 2. 상점 버튼 찾기

```sh
npm run gdx -- ui inventory
```

씬 목록에는 `boot.tscn`이 한 번 나옵니다. [App.Go](../game/scripts/ui/App.cs)가 실행 중에 다섯 화면을 생성합니다. [Boot.Review](../game/scripts/ui/Boot.cs)가 타이틀, 마을, 스테이지 선택, 전투, 결과를 열고 마을에서 부화소·상점·식구들 버튼의 `Pressed` 신호를 호출합니다. 실제 포인터 입력이나 구매까지 시험하지는 않습니다.

콘솔에 표시된 `GDX review` 폴더에서 다음 파일을 여세요. 실행마다 새 폴더가 생깁니다.

| 파일 | 확인할 내용 |
|---|---|
| `village.json` | `id`가 `ui_menu_shop`인 항목의 `rect`가 x, y, 너비, 높이 순서입니다. |
| `village_shop.png` | 팝업 안의 구매 두 개와 닫기 버튼, 잔액이 보이는지 확인합니다. |
| `report.json` | 화면별 측정 개수, 터치 크기, 텍스트 잘림 등 검사 결과입니다. |
| `components.json`, `buttons.txt` | 여러 화면에서 측정한 부품의 크기·상태·안쪽 여백입니다. |
| `lesson.json` | 실습에서 고의로 발생시킨 오류 한 건입니다. |

```text
Lesson ui_menu_shop measured 104 simulated 43 minimum 44 restored 104
```

실제 540×960 화면에서 상점 버튼 높이는 104입니다. 실습은 메모리의 측정값 사본에서 높이를 43으로 바꿉니다. GDX가 이 프로젝트의 최소 터치 크기 44보다 작다고 판정하는지, 원래 높이를 돌려놓으면 같은 오류가 사라지는지 확인합니다. 실제 화면 검사에서 문제가 나오면 실습 성공 여부와 관계없이 명령이 실패합니다.

## 3. 직접 수정하고 다시 측정하기

[Village.cs](../game/scripts/ui/Village.cs)의 `MenuHeight`를 104에서 112로 바꿔 보세요. `npm run ui:verify`를 실행하고 새 `village.json`의 상점 버튼 높이와 마을·상점 PNG를 이전 결과와 비교하세요. 하단 메뉴가 마당을 얼마나 차지하는지, 아이콘과 두 줄 이름이 겹치지 않는지 확인하세요. 실습 뒤에는 수정한 숫자만 복구하고 같은 명령을 다시 실행하세요.

버튼 시안이 필요하면 아래 `review-XXXXXX`를 방금 출력된 폴더 이름으로 교체하세요. CLI 경로는 `game/` 기준입니다.

```sh
npm run gdx -- ui prompt parts --from .godot/gdx-1.7.7/review-XXXXXX/components.json --match Button
```

이 명령은 측정된 크기와 여백을 포함한 시안 제작용 문구를 출력합니다. 그림을 생성하거나 게임에 덮어쓰지 않습니다.

## 4. 다른 프로젝트에 적용하기

1. [gdx.design.json](../game/gdx.design.json)의 `screens`와 `examples`에 실제 화면과 소유 씬을 연결합니다. 동적 메뉴에는 번역 문구와 별개인 `gdx_id`를 지정합니다.
2. 화면이 안정된 뒤 [검사용 드라이버](../scripts/gdx_review.gd)에 화면 ID를 전달합니다. 검사용 저장 경로와 실제 플레이 경로를 분리합니다.
3. [Kit.cs](../game/scripts/ui/Kit.cs)에서 여러 화면에 공통인 스타일을 수정하고 특정 메뉴 배치는 해당 화면에서 수정합니다. 여기는 C#의 `StyleBoxFlat`과 기본 트윈을 유지합니다.
4. 에이전트에게 다음과 같이 요청해 보세요.

> 먼저 ui:verify를 실행해 마을 상점의 gdx_id, 크기와 실제 PNG를 확인해 줘. 버튼 높이를 8 늘린 뒤 마을과 팝업을 다시 측정하고 바뀐 값과 남은 문제를 알려 줘. 최소 터치 기준과 다른 화면의 폰트 크기는 유지해 줘.

검사 범위는 한국어, 540×960, 지정된 여덟 상태입니다. 다른 언어, 해상도, 트윈 완료 여부, 실제 터치와 저장 동작은 별도 검증이 필요합니다.

<a id="english"></a>
## English quick start

Use Node 22+, .NET 11 and a graphical desktop. Run the commands in section 1. The game uses the Enhanced 1.7.7 C# kit on Godot 4.8.0. GDX 1.7.7 measures the actual runtime controls in five screens and three village popups. Review mode skips normal save reads and writes.

Open `village.json` under the printed review directory. Find `ui_menu_shop` and compare its rectangle with `village_shop.png`. The lesson shortens a copy of that target to 43 pixels, checks for a touch violation at 44, and restores the measured height. To edit the real UI, change `MenuHeight` in `Village.cs` from 104 to 112, run `npm run ui:verify` and compare both captures. Restore the value and rerun. Use section 3 to generate a parts prompt from measured component groups.
