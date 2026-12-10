---
title: 언리얼
nav_order: 5
has_children: true
---

# 언리얼

Unreal Engine 5의 C++ 게임플레이 · 애니메이션 · AI를 정리합니다.

## 지금까지 만든 것

튜토리얼을 따라 만들고 있는 연습 프로젝트 `AdventureGame`의 지금 모습입니다. 엔진은 5.8이고, 작업할 때마다 이 절을 고칩니다.<br>
따라 한 순서와 코드는 [시작하기]({% link 05-unreal/docs/00.md %})에 있습니다.

<div class="card" markdown="1">

### 할 수 있는 것

- 재생하면 화면 왼쪽 위에 `Hello World!`와 `We are using AdventureCharacter.`가 노란 글씨로 5초 동안 보인다.
- W · A · S · D로 움직이고 스페이스로 점프한다.
- 마우스로 시점을 돌린다.
- 아래를 내려다보면 팔이 보이고, 움직일 때 애니메이션에 맞춰 흔들린다.
- 바닥의 그림자도 애니메이션에 맞춰 움직인다.
- 아이템 하나의 정보를 담은 데이터 에셋과 아이템 목록 표가 있다. 아직 화면에 보이는 것은 없고, 다음 단계의 픽업 아이템이 이 데이터를 읽는다.

</div>

<div class="card" markdown="1">

### 구조도

```
상속 ( 왼쪽이 부모 )
    ACharacter     ←  AAdventureCharacter ( C++ )  ←  BP_AdventureCharacter ( 블루프린트 )
    AGameModeBase  ←  AAdventureGameMode ( C++ )   ←  BP_AdventureGameMode ( 블루프린트 )
    UDataAsset     ←  UItemDefinition ( C++ )      :  DA_Pickup_001 ( 이 클래스의 인스턴스인 데이터 에셋 )
    FTableRowBase  ←  FItemData ( C++ 구조체 )     :  DT_PickupData ( 이 구조체를 줄로 갖는 데이터 테이블 )

게임이 시작되면
    게임 모드 BP_AdventureGameMode  →  디폴트 폰 클래스 BP_AdventureCharacter

부품이 붙은 순서
    캡슐
    └ 몸 메시 ( GetMesh() )
      └ FirstPersonMeshComponent ( 팔 )
        └ FirstPersonCameraComponent ( head 소켓 )

입력이 흐르는 길
    키  →  IMC_Adventure  →  IA_Move · IA_Jump · IA_Look  →  BindAction  →  Move() · Jump() · Look()

아이템의 데이터가 이어진 길
    DT_PickupData ( 표 )의 줄 pickup_001  ── ItemBase ──→  DA_Pickup_001  ── WorldMesh ( 경로만 ) ──→  SM_FoamBullet
```

- 기능은 C++ 클래스에 쓰고, 어떤 에셋을 쓸지는 그것을 상속한 블루프린트에서 고른다.
- 캡슐과 몸 메시는 부모 `ACharacter`가 만든 것이고, 팔 메시와 카메라는 내 생성자에서 만들어 붙였다.
- 아이템의 값은 코드가 아니라 표와 데이터 에셋에 둔다. 표의 줄은 데이터 에셋을 바로 들고 있고, 데이터 에셋은 메시를 경로로만 들고 있다가 필요할 때 올린다.

</div>

<div class="card" markdown="1">

### 파일별로 넣은 것

| 파일 (클래스) | 넣은 것 |
| --- | --- |
| `AdventureGameMode.h` · `.cpp` (`AAdventureGameMode`) | `StartPlay()`를 재정의해 화면에 `Hello World!`를 찍는다 |
| `AdventureCharacter.h` (`AAdventureCharacter`) | 입력 에셋 포인터 넷(`FirstPersonContext` · `MoveAction` · `JumpAction` · `LookAction`), 1인칭 애니메이션 포인터, 카메라와 1인칭 메시 포인터, 카메라 오프셋 · 시야각 · 크기 값, `Move()` · `Look()` 선언 |
| `AdventureCharacter.cpp`의 생성자 | 카메라와 1인칭 메시를 만들어 붙이고, 그리는 방식 · 충돌 · 그림자 · 시야각을 정한다 |
| `AdventureCharacter.cpp`의 `BeginPlay()` | 팔과 몸 메시를 누구에게 보일지 정하고, 1인칭 애니메이션을 지정하고, 매핑 컨텍스트를 등록한다 |
| `AdventureCharacter.cpp`의 `SetupPlayerInputComponent()` | 이동 · 점프(누른 순간과 뗀 순간) · 시점 액션을 함수에 연결하는 네 줄 |
| `AdventureCharacter.cpp`의 `Move()` · `Look()` | 입력 값 두 개를 이동 방향과 시점 회전으로 바꾼다 |
| `Data\ItemData.h` (`EItemType` · `FItemText` · `FItemData`) | 아이템의 종류 열거체, 이름과 설명 구조체, 데이터 테이블의 한 줄이 되는 구조체(ID · 종류 · 글자 · 데이터 에셋 포인터) |
| `ItemDefinition.h` (`UItemDefinition`) | 데이터 에셋의 틀. ID · 종류 · 글자와, 경로로만 들고 있는 스태틱 메시 |
| `AdventureGame.Build.cs` | 모듈 목록에 `EnhancedInput` |
| `BP_AdventureGameMode` (블루프린트) | 디폴트 폰 클래스를 `BP_AdventureCharacter`로 지정 |
| `BP_AdventureCharacter` (블루프린트) | 입력 에셋 넷, 몸 메시와 1인칭 메시의 `SKM_Manny_Simple`, 애니메이션 `ABP_Unarmed` 지정 |
| `IMC_Adventure` (입력 매핑 컨텍스트) | `IMC_Default`를 복제하고 `IA_Look`에 마우스 XY 2D 축을 더했다. Y에만 부정을 걸었다 |
| `DA_Pickup_001` (데이터 에셋) | ID `pickup_001`, 종류 Consumable, 이름과 설명, 메시 `SM_FoamBullet` |
| `DT_PickupData` (데이터 테이블) | 줄 하나(`pickup_001`). 같은 값을 넣고 아이템 베이스로 `DA_Pickup_001`을 가리킨다 |
| 프로젝트 세팅 · 월드 세팅 | 게임 모드를 `BP_AdventureGameMode`로 지정 |

</div>

<div class="card" markdown="1">

### 작업 기록

| 회차 | 더한 것 | 따라 한 순서 |
| --- | --- | --- |
| 첫 번째 | 프로젝트 만들기, C++ 게임 모드, 화면에 Hello World | [준비]({% link 05-unreal/docs/00.md %}#setup), [1단계]({% link 05-unreal/docs/00.md %}#step-1) |
| 두 번째 | C++ 캐릭터, 입력 에셋과 `IMC_Adventure`, 이동과 점프 | [2단계]({% link 05-unreal/docs/00.md %}#step-2), [3단계]({% link 05-unreal/docs/00.md %}#step-3) |
| 세 번째 | 마우스 시점, 1인칭 카메라, 팔 메시, 애니메이션, 그림자 | [4단계]({% link 05-unreal/docs/00.md %}#step-4) |
| 네 번째 | 아이템 데이터 구조체, 데이터 에셋 클래스, 데이터 에셋 하나와 데이터 테이블 하나 | [5단계]({% link 05-unreal/docs/00.md %}#step-5) |

</div>

## 보유 기술로 남길 것

Unreal Engine 5 C++ · 애니메이션 · AI
