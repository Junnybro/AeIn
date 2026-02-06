# 통합 백엔드 서버 가이드

이 백엔드는 LLM과 BERT를 통합하여 사용자와의 대화를 처리합니다.

## 구조

```
사용자 메시지 입력
    ↓
BERT로 사용자 감정 분석 (happy, sad, angry, shy, love)
    ↓
LLM으로 답변 생성 + Assistant 감정 추출
    ↓
프론트엔드로 응답 전송 (reply, user_emotion, assistant_emotion)
    ↓
Live2D 캐릭터가 감정에 맞는 표정 표현
```

## 설치 및 실행

### 1. 필요한 패키지 설치

```bash
pip install fastapi uvicorn transformers torch pydantic
```

### 2. 모델 경로 설정

`server.py` 파일에서 모델 경로를 확인하세요:

```python
BERT_MODEL_DIR = "./models/korean-emotion-kluebert-v2-5class"
LLM_MODEL_DIR = "./clovaseed_sft"
```

### 3. 서버 실행

```bash
cd "파인튜닝 & 백엔드"
python server.py
```

또는

```bash
uvicorn server:app --host 192.168.0.99 --port 8000 --reload
```

서버가 실행되면 `http://192.168.0.99:8000`에서 접근할 수 있습니다.

## API 엔드포인트

### 1. 통합 채팅 API (메인)

**POST** `/chat`

**요청:**
```json
{
  "message": "오늘 정말 기분이 좋아!",
  "history": [
    {"role": "user", "content": "안녕"},
    {"role": "assistant", "content": "안녕! 오늘 하루는 어땠어?"}
  ]
}
```

**응답:**
```json
{
  "reply": "와 정말 좋아! 나도 기분이 좋아졌어 <emotion=happy>",
  "user_emotion": "happy",
  "assistant_emotion": "happy"
}
```

### 2. 감정 분석만 수행

**POST** `/api/emotion`

**요청:**
```json
{
  "text": "오늘 정말 슬퍼"
}
```

**응답:**
```json
{
  "emotion": "sad",
  "confidence": null
}
```

### 3. 서버 상태 확인

**GET** `/health`

**응답:**
```json
{
  "status": "healthy",
  "models_loaded": {
    "bert": true,
    "llm": true
  },
  "device": "cuda"
}
```

## 프론트엔드 연동

프론트엔드(`src/main.ts`)는 자동으로 통합 백엔드를 사용합니다:

1. 사용자가 메시지 입력
2. `/chat` API 호출
3. BERT로 사용자 감정 분석
4. LLM으로 답변 생성 + Assistant 감정 추출
5. 응답 받아서 채팅창에 표시
6. 감정에 맞는 Live2D 표정 표현

## 문제 해결

### 모델 로드 실패

- 모델 경로 확인: `BERT_MODEL_DIR`, `LLM_MODEL_DIR`
- 모델 파일이 존재하는지 확인
- CUDA 사용 가능 여부 확인 (`DEVICE` 변수)

### 서버 연결 오류

- 백엔드 서버가 실행 중인지 확인
- 포트 번호 확인 (기본: 8000)
- CORS 설정 확인

### 감정 분석 오류

- BERT 모델이 제대로 로드되었는지 확인 (`/health` 엔드포인트)
- 입력 텍스트가 비어있지 않은지 확인

## 모델 커스터마이징

### BERT 모델 교체

```python
BERT_MODEL_DIR = "./your-bert-model-path"
EMOTION_LABELS = ["happy", "sad", "angry", "shy", "love"]  # 모델의 라벨에 맞게 수정
```

### LLM 모델 교체

```python
LLM_MODEL_DIR = "./your-llm-model-path"
```

### 프롬프트 수정

`build_llm_prompt()` 함수에서 LLM 프롬프트를 수정할 수 있습니다.


