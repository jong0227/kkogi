# 꼬기꼬기

장 볼 때 혼자 쓰는 소고기 도감 겸 구매 기록장. 개인용이며 사진 출처는 앱 화면에 적혀 있다.

- 웹 화면: `index.html`, `data.js`(내용), `draw.js`(그림), `store.js`(저장), `app.js`(동작), `update.js`(앱 업데이트 화면), `img/`
- 안드로이드 앱: `android/` (위 웹 화면을 그대로 담아 띄운다)

## 새 버전 내기

1. `android/app/build.gradle.kts`의 `versionCode`를 1 올리고 `versionName`을 바꾼다.
2. `android` 폴더에서 `./gradlew assembleRelease`
3. `android/app/build/outputs/apk/release/app-release.apk`를 새 릴리즈에 올린다. 태그는 `v` + `versionName`으로 하고(예: `v1.1.0`) APK는 하나만 붙인다.

설치된 앱이 최신 릴리즈를 확인해 다운로드 버튼을 보여 준다. 비공개 저장소라서 앱에 이 저장소만 읽는 열쇠(fine-grained token, Contents: Read-only)를 한 번 넣어야 한다. 열쇠는 코드나 APK에 넣지 않는다.

서명에는 `android/key.properties`와 그 안에 적힌 키 파일이 필요하다. 둘 다 저장소에 올리지 않는다. 잃어버리면 기존 앱 위에 업데이트할 수 없다.

테스트(`./gradlew testDebugUnitTest`)는 폴더 경로에 한글이 있으면 실패한다. `subst K: <이 폴더>`로 드라이브 문자를 붙여 `K:\android`에서 돌린다.
