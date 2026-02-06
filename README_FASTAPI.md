# FastAPI 서버 설정 가이드

이 프로젝트에서 FastAPI 서버를 사용하여 파인튜닝된 모델을 불러올 수 있습니다.

## 설치 방법

1. Python 가상환경 생성 (권장)
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

2. 필요한 패키지 설치
```bash
pip install -r requirements.txt
```

## 서버 실행

```bash
python fastapi_server.py
```

또는

```bash
uvicorn fastapi_server:app --reload --host 0.0.0.0 --port 8000
```

서버가 실행되면 `http://localhost:8000`에서 접근할 수 있습니다.

## API 엔드포인트

### 1. 감정 분석 API
- **URL**: `POST /api/emotion`
- **요청 형식**:
```json
{
  "text": "오늘 정말 기분이 좋아!"
}
```

- **응답 형식**:
```json
{
  "emotion": "happy",
  "confidence": 0.95
}
```

### 2. 서버 상태 확인
- **URL**: `GET /health`
- **응답**: `{"status": "healthy", "model_loaded": true}`

### 3. API 문서
- **URL**: `http://localhost:8000/docs` (Swagger UI)
- **URL**: `http://localhost:8000/redoc` (ReDoc)

## 실제 모델 연동 방법

`fastapi_server.py` 파일에서 다음 부분을 수정하세요:

1. **모델 로드 함수** (`load_model()`):
```python
def load_model():
    from transformers import AutoModelForSequenceClassification, AutoTokenizer
    model_path = "./your_finetuned_model"
    model = AutoModelForSequenceClassification.from_pretrained(model_path)
    tokenizer = AutoTokenizer.from_pretrained(model_path)
    return model, tokenizer
```

2. **감정 예측 함수** (`predict_emotion()`):
```python
def predict_emotion(text: str, model, tokenizer) -> dict:
    inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=512)
    outputs = model(**inputs)
    predictions = torch.nn.functional.softmax(outputs.logits, dim=-1)
    emotion_id = predictions.argmax().item()
    confidence = predictions.max().item()
    emotion_label = id_to_label[emotion_id]
    return {"emotion": emotion_label, "confidence": float(confidence)}
```

## 프론트엔드 설정

`src/main.ts` 파일에서 FastAPI 서버 주소를 설정하세요:

```typescript
const FASTAPI_BASE_URL = "http://localhost:8000"; // 개발 환경
// 또는
const FASTAPI_BASE_URL = "https://your-api-server.com"; // 프로덕션 환경
```

## CORS 설정

프로덕션 환경에서는 `fastapi_server.py`의 CORS 설정을 수정하세요:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-domain.com"],  # 특정 도메인만 허용
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
```

## 문제 해결

1. **연결 오류**: FastAPI 서버가 실행 중인지 확인하세요.
2. **CORS 오류**: `allow_origins` 설정을 확인하세요.
3. **모델 로드 오류**: 모델 경로와 형식을 확인하세요.



