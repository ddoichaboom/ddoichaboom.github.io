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
- 아이템 하나의 정보를 담은 데이터 에셋과 아이템 목록 표가 있다.
- 레벨에 놓은 픽업이 그 표를 읽어 장난감 총알 모양을 입는다.
- 캐릭터가 닿으면 화면 왼쪽 위에 노란 글자(`Attempting a pickup collision`)가 뜨고 픽업이 사라졌다가, 정한 시간(기본 4초) 뒤에 다시 나타난다.

</div>

<div class="card" markdown="1">

### 구조도

```
상속 ( 왼쪽이 부모 )
    ACharacter     ←  AAdventureCharacter ( C++ )  ←  BP_AdventureCharacter ( 블루프린트 )
    AGameModeBase  ←  AAdventureGameMode ( C++ )   ←  BP_AdventureGameMode ( 블루프린트 )
    UDataAsset     ←  UItemDefinition ( C++ )      :  DA_Pickup_001 ( 이 클래스의 인스턴스인 데이터 에셋 )
    FTableRowBase  ←  FItemData ( C++ 구조체 )     :  DT_PickupData ( 이 구조체를 줄로 갖는 데이터 테이블 )
    AActor         ←  APickupBase ( C++ )          ←  BP_PickupBase ( 블루프린트. 레벨에 놓는 것 )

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
    DT_PickupData ( 표 )의 줄 pickup_001  ── ItemBase ( 경로만 ) ──→  DA_Pickup_001  ── WorldMesh ( 경로만 ) ──→  SM_FoamBullet

픽업이 표를 읽는 길
    BP_PickupBase ( PickupItemID · PickupDataTable )  →  InitializePickup()  →  표의 줄  →  카드  →  메시를 불러와 입힘

픽업의 부품 ( 붙은 순서 )
    PickupMeshComponent
    └ SphereComponent ( 겹침을 알아내는 구 )

닿았을 때
    구에 겹침  →  OnSphereBeginOverlap()  →  Cast<AAdventureCharacter>  →  숨기고 충돌 끔  →  SetTimer  →  RespawnTime 초 뒤 InitializePickup()

픽업의 한살이 ( 영어판에 맞춘 뒤 )
    생성자  ( 메시가 루트, 구는 폰하고만 겹침 )
      →  BeginPlay()  ( 겹침 등록을 한 번 걸고 InitializePickup() )
      →  InitializePickup()  ( 표나 번호가 없으면 아무것도 안 함, 줄이나 카드가 비면 값을 채우지 않고 끝, 메시를 입히고 충돌을 켬 )
      →  캐릭터가 구에 겹침  →  숨기고 충돌 끔
      →  RespawnTime 초 뒤 InitializePickup()  ( 겹침 등록은 그대로 )
```

- 기능은 C++ 클래스에 쓰고, 어떤 에셋을 쓸지는 그것을 상속한 블루프린트에서 고른다.
- 캡슐과 몸 메시는 부모 `ACharacter`가 만든 것이고, 팔 메시와 카메라는 내 생성자에서 만들어 붙였다.
- 아이템의 값은 코드가 아니라 표와 데이터 에셋에 둔다. 표의 줄은 데이터 에셋의 경로를, 데이터 에셋은 메시의 경로를 들고 있다가 필요할 때 올린다.
- 표의 줄이 카드를 가리키는 칸(`ItemBase`)도 경로만 들고 있다. 줄이나 카드가 비어 있으면 값을 채우지 않고 끝내고, 메시가 비면 메시만 입히지 않는다.
- 픽업은 번호와 표만 알고 있다가 게임이 시작되면 표를 불러와 자기 줄을 읽는다. 집히면 없어지지 않고 숨었다가, 타이머가 때가 되면 같은 액터가 다시 값을 채워 나타난다.

</div>

<div class="card" markdown="1">

### 파일별로 넣은 것

| 파일 (클래스) | 넣은 것 |
| --- | --- |
| `AdventureGameMode.h` · `.cpp` (`AAdventureGameMode`) | `StartPlay()`를 재정의해 화면에 `Hello World!`를 찍는다 |
| `AdventureCharacter.h` (`AAdventureCharacter`) | 입력 에셋 포인터 넷(`FirstPersonContext` · `MoveAction` · `JumpAction` · `LookAction`), 1인칭 애니메이션 포인터, 카메라와 1인칭 메시 포인터, 카메라 오프셋 · 시야각 · 크기 값, `Move()` · `Look()` 선언 |
| `AdventureCharacter.cpp`의 생성자 | 카메라와 1인칭 메시를 만들어 붙이고, 그리는 방식 · 충돌 · 시야각을 정한다 |
| `AdventureCharacter.cpp`의 `BeginPlay()` | 팔과 몸 메시를 누구에게 보일지 정하고, 몸 메시가 그림자를 드리우게 하고, 팔과 몸 메시에 같은 애니메이션을 지정하고, 매핑 컨텍스트를 등록한다 |
| `AdventureCharacter.cpp`의 `SetupPlayerInputComponent()` | 이동 · 점프(누른 순간과 뗀 순간) · 시점 액션을 함수에 연결하는 네 줄 |
| `AdventureCharacter.cpp`의 `Move()` · `Look()` | 입력 값 두 개를 이동 방향과 시점 회전으로 바꾼다 |
| `Data\ItemData.h` (`EItemType` · `FItemText` · `FItemData`) | 아이템의 종류 열거체, 이름과 설명 구조체, 데이터 테이블의 한 줄이 되는 구조체(ID · 종류 · 글자 · 데이터 에셋 포인터) |
| `Data\ItemData.h`의 `FItemData` · `FItemText` (영어판에 맞춤) | 구조체를 `BlueprintType`으로, 속성에 `BlueprintReadOnly`를 더하고, `ItemBase`를 `TSoftObjectPtr`로 바꿨다 |
| `ItemDefinition.h` (`UItemDefinition`) | 데이터 에셋의 틀. ID · 종류 · 글자와, 경로로만 들고 있는 스태틱 메시 |
| `PickupBase.h` (`APickupBase`) | 번호 · 표 · 카드 · 메시 컴포넌트 · 구 · 다시 나타나는 설정(`bShouldRespawn` · `RespawnTime`) · 타이머 손잡이, `InitializePickup()` · `OnSphereBeginOverlap()` 선언 |
| `PickupBase.cpp`의 생성자 | 메시와 구를 만들어 메시를 루트로 정하고, 구를 메시에 붙이고 반지름을 정하고, 구가 폰하고만 겹치게 한다 |
| `PickupBase.cpp`의 `BeginPlay()` | 겹침 이벤트를 한 번만 걸고 `InitializePickup()`을 부른다 |
| `PickupBase.cpp`의 `InitializePickup()` | 표를 불러와 줄을 찾고(없으면 끝), 카드를 꺼내(비면 끝) 새 카드에 값을 옮기고, 메시가 있을 때만 입히고, 보이게 하고 충돌을 켠다 |
| `PickupBase.cpp`의 `OnSphereBeginOverlap()` | 닿은 것이 내 캐릭터인지 `Cast`로 확인하고, 숨기고 충돌을 끄고, 켜져 있으면 타이머를 건다 (겹침 등록을 푸는 줄은 없앴다) |
| `AdventureGame.Build.cs` | 모듈 목록에 `EnhancedInput` |
| `BP_AdventureGameMode` (블루프린트) | 디폴트 폰 클래스를 `BP_AdventureCharacter`로 지정 |
| `BP_AdventureCharacter` (블루프린트) | 입력 에셋 넷, 몸 메시와 1인칭 메시의 `SKM_Manny_Simple`, 애니메이션 `ABP_Unarmed` 지정 |
| `IMC_Adventure` (입력 매핑 컨텍스트) | `IMC_Default`를 복제하고 `IA_Look`에 마우스 XY 2D 축을 더했다. Y에만 부정을 걸었다 |
| `DA_Pickup_001` (데이터 에셋) | ID `pickup_001`, 종류 Consumable, 이름과 설명, 메시 `SM_FoamBullet` |
| `DT_PickupData` (데이터 테이블) | 줄 하나(`pickup_001`). 같은 값을 넣고 아이템 베이스로 `DA_Pickup_001`을 가리킨다 |
| `BP_PickupBase` (블루프린트) | `APickupBase`를 상속해 `Content\FirstPerson\Blueprints\Pickups`에 만들었다. 레벨에 하나 놓고 `Pickup Item ID` `pickup_001` · `Pickup Data Table` `DT_PickupData` · `Should Respawn` 켜짐으로 정했다 |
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
| 다섯 번째 | 표를 읽어 겉모습을 입는 픽업 액터, 겹침 감지, 숨기고 타이머로 다시 나타나기, 블루프린트로 만들어 레벨에 놓기 | [6단계]({% link 05-unreal/docs/00.md %}#step-6) |
| 여섯 번째 | 앞의 두 증상(픽업이 안 보임 · 안 사라짐)을 고친 뒤, 남은 차이를 영어판 「Complete Code」에 맞춤: 겹침 등록을 한 번만, `ItemBase`를 느슨한 참조로, 빈 줄 · 빈 카드면 일찍 끝내기, 메시를 루트로, 구는 폰하고만, 몸 메시의 애니메이션과 그림자, 블루프린트에 보이기 | [영어판에 맞춘 것]({% link 05-unreal/docs/00.md %}#english-match) |

</div>

## 보유 기술로 남길 것

Unreal Engine 5 C++ · 애니메이션 · AI
