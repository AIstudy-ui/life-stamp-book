# 라이프 스탬프 북 (Life Stamp Book)

거창한 목표 달성 대신 요가, 걷기, 여행, 뷰티 등 일상의 소소한 취미 활동을 **원탭(One-tap)**으로 기록하고, 디지털 스탬프와 **월간 취향 영수증**으로 수집하는 감성 취미 트래커 웹 앱입니다.

- **라이브 서비스:** https://life-stamp-book.vercel.app

## 주요 기능

- **F1. 원탭 취미 스탬프 보드:** 4대 카테고리 12종 기본 프리셋, 도장 타격감 애니메이션, 햅틱 피드백, 같은 날 중복 찍기, 3초 `실행 취소(Undo)` 토스트
- **F2. 나의 스탬프 북:** 월간 스탬프 캘린더(겹침 도장 + 개수 배지), 카테고리 필터, 일별 상세 내역 및 개별 삭제
- **F3. 월간 취향 영수증:** 월별 집계, 이달의 베스트 취미 #1 하이라이트, 카테고리 비율 바, 한 줄 총평, 바코드, **PNG 이미지 저장**
- **F4. 나만의 취미 버튼 관리:** 취미 추가·수정·삭제·순서 변경, 36종+ 이모지 및 8가지 잉크 컬러 커스터마이징
- **PWA & 로컬 저장:** 브라우저 `LocalStorage`(`lsb_hobbies`, `lsb_logs`) 기반 무압박 즉시 사용 및 모바일 홈 화면 추가 지원

## 기술 스택

- React 19 + TypeScript + Vite
- Tailwind CSS v3 + Framer Motion
- Lucide React + `html-to-image`
- Vercel 자동 배포

## 로컬 실행 방법

```powershell
# 의존성 설치
npm.cmd install

# 개발 서버 실행
npm.cmd run dev

# 프로덕션 빌드
npm.cmd run build
```
